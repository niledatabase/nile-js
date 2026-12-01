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

  it('runs parameterized set_config before returning a client from connect()', async () => {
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

    const client = await pool.connect();
    expect(client).toBe(mockClient);
    expect(mockClient.query).toHaveBeenCalledTimes(1);
    expect(mockClient.query).toHaveBeenCalledWith(
      "SELECT set_config('nile.tenant_id', $1, false), set_config('nile.user_id', $2, false)",
      [TENANT_UUID, USER_UUID]
    );
    await pool.end();
  });

  it('resets nile.user_id to NULL when only tenantId is provided', async () => {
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
      "SELECT set_config('nile.tenant_id', $1, false), set_config('nile.user_id', NULL, false)",
      [TENANT_UUID]
    );
    await pool.end();
  });

  it('aborts query and destroys client when set_config fails (preventing unscoped tenant bypass)', async () => {
    const config = makeConfig();
    const pool = new PoolWithLogger(config.db, config.logger, {
      tenantId: TENANT_UUID,
    });

    const setConfigError = new Error('tenant does not exist');
    const mockDone = jest.fn();
    const mockClient = {
      query: jest.fn().mockRejectedValue(setConfigError),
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

    // Only set_config ran; caller query was never executed
    expect(mockClient.query).toHaveBeenCalledTimes(1);
    expect(mockClient.query).toHaveBeenCalledWith(
      "SELECT set_config('nile.tenant_id', $1, false), set_config('nile.user_id', NULL, false)",
      [TENANT_UUID]
    );
    // Client was destroyed via error release
    expect(mockDone).toHaveBeenCalledWith(setConfigError);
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
});
