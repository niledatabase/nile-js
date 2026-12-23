import { Extension, NileConfig } from './types';
import { HEADER_ORIGIN, HEADER_SECURE_COOKIES } from './utils/constants';
import { getTenantId } from './utils/Config/envVars';
import { handlersWithContext } from './api/handlers/withContext';
import DbManager from './db';
import Users from './users';
import Tenants from './tenants';
import Auth from './auth';
import { Server, create } from './Server';
import { Config } from './utils/Config';
import { getActiveContext } from './api/utils/request-context';

// Mocks

jest.mock('./utils/Logger', () => {
  const mockWarn = jest.fn();
  const mockDebug = jest.fn();

  return () => () => ({
    warn: mockWarn,
    debug: mockDebug,
    error: jest.fn(),
    info: jest.fn(),
    silly: jest.fn(),
  });
});

jest.mock('./db');
jest.mock('./users');
jest.mock('./tenants');
jest.mock('./auth');
jest.mock('./utils/Config/envVars', () => ({
  getTenantId: jest.fn(() => 'env-tenant-id'),
  getSecureCookies: jest.fn(() => 'env-secure-cookies'),
  getCallbackUrl: jest.fn(() => 'env-callback-url'),
  getApiUrl: jest.fn(() => 'env-api-url'),
  getUsername: jest.fn(() => 'env-username'),
  getPassword: jest.fn(() => 'env-password'),
  getDatabaseName: jest.fn(() => 'env-database-name'),
  getDbHost: jest.fn(() => 'env-db-host'),
  getDbPort: jest.fn(() => 'env-db-port'),
}));

const mockPool = {
  query: jest.fn(),
  end: jest.fn(),
};

const mockClear = jest.fn();
const mockGetConnection = jest.fn<typeof mockPool, [Config?]>(() => mockPool);
(DbManager as jest.Mock).mockImplementation(() => ({
  getConnection: mockGetConnection,
  clear: mockClear,
}));

const TENANT_A = '11111111-1111-4111-8111-111111111111';
const TENANT_B = '22222222-2222-4222-8222-222222222222';
const USER_A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const USER_B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

describe('Server', () => {
  let config: NileConfig;
  let server: Server;

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetConnection.mockImplementation(() => mockPool);

    config = {
      origin: 'http://localhost',
      secureCookies: true,
      headers: {
        'x-custom': 'value',
      },
    };

    server = new Server(config);
  });

  it('should instantiate with initial config', () => {
    expect(server).toBeInstanceOf(Server);
    expect(getTenantId).toHaveBeenCalled();
    expect(Users).toHaveBeenCalledTimes(1);
    expect(Tenants).toHaveBeenCalledTimes(1);
    expect(Auth).toHaveBeenCalledTimes(1);
  });

  it('preserves programmatic tenantId in constructor without overwriting via envVars', () => {
    const serverWithTenant = new Server({
      ...config,
      tenantId: TENANT_A,
    });
    expect(serverWithTenant.getContext().tenantId).toBe(TENANT_A);
  });

  it('should provide database access and clear method', () => {
    const db = server.db;
    expect(db.query).toBeDefined();
    expect(typeof db.clearConnections).toBe('function');
    db.clearConnections();
    expect(mockClear).toHaveBeenCalled();
  });

  it('should return configured paths', () => {
    const { paths } = server;
    expect(typeof paths).toBe('object');
  });

  it('should return handlers with context', () => {
    const handlers = server.handlers;
    expect(Object.keys(handlers.withContext)).toEqual(
      Object.keys(handlersWithContext(new Config({})))
    );
  });

  it('should return a scoped instance with updated context (Headers) without mutating root', async () => {
    const newHeaders = new Headers({ tenantid: '123', userid: 'abc' });
    const updated = await server.withContext({ headers: newHeaders });
    const context = updated.getContext();
    expect(context.headers.get('tenantid')).toBe('123');
    // Root server must remain unmutated
    expect(server.getContext().headers.get('tenantid')).toBeNull();
  });

  it('should return a scoped instance with updated context (Request)', async () => {
    const request = new Request('http://localhost', {
      headers: { tenantid: '789' },
    });
    const updated = await server.withContext({ headers: request.headers });
    const context = updated.getContext();
    expect(context.headers.get('tenantid')).toBe('789');
  });

  it('should support object-style context setting without mutating root', async () => {
    const updated = await server.withContext({
      tenantId: 'override-tenant',
      userId: 'override-user',
    });
    const context = updated.getContext();
    expect(context.tenantId).toBe('override-tenant');
    expect(context.userId).toBe('override-user');
    expect(server.getContext().tenantId).toBe('env-tenant-id');
    expect(server.getContext().userId).toBeUndefined();
  });

  it('hydrates context from extensions once and lets explicit overrides win', async () => {
    const withContextMock = jest.fn(async (ctx) => {
      ctx.set({
        headers: new Headers({ cookie: 'foo=bar' }),
        tenantId: 'ext-tenant',
      });
    });

    const serverWithExtension = new Server({
      ...config,
      extensions: [() => ({ id: 'ext', withContext: withContextMock })],
    });

    const scoped = await serverWithExtension.withContext({
      tenantId: TENANT_A,
    });

    expect(withContextMock).toHaveBeenCalledTimes(1);
    const activeContext = scoped.getContext();
    expect(activeContext.headers.get('cookie')).toBe('foo=bar');
    expect(activeContext.tenantId).toBe(TENANT_A);
    // Root singleton remains untouched
    expect(serverWithExtension.getContext().tenantId).toBe('env-tenant-id');
  });

  it('preserves request headers via ext.withContext while skipping withTenantId/withUserId inside noContext()', async () => {
    const withContextMock = jest.fn(async (c) => {
      c.set({
        headers: new Headers({ cookie: 'nile.session-token=tok-1' }),
        tenantId: 'ext-tenant',
      });
    });
    const withTenantIdMock = jest.fn(() => 'ext-tenant');
    const withUserIdMock = jest.fn(() => 'ext-user');

    const serverWithExtension = new Server({
      ...config,
      extensions: [
        () => ({
          id: 'ext',
          withContext: withContextMock,
          withTenantId: withTenantIdMock,
          withUserId: withUserIdMock,
        }),
      ],
    });

    const result = await serverWithExtension.noContext(async (n) => {
      return n.getContext();
    });

    expect(result.headers.get('cookie')).toBe('nile.session-token=tok-1');
    expect(result.tenantId).toBeUndefined();
    expect(result.userId).toBeUndefined();
    expect(withContextMock).toHaveBeenCalledTimes(1);
    expect(withTenantIdMock).not.toHaveBeenCalled();
    expect(withUserIdMock).not.toHaveBeenCalled();
  });

  it('honors returned imperative withContext/noContext handles even inside an active outer ALS callback', async () => {
    const seenTenants: Array<string | null | undefined> = [];
    mockGetConnection.mockImplementation((cfg?: Config) => {
      const active = getActiveContext();
      const useOwn =
        Boolean(cfg?.isScoped) && (!active || cfg?.boundStore !== active);
      const effectiveTenant = useOwn
        ? cfg?.context.tenantId
        : (active?.tenantId ?? cfg?.context.tenantId);
      seenTenants.push(effectiveTenant);
      return {
        query: jest.fn(async () => ({ rows: [{ tenant: effectiveTenant }] })),
      } as unknown as typeof mockPool;
    });

    await server.withContext({ tenantId: TENANT_A }, async (nileA) => {
      const scopedB = await server.withContext({ tenantId: TENANT_B });
      const admin = await server.noContext();

      expect(nileA.getContext().tenantId).toBe(TENANT_A);
      expect(scopedB.getContext().tenantId).toBe(TENANT_B);
      expect(admin.getContext().tenantId).toBeUndefined();

      await nileA.query('SELECT 1');
      await scopedB.query('SELECT 1');
      await admin.query('SELECT 1');
    });

    expect(seenTenants).toEqual([TENANT_A, TENANT_B, undefined]);
  });

  it('does not re-run extensions for nested root withContext(overrides, fn) inside a hydrated ALS callback', async () => {
    const withContextMock = jest.fn(async (c) => {
      c.set({
        tenantId: TENANT_A,
        headers: new Headers({ cookie: 'session=ext' }),
      });
    });
    const serverWithExtension = new Server({
      ...config,
      extensions: [() => ({ id: 'ext', withContext: withContextMock })],
    });

    const nestedCtx = await serverWithExtension.withContext(async () => {
      return await serverWithExtension.withContext(
        { userId: USER_A },
        async (inner) => inner.getContext()
      );
    });

    expect(withContextMock).toHaveBeenCalledTimes(1);
    expect(nestedCtx.tenantId).toBe(TENANT_A);
    expect(nestedCtx.userId).toBe(USER_A);
  });

  it('isolates concurrent withContext callbacks across tenants and users with interleaved awaits', async () => {
    const observed: Array<{
      req: string;
      tenantId?: string | null;
      userId?: string | null;
      cookie: string | null;
      alsTenant?: string | null;
    }> = [];

    mockGetConnection.mockImplementation((cfg?: Config) => {
      const active = getActiveContext();
      return {
        query: jest.fn(async () => ({
          rows: [{ tenant: active?.tenantId ?? cfg?.context.tenantId }],
        })),
      } as unknown as typeof mockPool;
    });

    const delay = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    const [resA, resB] = await Promise.all([
      server.withContext(
        {
          tenantId: TENANT_A,
          userId: USER_A,
          headers: new Headers({ cookie: 'session=token-A' }),
        },
        async (nileA) => {
          await delay(25);
          const q = await nileA.query('SELECT 1');
          const c = nileA.getContext();
          observed.push({
            req: 'A',
            tenantId: c.tenantId,
            userId: c.userId,
            cookie: c.headers.get('cookie'),
            alsTenant: getActiveContext()?.tenantId,
          });
          return q;
        }
      ),
      server.withContext(
        {
          tenantId: TENANT_B,
          userId: USER_B,
          headers: new Headers({ cookie: 'session=token-B' }),
        },
        async (nileB) => {
          await delay(5);
          const q = await nileB.query('SELECT 1');
          const c = nileB.getContext();
          observed.push({
            req: 'B',
            tenantId: c.tenantId,
            userId: c.userId,
            cookie: c.headers.get('cookie'),
            alsTenant: getActiveContext()?.tenantId,
          });
          return q;
        }
      ),
    ]);

    expect(resA).toEqual({ rows: [{ tenant: TENANT_A }] });
    expect(resB).toEqual({ rows: [{ tenant: TENANT_B }] });

    const obsA = observed.find((o) => o.req === 'A');
    const obsB = observed.find((o) => o.req === 'B');
    expect(obsA).toEqual({
      req: 'A',
      tenantId: TENANT_A,
      userId: USER_A,
      cookie: 'session=token-A',
      alsTenant: TENANT_A,
    });
    expect(obsB).toEqual({
      req: 'B',
      tenantId: TENANT_B,
      userId: USER_B,
      cookie: 'session=token-B',
      alsTenant: TENANT_B,
    });
  });

  it('isolates concurrent non-callback scoped handles', async () => {
    const [scopedA, scopedB] = await Promise.all([
      server.withContext({
        tenantId: TENANT_A,
        headers: new Headers({ cookie: 's=A' }),
      }),
      server.withContext({
        tenantId: TENANT_B,
        headers: new Headers({ cookie: 's=B' }),
      }),
    ]);

    expect(scopedA.getContext().tenantId).toBe(TENANT_A);
    expect(scopedA.getContext().headers.get('cookie')).toBe('s=A');
    expect(scopedB.getContext().tenantId).toBe(TENANT_B);
    expect(scopedB.getContext().headers.get('cookie')).toBe('s=B');
    expect(server.getContext().tenantId).toBe('env-tenant-id');
  });

  it('create() should be a singleton', () => {
    const first = create();
    const second = create();
    expect(first).toBe(second);
  });

  it('forwards 3-arg callback overload in Server.query (#1069)', () => {
    const cb = jest.fn();
    server.query('SELECT $1', ['val'], cb);
    expect(mockPool.query).toHaveBeenCalledWith('SELECT $1', ['val'], cb);
  });

  it('populates origin and secureCookies headers even when config.headers is omitted (#1069)', () => {
    const s = new Server({
      origin: 'https://app.example.com',
      secureCookies: true,
    });
    const ctxHeaders = s.getContext().headers;
    expect(ctxHeaders.get(HEADER_ORIGIN)).toBe('https://app.example.com');
    expect(ctxHeaders.get(HEADER_SECURE_COOKIES)).toBe('true');
  });

  it('composes replace.handlers, clones config.extensions, and configures dynamically added extensions (#1069)', async () => {
    const order: string[] = [];
    const ext1: Extension = () => ({
      id: 'ext-1',
      onConfigure: () => {
        order.push('configure-1');
      },
      replace: {
        handlers: (handlers) => ({
          ...handlers,
          GET: async (req: Request) => {
            order.push('get-1');
            return handlers.GET(req);
          },
        }),
      },
    });
    const ext2: Extension = () => ({
      id: 'ext-2',
      onConfigure: () => {
        order.push('configure-2');
      },
      replace: {
        handlers: (handlers) => ({
          ...handlers,
          GET: async (req: Request) => {
            order.push('get-2');
            return handlers.GET(req);
          },
        }),
      },
    });
    const ext3: Extension = () => ({
      id: 'ext-3',
      onConfigure: () => {
        order.push('configure-3');
      },
      replace: {
        handlers: (handlers) => ({
          ...handlers,
          GET: async (req: Request) => {
            order.push('get-3');
            return handlers.GET(req);
          },
        }),
      },
    });

    const callerExtensions = [ext1, ext2];
    const s = new Server({
      ...config,
      extensions: callerExtensions,
    });
    s.extensions.add(ext3);
    expect(callerExtensions).toHaveLength(2);
    expect(order).toEqual(['configure-1', 'configure-2', 'configure-3']);

    const res = (await s.handlers.GET(
      'not-a-request' as unknown as Request
    )) as Response;
    expect(res).toBeInstanceOf(Response);
    expect(res.status).toBe(400);
    expect(order).toEqual([
      'configure-1',
      'configure-2',
      'configure-3',
      'get-3',
      'get-2',
      'get-1',
    ]);
  });

  it('returns 400 Response from handlers when called without a Request (#1069)', async () => {
    for (const method of ['GET', 'POST', 'PUT', 'DELETE'] as const) {
      const res = (await server.handlers[method](
        'invalid' as unknown as Request
      )) as Response;
      expect(res).toBeInstanceOf(Response);
      expect(res.status).toBe(400);
    }
  });

  it('rejects Promise from query() instead of throwing synchronously when getConnection() fails', async () => {
    mockGetConnection.mockImplementationOnce(() => {
      throw new Error('Invalid tenantId: must be a valid UUID');
    });
    await expect(server.query('SELECT 1')).rejects.toThrow(/Invalid tenantId/);
  });

  it('preserves outer scoped handle isolation during nested scopedA.noContext() and scopedA.withContext()', async () => {
    const scopedA = await server.withContext({ tenantId: TENANT_A });
    await scopedA.noContext(async (admin) => {
      expect(admin.getContext().tenantId).toBeUndefined();
      expect(scopedA.getContext().tenantId).toBe(TENANT_A);
    });
    await scopedA.withContext({ tenantId: TENANT_B }, async (scopedB) => {
      expect(scopedB.getContext().tenantId).toBe(TENANT_B);
      expect(scopedA.getContext().tenantId).toBe(TENANT_A);
    });
  });

  it('clears inherited userId when withContext explicitly clears tenantId', async () => {
    const scoped = await server.withContext({
      tenantId: TENANT_A,
      userId: USER_A,
    });
    const cleared = await scoped.withContext({ tenantId: null });
    expect(cleared.getContext().tenantId).toBeNull();
    expect(cleared.getContext().userId).toBeUndefined();
  });
});
