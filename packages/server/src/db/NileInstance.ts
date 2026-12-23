import pg, { PoolConfig } from 'pg';

import { evictPool } from '../utils/Event';
import { NilePoolConfig } from '../types';
import { Loggable, LogReturn } from '../utils/Logger';
import { assertValidUUID } from '../utils/uuid';

import { PoolContext, PoolWithLogger } from './PoolWithLogger';

const DEFAULT_IDLE_TIMEOUT_MS = 30_000;

class NileDatabase {
  pool: pg.Pool;
  tenantId?: undefined | null | string;
  userId?: undefined | null | string;
  id: string;
  logger: Loggable;
  timer: NodeJS.Timeout | undefined;
  config: PoolConfig;
  private isShuttingDown = false;
  private shutdownPromise: Promise<void> | null = null;
  private onEvict?: (id: string) => void;

  constructor(
    config: NilePoolConfig,
    logger: LogReturn,
    id: string,
    dbContext?: PoolContext,
    onEvict?: (id: string) => void
  ) {
    this.logger = logger('[NileInstance]');
    this.id = id;
    this.onEvict = onEvict;
    this.tenantId = assertValidUUID(dbContext?.tenantId, 'tenantId');
    this.userId = assertValidUUID(dbContext?.userId, 'userId');

    if (this.userId && !this.tenantId) {
      this.logger.warn(
        'A user id cannot be set in context without a tenant id'
      );
    }

    const poolConfig: NilePoolConfig = {
      min: 0,
      max: 10,
      idleTimeoutMillis: DEFAULT_IDLE_TIMEOUT_MS,
      ...config,
    };
    const remaining: PoolConfig = { ...poolConfig };
    delete (remaining as NilePoolConfig).afterCreate;
    delete (remaining as NilePoolConfig).maxPools;

    this.config = remaining;

    const cloned = { ...config };
    cloned.password = '***';
    this.logger.debug(`Connection pool config ${JSON.stringify(cloned)}`);

    this.pool = new PoolWithLogger(this.config, logger, {
      tenantId: this.tenantId,
      userId: this.userId,
    });

    // start the timer for cleanup
    this.startTimeout();
    this.pool.on('connect', () => {
      this.logger.debug(`pool connected ${this.id}`);
      this.startTimeout();
    });
    this.pool.on('acquire', () => {
      this.startTimeout();
    });
    // pg-pool already discards errored individual clients; log without tearing down the pool
    this.pool.on('error', (err) => {
      this.logger.info(`pool ${this.id} idle client error`, {
        message: err.message,
        stack: err.stack,
      });
    });
  }

  get shuttingDown(): boolean {
    return this.isShuttingDown;
  }

  private getIdleTimeoutMs(): number | null {
    const raw = this.config.idleTimeoutMillis;
    if (raw === undefined || raw === null) {
      return DEFAULT_IDLE_TIMEOUT_MS;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return null;
    }
    return parsed;
  }

  startTimeout() {
    if (this.isShuttingDown) {
      return;
    }
    const { debug } = this.logger;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
    const timeoutMs = this.getIdleTimeoutMs();
    if (timeoutMs === null) {
      return;
    }
    this.timer = setTimeout(() => {
      debug(
        `Pool reached idleTimeoutMillis. ${this.id} evicted after ${timeoutMs}ms`
      );
      this.timer = undefined;
      // Remove from DBManager BEFORE ending the pool so concurrent callers never receive an ending pool
      if (this.onEvict) {
        this.onEvict(this.id);
      } else {
        evictPool(this.id);
      }
      void this.shutdown();
    }, timeoutMs);
    this.timer.unref?.();
  }

  shutdown(): Promise<void> {
    if (this.shutdownPromise) {
      return this.shutdownPromise;
    }
    this.isShuttingDown = true;
    const { debug } = this.logger;
    debug(`attempting to shut down ${this.id}`);
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
    this.shutdownPromise = Promise.resolve()
      .then(() => this.pool.end())
      .then(() => {
        debug(`${this.id} has been shut down`);
      })
      .catch((err: unknown) => {
        debug(
          `error shutting down ${this.id}: ${
            err instanceof Error ? err.message : String(err)
          }`
        );
      });
    return this.shutdownPromise;
  }
}

export default NileDatabase;
