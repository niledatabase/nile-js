import { AsyncLocalStorage } from 'node:async_hooks';

import { Config } from '../../utils/Config';
import Logger from '../../utils/Logger';
import { CTX, Context, PartialContext } from '../../types';

import { runExtensionContext } from './extensions';

const storage = new AsyncLocalStorage<Context>();
const hydratedStores = new WeakSet<Context>();
const storeOwners = new WeakMap<Context, Config>();
const implicitTenantStores = new WeakSet<Context>();

export const defaultContext: Context = Object.freeze({
  headers: new Headers(),
  tenantId: undefined,
  userId: undefined,
});

export function getActiveContext(): Context | undefined {
  return storage.getStore();
}

export function cloneContext(source?: Partial<PartialContext> | null): Context {
  return {
    headers:
      source?.headers != null ? new Headers(source.headers) : new Headers(),
    tenantId: source?.tenantId,
    userId: source?.userId,
  };
}

export const ctx: CTX = {
  run(inputCtx, fn) {
    const merged: Context = {
      headers:
        inputCtx.headers != null
          ? new Headers(inputCtx.headers)
          : new Headers(),
      tenantId: inputCtx.tenantId,
      userId: inputCtx.userId,
    };
    if (hydratedStores.has(inputCtx as Context)) {
      hydratedStores.add(merged);
    }
    const owner = storeOwners.get(inputCtx as Context);
    if (owner) {
      storeOwners.set(merged, owner);
    }
    if (
      !('tenantId' in inputCtx) ||
      implicitTenantStores.has(inputCtx as Context)
    ) {
      implicitTenantStores.add(merged);
    }
    return storage.run(merged, fn);
  },

  get: () => {
    const store = storage.getStore();
    if (!store) {
      return {
        headers: new Headers(),
        tenantId: undefined,
        userId: undefined,
      };
    }
    return store;
  },

  /**
   * Mutate the active AsyncLocalStorage request context.
   * Must be called inside ctx.run().
   */
  set: (partial) => {
    const store = storage.getStore();
    if (!store) {
      const { warn } = Logger({ debug: false })('[REQUEST CONTEXT]');
      warn('ctx.set() called outside of ctx.run(). This will not persist.');
      return;
    }

    // setting headers to null clears all headers; passing Headers merges surgically
    if (partial.headers === null) {
      store.headers = new Headers();
    } else if (partial.headers && store.headers instanceof Headers) {
      for (const [key, value] of new Headers(partial.headers).entries()) {
        if (key.toLowerCase() === 'cookie') {
          const existingCookies = parseCookieHeader(
            store.headers.get('cookie') || ''
          );
          const newCookies = parseCookieHeader(value);
          const mergedCookies = { ...existingCookies, ...newCookies };
          store.headers.set('cookie', serializeCookies(mergedCookies));
        } else {
          store.headers.set(key, value);
        }
      }
    }

    if ('tenantId' in partial) {
      store.tenantId = partial.tenantId;
      implicitTenantStores.delete(store);
    }
    if ('userId' in partial) store.userId = partial.userId;
  },

  // Deprecated alias kept for backwards compatibility; returns active ALS store only (never a cross-request global).
  getLastUsed: () => ctx.get(),
};

export type WithNileContextOptions = {
  overrides?: PartialContext;
  skipExtensions?: boolean;
  skipTenantUserExtensions?: boolean;
  resetBase?: boolean;
  name?: string;
};

/**
 * Returns true when `config` belongs to a scoped handle whose bound context
 * must take precedence over any enclosing AsyncLocalStorage store (for example,
 * an imperative `await nile.withContext(...)` or `await nile.noContext()` handle
 * used inside another active `withContext` callback or request middleware).
 */
export function shouldUseOwnScopedContext(
  config: Config,
  activeStore?: Context
): boolean {
  if (!config.isScoped) {
    return false;
  }
  if (!activeStore) {
    return true;
  }
  if (config.boundStore === activeStore) {
    return false;
  }
  if (storeOwners.get(activeStore) === config) {
    return false;
  }
  return true;
}

export function resolveEffectiveContext(
  config: Config,
  activeStore?: Context
): PartialContext {
  if (shouldUseOwnScopedContext(config, activeStore)) {
    return config.context;
  }
  if (activeStore) {
    if (
      implicitTenantStores.has(activeStore) &&
      activeStore.tenantId === undefined &&
      config.context.tenantId !== undefined
    ) {
      return {
        ...activeStore,
        tenantId: config.context.tenantId,
      };
    }
    return activeStore;
  }
  return config.context;
}

export async function resolveNileContext(
  config: Config,
  options: WithNileContextOptions = {}
): Promise<Context> {
  const active = storage.getStore();
  const useOwnScoped = shouldUseOwnScopedContext(config, active);

  let base: Context;
  if (options.resetBase) {
    base = {
      headers: new Headers(),
      tenantId: undefined,
      userId: undefined,
    };
  } else if (useOwnScoped) {
    base = cloneContext(config.context);
  } else if (active) {
    base = cloneContext(resolveEffectiveContext(config, active));
  } else {
    base = cloneContext(config.context);
  }

  const alreadyHydratedActive =
    !options.resetBase &&
    !useOwnScoped &&
    Boolean(active && hydratedStores.has(active));

  const shouldRunExtensions =
    !options.skipExtensions &&
    !config.skipDefaultExtensions &&
    !alreadyHydratedActive &&
    Boolean(config.extensions?.length) &&
    Boolean(config.extensionCtx);

  if (shouldRunExtensions) {
    let hydrated: Context | undefined;
    await ctx.run(base, async () => {
      await runExtensionContext(config, {
        skipTenantUserExtensions: options.skipTenantUserExtensions,
      });
      hydrated = ctx.get();
    });
    if (hydrated) {
      base = cloneContext(hydrated);
    }
  }

  const { overrides } = options;
  if (overrides) {
    if (overrides.headers === null) {
      base.headers = new Headers();
    } else if (overrides.headers) {
      const incoming =
        overrides.headers instanceof Headers
          ? overrides.headers
          : new Headers(overrides.headers as HeadersInit);
      incoming.forEach((value, key) => {
        base.headers.set(key, value);
      });
    }

    if ('tenantId' in overrides) {
      base.tenantId = overrides.tenantId;
    }
    if ('userId' in overrides) {
      base.userId = overrides.userId;
    }
  }

  return base;
}

export async function withNileContext<T>(
  config: Config,
  fn: () => Promise<T>,
  nameOrOptions: string | WithNileContextOptions = 'unknown'
): Promise<T> {
  const options: WithNileContextOptions =
    typeof nameOrOptions === 'string' ? { name: nameOrOptions } : nameOrOptions;

  const activeStore = storage.getStore();
  const useOwnScoped = shouldUseOwnScopedContext(config, activeStore);

  // If we're already inside an active ALS context that belongs to this handle/root
  // and no explicit overrides/reset were given, hydrate extensions once on the active
  // store and execute directly so intra-request ctx.set() mutations stay visible.
  if (
    activeStore &&
    !useOwnScoped &&
    !options.overrides &&
    !options.resetBase &&
    !options.skipExtensions &&
    !options.skipTenantUserExtensions
  ) {
    if (!hydratedStores.has(activeStore)) {
      if (
        !config.skipDefaultExtensions &&
        config.extensions?.length &&
        config.extensionCtx
      ) {
        await runExtensionContext(config);
      }
      hydratedStores.add(activeStore);
    }
    return fn();
  }

  const resolved = await resolveNileContext(config, options);
  hydratedStores.add(resolved);
  if (config.isScoped && !options.overrides && !options.resetBase) {
    storeOwners.set(resolved, config);
  }

  // For imperative calls on a per-request scoped Server handle, keep explicit
  // auth/header updates scoped to that handle only — never mutating the root singleton
  // or an unrelated outer ALS store.
  const shouldSyncToScopedConfig =
    useOwnScoped && !options.overrides && !options.resetBase;

  return ctx.run(resolved, async () => {
    try {
      return await fn();
    } finally {
      if (shouldSyncToScopedConfig) {
        const latest = storage.getStore();
        if (latest) {
          config.context = cloneContext(latest);
        }
      }
    }
  });
}

function parseCookieHeader(header: string): Record<string, string> {
  return header
    .split(';')
    .map((c) => c.trim())
    .filter(Boolean)
    .reduce(
      (acc, curr) => {
        const [key, ...val] = curr.split('=');
        if (key) acc[key] = val.join('=');
        return acc;
      },
      {} as Record<string, string>
    );
}

function serializeCookies(cookies: Record<string, string>): string {
  return Object.entries(cookies)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}
