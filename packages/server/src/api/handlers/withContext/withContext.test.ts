import { Server } from '../../../Server';
import { Config } from '../../../utils/Config';
import * as EventModule from '../../../utils/Event';

import { handlersWithContext, updateConfig } from '.';

const mockGET = jest.fn();
const mockPOST = jest.fn();
const mockDELETE = jest.fn();
const mockPUT = jest.fn();

jest.mock('../GET', () => jest.fn(() => mockGET));
jest.mock('../POST', () => jest.fn(() => mockPOST));
jest.mock('../DELETE', () => jest.fn(() => mockDELETE));
jest.mock('../PUT', () => jest.fn(() => mockPUT));

describe('handlersWithContext (#1059)', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('returns all four HTTP method handlers', () => {
    const config = new Config({ origin: 'https://api.example.com' });
    const handlers = handlersWithContext(config);
    expect(handlers).toHaveProperty('GET');
    expect(handlers).toHaveProperty('POST');
    expect(handlers).toHaveProperty('DELETE');
    expect(handlers).toHaveProperty('PUT');
  });

  it('preserves production origin on non-302 responses and handles relative 302 Location headers', () => {
    const config = new Config({
      origin: 'https://app.prod.example.com',
      user: 'prog-user',
      password: 'prog-password',
      databaseName: 'prog-db',
      apiUrl: 'https://us-west-2.api.thenile.dev/v2/databases/prog-db',
    });

    const okRes = new Response(null, { status: 200 });
    const okUpdated = updateConfig(
      okRes,
      config,
      new Request('https://app.prod.example.com/api/me')
    );
    expect(okUpdated.origin).toBe('https://app.prod.example.com');
    expect(okUpdated.user).toBe('prog-user');
    expect(okUpdated.password).toBe('prog-password');
    expect(okUpdated.databaseName).toBe('prog-db');

    const relRedirect = new Response(null, {
      status: 302,
      headers: { location: '/dashboard?welcome=1' },
    });
    const relUpdated = updateConfig(
      relRedirect,
      config,
      new Request('https://app.prod.example.com/api/auth/callback/google')
    );
    expect(relUpdated.origin).toBe('https://app.prod.example.com');

    const absRedirect = new Response(null, {
      status: 302,
      headers: { location: 'https://portal.example.com/home' },
    });
    const absUpdated = updateConfig(
      absRedirect,
      config,
      new Request('https://app.prod.example.com/api/auth/callback/google')
    );
    expect(absUpdated.origin).toBe('https://portal.example.com');

    // When config.origin is unset, resolveOrigin must fall back to req.url instead of localhost:3000
    const noOriginConfig = new Config({
      user: 'prog-user',
      password: 'prog-password',
      databaseName: 'prog-db',
      apiUrl: 'https://us-west-2.api.thenile.dev/v2/databases/prog-db',
    });
    const prodReq = new Request('https://prod.vercel.app/api/signup', {
      headers: {
        cookie: '__Secure-nile.tenant-id=11111111-1111-4111-8111-111111111111',
      },
    });
    const prodUpdated = updateConfig(okRes, noOriginConfig, prodReq);
    expect(prodUpdated.origin).toBe('https://prod.vercel.app');
    expect(prodUpdated.tenantId).toBe('11111111-1111-4111-8111-111111111111');
  });

  it('merges incoming request cookies with multiple response Set-Cookie headers using getSetCookie()', () => {
    const config = new Config({
      origin: 'https://app.prod.example.com',
      user: 'u',
      password: 'p',
      databaseName: 'db',
      apiUrl: 'https://api.example.com',
    });

    const headers = new Headers();
    headers.append(
      'set-cookie',
      'nile.session-token=new-tok=abc==; Path=/; HttpOnly'
    );
    headers.append('set-cookie', 'nile.csrf-token=csrf123; Path=/');
    headers.append('set-cookie', 'stale-cookie=; Max-Age=0; Path=/');

    const res = new Response(null, { status: 200, headers });
    const req = new Request('https://app.prod.example.com/api/auth/session', {
      headers: {
        cookie: 'existing=keep; stale-cookie=old; nile.session-token=old-token',
      },
    });

    const updated = updateConfig(res, config, req);
    const cookieHeader = (updated.headers as Headers).get('cookie') ?? '';
    expect(cookieHeader).toContain('existing=keep');
    expect(cookieHeader).toContain('nile.session-token=new-tok=abc==');
    expect(cookieHeader).toContain('nile.csrf-token=csrf123');
    expect(cookieHeader).not.toContain('stale-cookie');
  });

  it('returns lightweight scoped Server handles without re-running onConfigure, leaking listeners, or crashing on programmatic DB config', async () => {
    delete process.env.NILEDB_USER;
    delete process.env.NILEDB_PASSWORD;
    delete process.env.NILEDB_NAME;
    delete process.env.NILEDB_POSTGRES_URL;
    delete process.env.NILEDB_API_URL;

    const watchEvictSpy = jest.spyOn(EventModule, 'watchEvictPool');
    const watchTenantSpy = jest.spyOn(EventModule, 'watchTenantId');
    const watchUserSpy = jest.spyOn(EventModule, 'watchUserId');
    const watchHeadersSpy = jest.spyOn(EventModule, 'watchHeaders');

    const onConfigure = jest.fn();
    const server = new Server({
      origin: 'https://app.prod.example.com',
      user: 'prog-user',
      password: 'prog-password',
      databaseName: 'prog-db',
      apiUrl: 'https://api.example.com/v2/databases/prog-db',
      extensions: [() => ({ id: 'spy', onConfigure })],
    });

    expect(onConfigure).toHaveBeenCalledTimes(1);

    for (let i = 0; i < 5; i += 1) {
      mockGET.mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: {
            location: '/dashboard',
            'set-cookie': `nile.session-token=tok-${i}; Path=/`,
          },
        })
      );
      const { response, nile } = await server.handlers.withContext.GET(
        new Request('https://app.prod.example.com/api/auth/callback/google', {
          headers: { cookie: `req-cookie=${i}` },
        })
      );
      expect(response.status).toBe(302);
      const ctx = nile.getContext();
      expect(ctx.headers.get('cookie')).toContain(`req-cookie=${i}`);
      expect(ctx.headers.get('cookie')).toContain(
        `nile.session-token=tok-${i}`
      );
    }

    // onConfigure never re-runs per request, and zero global listeners are registered
    expect(onConfigure).toHaveBeenCalledTimes(1);
    expect(watchEvictSpy).not.toHaveBeenCalled();
    expect(watchTenantSpy).not.toHaveBeenCalled();
    expect(watchUserSpy).not.toHaveBeenCalled();
    expect(watchHeadersSpy).not.toHaveBeenCalled();
  });

  it('dispatches POST, PUT, and DELETE handlers cleanly', async () => {
    const config = new Config({ origin: 'https://api.example.com' });
    const handlers = handlersWithContext(config);

    const postReq = new Request('https://api.example.com', { method: 'POST' });
    await handlers.POST(postReq);
    expect(mockPOST).toHaveBeenCalledWith(postReq);

    const deleteReq = new Request('https://api.example.com', {
      method: 'DELETE',
    });
    await handlers.DELETE(deleteReq);
    expect(mockDELETE).toHaveBeenCalledWith(deleteReq);

    const putReq = new Request('https://api.example.com', { method: 'PUT' });
    await handlers.PUT(putReq);
    expect(mockPUT).toHaveBeenCalledWith(putReq);
  });
});
