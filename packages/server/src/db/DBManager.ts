import pg from 'pg';

import { Config } from '../utils/Config';
import Logger from '../utils/Logger';
import {
  getActiveContext,
  resolveEffectiveContext,
} from '../api/utils/request-context';
import { assertValidUUID } from '../utils/uuid';

import NileDatabase from './NileInstance';

const DEFAULT_MAX_POOLS = 100;

export default class DBManager {
  connections: Map<string, NileDatabase>;
  cleared: boolean;
  private maxPools: number;

  private makeId(
    tenantId?: string | undefined | null,
    userId?: string | undefined | null
  ) {
    if (tenantId && userId) {
      return `${tenantId}:${userId}`;
    }
    if (tenantId) {
      return `${tenantId}`;
    }
    return 'base';
  }

  constructor(config: Config) {
    this.cleared = false;
    this.connections = new Map();
    const configuredMax = Number(config.db?.maxPools);
    this.maxPools =
      Number.isFinite(configuredMax) && configuredMax >= 1
        ? Math.floor(configuredMax)
        : DEFAULT_MAX_POOLS;
  }

  evict = (config: Config, id: undefined | null | string) => {
    const { info, warn } = Logger(config)('[DBManager]');
    if (id && this.connections.has(id)) {
      info(`Removing ${id} from db connection pool.`);
      const connection = this.connections.get(id);
      // Remove from map BEFORE shutdown so concurrent getConnection() calls never receive an ending pool
      this.connections.delete(id);
      void connection?.shutdown();
    } else {
      warn(`missed eviction of ${id}`);
    }
  };

  getConnection = (config: Config, noContext = false): pg.Pool => {
    const { info } = Logger(config)('[DBManager]');
    let rawContext: { tenantId?: string | null; userId?: string | null };
    if (noContext) {
      rawContext = {};
    } else {
      rawContext = resolveEffectiveContext(config, getActiveContext());
    }
    const tenantId = assertValidUUID(rawContext.tenantId, 'tenantId');
    const userId = assertValidUUID(rawContext.userId, 'userId');
    if (userId && !tenantId) {
      throw new Error(
        'Cannot scope database connection with userId without a tenantId in context'
      );
    }
    const id = this.makeId(tenantId, userId);

    const existing = this.connections.get(id);
    info(`# of instances: ${this.connections.size}`);
    if (existing && !existing.shuttingDown) {
      info(`returning existing ${id}`);
      // Promote to most-recently-used in LRU order
      this.connections.delete(id);
      this.connections.set(id, existing);
      existing.startTimeout();
      return existing.pool;
    }
    if (existing?.shuttingDown) {
      this.connections.delete(id);
    }

    // Evict least-recently-used tenant/user pools if at capacity.
    // Never LRU-evict the 'base' pool (used by `nile.db` / ORMs like Drizzle).
    while (this.connections.size >= this.maxPools) {
      let oldestId: string | undefined;
      for (const key of this.connections.keys()) {
        if (key !== 'base') {
          oldestId = key;
          break;
        }
      }
      if (!oldestId) {
        break;
      }
      const oldest = this.connections.get(oldestId);
      this.connections.delete(oldestId);
      void oldest?.shutdown();
    }

    const newOne = new NileDatabase(
      config.db,
      config.logger,
      id,
      {
        tenantId,
        userId,
      },
      (evictedId) => {
        // Only delete if this exact instance is still stored under evictedId
        if (this.connections.get(evictedId) === newOne) {
          this.connections.delete(evictedId);
        }
      }
    );
    this.connections.set(id, newOne);
    info(`created new ${id}`);
    info(`# of instances: ${this.connections.size}`);
    if (this.cleared) {
      this.cleared = false;
    }
    return newOne.pool;
  };

  clear = async (config: Config): Promise<void> => {
    const { info } = Logger(config)('[DBManager]');
    info(`Clearing all connections ${this.connections.size}`);
    this.cleared = true;
    const active = Array.from(this.connections.values());
    this.connections.clear();
    await Promise.allSettled(active.map((connection) => connection.shutdown()));
  };
}
