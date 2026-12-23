/* eslint-disable @typescript-eslint/no-explicit-any */
import pg from 'pg';

import { NilePoolConfig } from '../types';
import { LogReturn } from '../utils/Logger';
import { assertValidUUID } from '../utils/uuid';

type AllowAny = any;

export type PoolContext = {
  tenantId?: string | null;
  userId?: string | null;
};

export class PoolWithLogger extends pg.Pool {
  private nileConfig: NilePoolConfig;
  private logger: LogReturn;
  private tenantId?: string;
  private userId?: string;
  private info: (...args: any[]) => void;
  private error: (...args: any[]) => void;
  private debug: (...args: any[]) => void;
  private initializedClients = new WeakSet<pg.PoolClient>();

  constructor(
    config: NilePoolConfig,
    logger: LogReturn,
    context: PoolContext | string[] = {}
  ) {
    super(config);
    this.nileConfig = config;
    this.logger = logger;

    const rawTenantId = Array.isArray(context) ? context[0] : context.tenantId;
    const rawUserId = Array.isArray(context) ? context[1] : context.userId;

    this.tenantId = assertValidUUID(rawTenantId, 'tenantId');
    this.userId = assertValidUUID(rawUserId, 'userId');

    const { info, error, debug } = this.logger('[pool]');
    this.info = info;
    this.error = error;
    this.debug = debug;
  }

  private async applySessionContext(
    client: pg.PoolClient
  ): Promise<pg.PoolClient> {
    if (!this.tenantId || this.initializedClients.has(client)) {
      return client;
    }

    const tenantId = assertValidUUID(this.tenantId, 'tenantId');
    const userId = assertValidUUID(this.userId, 'userId');

    // Attach a temporary error listener while SET runs because pg-pool
    // removes its idleListener before super.connect() resolves, and pg.Client
    // still emits 'error' on socket drops during active queries.
    const onError = () => undefined;
    client.on?.('error', onError);
    try {
      // Nile Postgres intercepts top-level utility `SET nile.tenant_id` commands
      // (and rejects extended-protocol `SELECT set_config(...)` with "tenant spcoid Oid invalid").
      // Both IDs are strictly validated as canonical hex/hyphen UUIDs above.
      if (userId) {
        await client.query(
          `SET nile.tenant_id = '${tenantId}'; SET nile.user_id = '${userId}'`
        );
        this.debug(
          `connection context set: tenantId=${tenantId} userId=${userId}`
        );
      } else {
        await client.query(
          `SET nile.tenant_id = '${tenantId}'; RESET nile.user_id`
        );
        this.debug(`connection context set: tenantId=${tenantId}`);
      }
      this.initializedClients.add(client);
    } finally {
      client.removeListener?.('error', onError);
    }

    return client;
  }

  connect(): Promise<pg.PoolClient>;
  connect(
    callback: (
      err: Error | undefined,
      client: pg.PoolClient | undefined,
      done: (release?: AllowAny) => void
    ) => void
  ): void;
  connect(
    callback?: (
      err: Error | undefined,
      client: pg.PoolClient | undefined,
      done: (release?: AllowAny) => void
    ) => void
  ): Promise<pg.PoolClient> | void {
    if (typeof callback === 'function') {
      super.connect((err, client, done) => {
        if (err || !client) {
          return callback(err, client, done);
        }
        this.applySessionContext(client).then(
          (configuredClient) => callback(undefined, configuredClient, done),
          (ctxErr: unknown) => {
            const errorObj =
              ctxErr instanceof Error ? ctxErr : new Error(String(ctxErr));
            this.error('Failed to set database connection context', {
              message: errorObj.message,
              stack: errorObj.stack,
            });
            try {
              done(errorObj);
            } catch {
              // ignore double-release errors
            }
            callback(errorObj, undefined, () => undefined);
          }
        );
      });
      return;
    }

    return super.connect().then(async (client) => {
      try {
        return await this.applySessionContext(client);
      } catch (ctxErr) {
        const errorObj =
          ctxErr instanceof Error ? ctxErr : new Error(String(ctxErr));
        this.error('Failed to set database connection context', {
          message: errorObj.message,
          stack: errorObj.stack,
        });
        try {
          client.release(errorObj);
        } catch {
          // ignore double-release errors
        }
        throw errorObj;
      }
    });
  }

  query(...args: AllowAny): any {
    // give connection string a pass for these problems
    if (!this.nileConfig.connectionString) {
      if (!this.nileConfig.user || !this.nileConfig.password) {
        this.error(
          'Cannot connect to the database. User and/or password are missing. Generate them at https://console.thenile.dev'
        );
      } else if (!this.nileConfig.database) {
        this.error(
          'Unable to obtain database name. Is process.env.NILEDB_POSTGRES_URL set?'
        );
      }
    }

    let log = '[QUERY]';
    if (this.tenantId) {
      log = `${log}[TENANT:${this.tenantId}]`;
    }
    if (this.userId) {
      log = `${log}[USER:${this.userId}]`;
    }
    const firstArg = args[0];
    let querySummary = '[QueryStream]';
    if (typeof firstArg === 'string') {
      querySummary = firstArg;
    } else if (
      firstArg &&
      typeof firstArg === 'object' &&
      typeof firstArg.text === 'string'
    ) {
      querySummary = firstArg.text;
    }
    this.info(`${log} ${querySummary}`);

    // @ts-expect-error - overriding base class member
    return super.query(...args);
  }
}
