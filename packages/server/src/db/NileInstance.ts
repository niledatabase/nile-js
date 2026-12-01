/* eslint-disable @typescript-eslint/no-explicit-any */
import pg, { PoolConfig } from 'pg';

import { evictPool } from '../utils/Event';
import { NilePoolConfig } from '../types';
import { Loggable, LogReturn } from '../utils/Logger';
import { assertValidUUID } from '../utils/uuid';

import { PoolContext, PoolWithLogger } from './PoolWithLogger';

class NileDatabase {
  pool: pg.Pool;
  tenantId?: undefined | null | string;
  userId?: undefined | null | string;
  id: string;
  logger: Loggable;
  timer: NodeJS.Timeout | undefined;
  config: PoolConfig;
  constructor(
    config: NilePoolConfig,
    logger: LogReturn,
    id: string,
    dbContext?: PoolContext
  ) {
    this.logger = logger('[NileInstance]');
    this.id = id;
    this.tenantId = assertValidUUID(dbContext?.tenantId, 'tenantId');
    this.userId = assertValidUUID(dbContext?.userId, 'userId');

    if (this.userId && !this.tenantId) {
      this.logger.warn(
        'A user id cannot be set in context without a tenant id'
      );
    }

    const poolConfig = {
      min: 0,
      max: 10,
      idleTimeoutMillis: 30000,
      ...config,
    };
    const { afterCreate, ...remaining } = poolConfig;

    this.config = remaining;

    const cloned = { ...config };
    cloned.password = '***';
    this.logger.debug(`Connection pool config ${JSON.stringify(cloned)}`);

    this.pool = new PoolWithLogger(this.config, logger, {
      tenantId: this.tenantId,
      userId: this.userId,
    });

    if (typeof afterCreate === 'function') {
      this.logger.warn(
        'Providing an pool configuration will stop automatic tenant context setting.'
      );
    }

    // start the timer for cleanup
    this.startTimeout();
    this.pool.on('connect', () => {
      this.logger.debug(`pool connected ${this.id}`);
      this.startTimeout();
    });
    this.pool.on('error', (err) => {
      clearTimeout(this.timer);
      this.logger.info(`pool ${this.id} failed`, {
        message: err.message,
        stack: err.stack,
      });
      evictPool(this.id);
    });
    this.pool.on('release', (destroy) => {
      if (destroy) {
        clearTimeout(this.timer);
        evictPool(this.id);
        this.logger.debug(`destroying pool ${this.id}`);
      }
    });
  }

  startTimeout() {
    const { debug } = this.logger;
    if (this.timer) {
      clearTimeout(this.timer);
    }
    this.timer = setTimeout(() => {
      debug(
        `Pool reached idleTimeoutMillis. ${this.id} evicted after ${
          Number(this.config.idleTimeoutMillis) ?? 30000
        }ms`
      );
      this.pool.end(() => {
        clearTimeout(this.timer);
        evictPool(this.id);
      });
    }, Number(this.config.idleTimeoutMillis) ?? 30000);
  }
  shutdown() {
    const { debug } = this.logger;
    debug(`attempting to shut down ${this.id}`);
    clearTimeout(this.timer);
    this.pool.end(() => {
      debug(`${this.id} has been shut down`);
    });
  }
}

export default NileDatabase;
