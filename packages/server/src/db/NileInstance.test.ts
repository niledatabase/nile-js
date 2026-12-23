import { EventEmitter } from 'events';

import pg from 'pg';

import { Config } from '../utils/Config';
import { watchEvictPool } from '../utils/Event';
import { ctx } from '../api/utils/request-context';

import DBManager from './DBManager';
import NileDatabase from './NileInstance';
import { PoolWithLogger } from './PoolWithLogger';

const TENANT_UUID = '11111111-1111-4111-8111-111111111111';
const USER_UUID = '22222222-2222-4222-8222-222222222222';

function makeConfig(overrides: Record<string, unknown> = {}) {
  return new Config({
    databaseId: 'databaseId',
    databaseName: 'databaseName',
    user: 'username',
    password: 'password',
    apiUrl: 'https://api.example.com',
    ...overrides,
  });
}

describe('nile instance', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('evicts pools', (done) => {
    const config = makeConfig({
      db: {
        idleTimeoutMillis: 1,
      },
    });
    new NileDatabase(config.db, config.logger, 'someId');
    watchEvictPool((id) => {
      if (id === 'someId') {
        expect(id).toEqual('someId');
        done();
      }
    });
  });

  it('rejects SQL injection payloads in tenantId and userId', () => {
    const config = makeConfig();
    const db = new DBManager(config);

    ctx.run({ tenantId: "'; RESET nile.tenant_id; --" }, () => {
      expect(() => db.getConnection(config)).toThrow(/Invalid tenantId/);
    });

    ctx.run(
      { tenantId: TENANT_UUID, userId: "'; DROP TABLE users; --" },
      () => {
        expect(() => db.getConnection(config)).toThrow(/Invalid userId/);
      }
    );
  });

  it('rejects colon delimiter injection (userId spoofing via tenantId)', () => {
    const config = makeConfig();
    const db = new DBManager(config);

    ctx.run({ tenantId: `${TENANT_UUID}:${USER_UUID}` }, () => {
      expect(() => db.getConnection(config)).toThrow(/Invalid tenantId/);
    });
  });

  it('accepts valid non-RFC-4122 PostgreSQL UUIDs (Nil, Max, seeded, hash-derived)', () => {
    const config = makeConfig();
    const db = new DBManager(config);

    for (const validPgUuid of [
      '00000000-0000-0000-0000-000000000000',
      'ffffffff-ffff-ffff-ffff-ffffffffffff',
      '00000000-0000-0000-0000-000000000001',
      '11111111-1111-1111-1111-111111111111',
    ]) {
      ctx.run({ tenantId: validPgUuid }, () => {
        expect(() => db.getConnection(config)).not.toThrow();
      });
    }
    return db.clear(config);
  });

  it('runs SET nile.tenant_id and SET nile.user_id once per physical client before returning from connect() (#1091)', async () => {
    const config = makeConfig();
    const pool = new PoolWithLogger(config.db, config.logger, {
      tenantId: TENANT_UUID,
      userId: USER_UUID,
    });

    const mockClient = {
      query: jest.fn().mockResolvedValue({ rows: [] }),
      release: jest.fn(),
    } as unknown as pg.PoolClient;

    jest
      .spyOn(pg.Pool.prototype, 'connect')
      .mockResolvedValue(mockClient as never);

    const client1 = await pool.connect();
    expect(client1).toBe(mockClient);
    expect(mockClient.query).toHaveBeenCalledTimes(1);
    expect(mockClient.query).toHaveBeenCalledWith(
      `SET nile.tenant_id = '${TENANT_UUID}'; SET nile.user_id = '${USER_UUID}'`
    );

    // Subsequent checkout of the same warm physical client skips redundant SET roundtrip
    const client2 = await pool.connect();
    expect(client2).toBe(mockClient);
    expect(mockClient.query).toHaveBeenCalledTimes(1);
    await pool.end();
  });

  it('runs SET nile.tenant_id and RESET nile.user_id when only tenantId is provided (#1091)', async () => {
    const config = makeConfig();
    const pool = new PoolWithLogger(config.db, config.logger, {
      tenantId: TENANT_UUID,
    });

    const mockClient = {
      query: jest.fn().mockResolvedValue({ rows: [] }),
      release: jest.fn(),
    } as unknown as pg.PoolClient;

    jest
      .spyOn(pg.Pool.prototype, 'connect')
      .mockResolvedValue(mockClient as never);

    await pool.connect();
    expect(mockClient.query).toHaveBeenCalledWith(
      `SET nile.tenant_id = '${TENANT_UUID}'; RESET nile.user_id`
    );
    await pool.end();
  });

  it('aborts query and destroys client when SET context fails (preventing unscoped tenant bypass)', async () => {
    const config = makeConfig();
    const pool = new PoolWithLogger(config.db, config.logger, {
      tenantId: TENANT_UUID,
    });

    const setContextError = new Error('tenant does not exist');
    const mockDone = jest.fn();
    const mockClient = {
      query: jest.fn().mockRejectedValue(setContextError),
      release: mockDone,
      once: jest.fn(),
      removeListener: jest.fn(),
    } as unknown as pg.PoolClient;

    jest.spyOn(pg.Pool.prototype, 'connect').mockImplementation(((
      cb?: (...args: unknown[]) => void
    ) => {
      if (typeof cb === 'function') {
        cb(undefined, mockClient, mockDone);
        return;
      }
      return Promise.resolve(mockClient);
    }) as unknown as typeof pg.Pool.prototype.connect);

    await expect(pool.query('SELECT * FROM todos')).rejects.toThrow(
      'tenant does not exist'
    );

    // Only SET ran; caller query was never executed
    expect(mockClient.query).toHaveBeenCalledTimes(1);
    expect(mockClient.query).toHaveBeenCalledWith(
      `SET nile.tenant_id = '${TENANT_UUID}'; RESET nile.user_id`
    );
    // Client was destroyed via error release
    expect(mockDone).toHaveBeenCalledWith(setContextError);
    await pool.end();
  });

  it('guards against unhandled pg.PoolClient error events emitted during set_config', async () => {
    const config = makeConfig();
    const pool = new PoolWithLogger(config.db, config.logger, {
      tenantId: TENANT_UUID,
    });

    const emitterClient = Object.assign(new EventEmitter(), {
      query: jest.fn(async () => {
        const socketErr = new Error('Connection terminated unexpectedly');
        emitterClient.emit('error', socketErr);
        throw socketErr;
      }),
      release: jest.fn(),
    }) as unknown as pg.PoolClient & EventEmitter;

    jest
      .spyOn(pg.Pool.prototype, 'connect')
      .mockResolvedValue(emitterClient as never);

    await expect(pool.connect()).rejects.toThrow(
      'Connection terminated unexpectedly'
    );
    expect(emitterClient.release).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Connection terminated unexpectedly' })
    );
    expect(emitterClient.listenerCount('error')).toBe(0);
    await pool.end();
  });

  it('does not destroy the tenant pool on individual SQL release errors or idle client errors (#1058)', async () => {
    const config = makeConfig({ db: { idleTimeoutMillis: 60_000 } });
    const db = new DBManager(config);
    const pool = ctx.run({ tenantId: TENANT_UUID }, () =>
      db.getConnection(config)
    );
    const endSpy = jest
      .spyOn(pool, 'end')
      .mockResolvedValue(undefined as never);

    // Emit pg-pool 'release' with a SQL error (e.g. unique constraint 23505) and 'error'
    pool.emit(
      'release',
      new Error('duplicate key value violates unique constraint')
    );
    pool.emit('error', new Error('idle client reset'));

    expect(endSpy).not.toHaveBeenCalled();
    expect(db.connections.has(TENANT_UUID)).toBe(true);
    await db.clear(config);
    expect(endSpy).toHaveBeenCalledTimes(1);
  });

  it('evicts from DBManager before ending pool, never calls pool.end() twice, and handles undefined/0 idleTimeoutMillis (#1058)', async () => {
    jest.useFakeTimers();
    try {
      const config = makeConfig({ db: { idleTimeoutMillis: 100 } });
      const db = new DBManager(config);
      const pool = ctx.run({ tenantId: TENANT_UUID }, () =>
        db.getConnection(config)
      );

      let mapHadPoolWhenEndCalled: boolean | undefined;
      const endSpy = jest.spyOn(pool, 'end').mockImplementation((async () => {
        mapHadPoolWhenEndCalled = db.connections.has(TENANT_UUID);
      }) as unknown as typeof pool.end);

      jest.advanceTimersByTime(100);
      await Promise.resolve();

      expect(mapHadPoolWhenEndCalled).toBe(false);
      expect(db.connections.has(TENANT_UUID)).toBe(false);
      expect(endSpy).toHaveBeenCalledTimes(1);

      // Calling shutdown/clear again does not double-end
      await db.clear(config);
      expect(endSpy).toHaveBeenCalledTimes(1);

      // idleTimeoutMillis: 0 disables timer eviction; undefined defaults to 30_000ms (never NaN/1ms)
      const zeroCfg = makeConfig({ db: { idleTimeoutMillis: 0 } });
      const zeroInstance = new NileDatabase(zeroCfg.db, zeroCfg.logger, 'zero');
      expect(zeroInstance.timer).toBeUndefined();
      await zeroInstance.shutdown();

      const undefCfg = makeConfig({ db: { idleTimeoutMillis: undefined } });
      const undefInstance = new NileDatabase(
        undefCfg.db,
        undefCfg.logger,
        'undef'
      );
      const undefEndSpy = jest
        .spyOn(undefInstance.pool, 'end')
        .mockResolvedValue(undefined as never);
      jest.advanceTimersByTime(1000);
      expect(undefEndSpy).not.toHaveBeenCalled();
      await undefInstance.shutdown();
    } finally {
      jest.useRealTimers();
    }
  });

  it('enforces bounded LRU maxPools and rejects userId without tenantId (#1058)', async () => {
    const tenant1 = '11111111-1111-4111-8111-111111111111';
    const tenant2 = '22222222-2222-4222-8222-222222222222';
    const tenant3 = '33333333-3333-4333-8333-333333333333';
    const config = makeConfig({ db: { maxPools: 2, idleTimeoutMillis: 0 } });
    const db = new DBManager(config);

    // Setting userId without tenantId throws instead of silently dropping userId
    ctx.run({ userId: USER_UUID }, () => {
      expect(() => db.getConnection(config)).toThrow(/tenantId/);
    });

    const p1 = ctx.run({ tenantId: tenant1 }, () => db.getConnection(config));
    const p2 = ctx.run({ tenantId: tenant2 }, () => db.getConnection(config));
    const end1 = jest.spyOn(p1, 'end').mockResolvedValue(undefined as never);
    const end2 = jest.spyOn(p2, 'end').mockResolvedValue(undefined as never);

    // Touch tenant1 to promote it in LRU so tenant2 becomes oldest
    ctx.run({ tenantId: tenant1 }, () => db.getConnection(config));

    // Adding tenant3 evicts tenant2 (LRU), keeping tenant1 and tenant3
    ctx.run({ tenantId: tenant3 }, () => db.getConnection(config));
    await Promise.resolve();

    expect(db.connections.size).toBe(2);
    expect(db.connections.has(tenant1)).toBe(true);
    expect(db.connections.has(tenant2)).toBe(false);
    expect(db.connections.has(tenant3)).toBe(true);
    expect(end2).toHaveBeenCalledTimes(1);
    expect(end1).not.toHaveBeenCalled();

    await db.clear(config);
  });

  it('never LRU-evicts the base pool (nile.db) when tenant pools exceed maxPools', async () => {
    const tenant1 = '11111111-1111-4111-8111-111111111111';
    const tenant2 = '22222222-2222-4222-8222-222222222222';
    const config = makeConfig({ db: { maxPools: 2, idleTimeoutMillis: 0 } });
    const db = new DBManager(config);

    const basePool = db.getConnection(config, true);
    const baseEnd = jest
      .spyOn(basePool, 'end')
      .mockResolvedValue(undefined as never);
    const p1 = ctx.run({ tenantId: tenant1 }, () => db.getConnection(config));
    const end1 = jest.spyOn(p1, 'end').mockResolvedValue(undefined as never);

    // Adding tenant2 must evict tenant1, NOT base
    ctx.run({ tenantId: tenant2 }, () => db.getConnection(config));
    await Promise.resolve();

    expect(db.connections.has('base')).toBe(true);
    expect(db.connections.has(tenant1)).toBe(false);
    expect(db.connections.has(tenant2)).toBe(true);
    expect(baseEnd).not.toHaveBeenCalled();
    expect(end1).toHaveBeenCalledTimes(1);

    await db.clear(config);
  });
});
