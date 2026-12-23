import type { Pool } from 'pg';

import {
  Context,
  Extension,
  NileConfig,
  NileHandlers,
  PartialContext,
} from './types';
import { Config, ConfigurablePaths } from './utils/Config';
import DbManager from './db';
import Users from './users';
import Tenants from './tenants';
import Auth from './auth';
import { HEADER_ORIGIN, HEADER_SECURE_COOKIES } from './utils/constants';
import Handlers from './api/handlers';
import { handlersWithContext } from './api/handlers/withContext';
import { buildExtensionConfig, resolveExtension } from './api/utils/extensions';
import {
  cloneContext,
  ctx,
  getActiveContext,
  resolveEffectiveContext,
  resolveNileContext,
  withNileContext,
} from './api/utils/request-context';
import { getTenantId } from './utils/Config/envVars';
import { redactSensitiveData } from './utils/redact';

const SCOPED_INIT = Symbol('SCOPED_INIT');

type ScopedInit = {
  [SCOPED_INIT]: true;
  config: Config;
  handlers: NileHandlers;
  manager: DbManager;
};

export class Server {
  users: Users;
  tenants: Tenants;
  auth: Auth;
  #config: Config;
  #handlers: NileHandlers;
  #manager: DbManager;

  constructor(config?: NileConfig);
  constructor(config?: NileConfig | ScopedInit) {
    if (config && SCOPED_INIT in config) {
      this.#config = config.config;
      this.#manager = config.manager;
      this.#config.extensionCtx = buildExtensionConfig(this);
      this.#config.handlers = Handlers(this.#config.routes, this.#config);
      this.#handlers = config.handlers;
      this.users = new Users(this.#config);
      this.tenants = new Tenants(this.#config);
      this.auth = new Auth(this.#config);
      return;
    }

    this.#config = new Config({
      ...config,
      extensionCtx: buildExtensionConfig(this),
    });

    const spawnFromHandler = (
      scopedContext: Context,
      options?: { origin?: string }
    ) => this.#spawnScoped(scopedContext, undefined, options);

    this.#handlers = {
      ...this.#config.handlers,
      withContext: handlersWithContext(this.#config, spawnFromHandler),
    };

    if (this.#config.context.tenantId === undefined) {
      this.#config.context.tenantId = getTenantId({
        config: { ...config, logger: this.#config.logger },
      });
    }

    this.#manager = new DbManager(this.#config);

    // headers first, so instantiation is right the first time
    this.#handleHeaders(config);

    this.users = new Users(this.#config);
    this.tenants = new Tenants(this.#config);
    this.auth = new Auth(this.#config);

    // for `onConfigure`, we run it, but after the full config is already made
    if (this.#config.extensions) {
      for (const create of this.#config.extensions) {
        this.#applyExtension(create);
      }
    }
  }

  #applyExtension(create: Extension) {
    if (typeof create !== 'function') {
      return;
    }
    const ext = resolveExtension(create, this);
    // we can only run this after config has a value, so we must wait, but we can't.
    if (typeof ext.onConfigure === 'function') {
      this.#config.logger('[EXTENSION]').debug(`configuring for ${ext.id}`);

      ext.onConfigure(this);
    }

    if (ext?.replace?.handlers) {
      this.#config.logger('[EXTENSION]').debug(`${ext.id} replacing handlers`);
      // Compose on top of current handlers so multiple extensions do not overwrite each other.
      this.#handlers = ext.replace.handlers(this.#handlers);
    }
  }

  /**
   * Query the database with the current context
   */

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  query: Pool['query'] = (...args: any[]) => {
    let pool: Pool;
    try {
      pool = this.#manager.getConnection(this.#config);
    } catch (err) {
      const maybeCallback = args[args.length - 1];
      if (typeof maybeCallback === 'function') {
        queueMicrotask(() => maybeCallback(err, undefined));
        return;
      }
      return Promise.reject(err);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (pool.query as (...queryArgs: any[]) => any)(...args);
  };

  /**
   * Return a db object that can be used to talk to the database
   * Does not have a context by default
   */
  get db(): Pool & { clearConnections: () => Promise<void> } {
    const pool = this.#manager.getConnection(this.#config, true);

    return Object.assign(pool, {
      clearConnections: () => this.#manager.clear(this.#config),
    });
  }

  get logger() {
    return this.#config.logger;
  }

  get extensions() {
    return {
      remove: async (id: string) => {
        if (!this.#config.extensions) return;

        const resolved = this.#config.extensions.map((ext) =>
          resolveExtension(ext, this)
        );
        const index = resolved.findIndex((ext) => ext.id === id);
        if (index !== -1) {
          this.#config.extensions.splice(index, 1);
        }
        return resolved;
      },
      add: (extension: Extension) => {
        if (!this.#config.extensions) {
          this.#config.extensions = [];
        }
        this.#config.extensions.push(extension);
        this.#applyExtension(extension);
      },
    };
  }

  get handlers() {
    return this.#handlers;
  }

  get paths(): ConfigurablePaths {
    return this.#config.paths;
  }

  set paths(paths: ConfigurablePaths) {
    this.#config.paths = paths;
  }

  set skipHostHeader(value: boolean) {
    this.#config.skipHostHeader = value;
  }

  /**
   * Sets the context for a particular set of requests or db calls to be sure the context is fully managed for the entire lifecycle
   */
  async withContext(): Promise<this>;
  async withContext<T>(
    context: PartialContext,
    fn: AsyncCallback<this, T>
  ): Promise<T>;
  async withContext(context: PartialContext): Promise<this>;
  async withContext<T>(fn: AsyncCallback<this, T>): Promise<T>;
  async withContext<T>(
    contextOrFn?: PartialContext | AsyncCallback<this, T>,
    maybeFn?: AsyncCallback<this, T>
  ): Promise<T | this> {
    const isFn = typeof contextOrFn === 'function';

    const context = isFn ? {} : (contextOrFn ?? {});
    const fn = isFn ? (contextOrFn as AsyncCallback<this, T>) : maybeFn;

    const preserve =
      'useLastContext' in context ? Boolean(context.useLastContext) : true;

    const explicitOverrides: PartialContext = {};
    if ('headers' in context) explicitOverrides.headers = context.headers;
    if ('tenantId' in context) {
      explicitOverrides.tenantId = context.tenantId;
      if (
        (context.tenantId === null ||
          context.tenantId === undefined ||
          context.tenantId === '') &&
        !('userId' in context)
      ) {
        explicitOverrides.userId = undefined;
      }
    }
    if ('userId' in context) explicitOverrides.userId = context.userId;

    if (fn) {
      return withNileContext(
        this.#config,
        async () => {
          const scoped = this.#spawnScoped(ctx.get(), getActiveContext());
          return fn(scoped);
        },
        {
          overrides: explicitOverrides,
          resetBase: !preserve,
          skipExtensions: !preserve,
          name: 'withContext',
        }
      );
    }

    const resolvedContext = await resolveNileContext(this.#config, {
      overrides: explicitOverrides,
      resetBase: !preserve,
      skipExtensions: !preserve,
    });
    return this.#spawnScoped(resolvedContext);
  }

  /**
   * Creates a context without a user id and a tenant id, but keeps the headers around for auth at least.
   * This is useful for DDL/DML, since most extensions will set the context by default
   */
  async noContext(): Promise<this>;
  async noContext<T>(fn: (sdk: this) => Promise<T>): Promise<T>;
  async noContext<T>(fn?: (sdk: this) => Promise<T>): Promise<T | this> {
    const clearOverrides: PartialContext = {
      tenantId: undefined,
      userId: undefined,
    };

    if (fn) {
      return withNileContext(
        this.#config,
        async () => {
          const scoped = this.#spawnScoped(ctx.get(), getActiveContext());
          return fn(scoped);
        },
        {
          overrides: clearOverrides,
          skipTenantUserExtensions: true,
          name: 'noContext',
        }
      );
    }

    const resolvedContext = await resolveNileContext(this.#config, {
      overrides: clearOverrides,
      skipTenantUserExtensions: true,
    });
    return this.#spawnScoped(resolvedContext);
  }

  /**
   * Returns a snapshot of the active AsyncLocalStorage context, or this instance's bound context.
   */
  getContext(): Context {
    return cloneContext(
      resolveEffectiveContext(this.#config, getActiveContext())
    );
  }

  #spawnScoped(
    scopedContext: Context,
    boundStore?: Context,
    options?: { origin?: string }
  ): this {
    const originPatch = options?.origin
      ? { origin: options.origin, serverOrigin: options.origin }
      : {};
    const clonedConfig = Object.assign(
      Object.create(Config.prototype),
      this.#config,
      originPatch,
      {
        context: cloneContext(scopedContext),
        isScoped: true,
        skipDefaultExtensions: true,
        boundStore,
      }
    ) as Config;

    return new Server({
      [SCOPED_INIT]: true,
      config: clonedConfig,
      handlers: this.#handlers,
      manager: this.#manager,
    } as unknown as NileConfig) as this;
  }

  /**
   * Merge startup headers together into this Server instance's immutable default context.
   */
  #handleHeaders(
    config?: NileConfig | void | Headers | Record<string, string> | null
  ) {
    const updates: [string, string][] = [];
    let headers;
    this.#config.context.headers = new Headers();

    if (config instanceof Headers) {
      headers = config;
    } else if (config) {
      // handle a config object internally,
      headers = config.headers;
      if (config.origin) {
        this.#config.context.headers.set(HEADER_ORIGIN, config.origin);
      }
      if (config.secureCookies != null) {
        this.#config.context.headers.set(
          HEADER_SECURE_COOKIES,
          String(config.secureCookies)
        );
      }
    }

    if (headers instanceof Headers) {
      headers.forEach((value, key) => {
        updates.push([key.toLowerCase(), value]);
      });
    } else {
      for (const [key, value] of Object.entries(headers ?? {})) {
        updates.push([key.toLowerCase(), value]);
      }
    }

    const merged: Record<string, string> = {};

    this.#config.context.headers?.forEach((value, key) => {
      // It is expected that if the 'cookie' is missing when you set headers, it should be removed.
      if (key.toLowerCase() !== 'cookie') {
        merged[key.toLowerCase()] = value;
      }
    });

    for (const [key, value] of updates) {
      merged[key] = value;
    }

    for (const [key, value] of Object.entries(merged)) {
      this.#config.context.headers.set(key, value);
    }

    this.#config
      .logger('[handleHeaders]')
      .debug(JSON.stringify(redactSensitiveData(merged)));
  }
}

let server: unknown;
export function create<T = Server>(config?: NileConfig): T {
  if (!server) {
    server = new Server(config) as T;
  }

  return server as T;
}
type AsyncCallback<TInstance, TResult> = (sdk: TInstance) => Promise<TResult>;
