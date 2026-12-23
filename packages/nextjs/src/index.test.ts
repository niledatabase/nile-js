import { Server, TENANT_COOKIE, ctx } from '@niledatabase/server';

import { nextJs } from './index';

const mockHeaders = jest.fn();
const mockCookies = jest.fn();

jest.mock(
  'next/headers',
  () => ({
    headers: () => mockHeaders(),
    cookies: () => mockCookies(),
  }),
  { virtual: true }
);

const createServer = (extra?: Record<string, unknown>) =>
  new Server({
    user: 'u',
    password: 'p',
    databaseName: 'db',
    apiUrl: 'https://api.example.com',
    origin: 'https://app.example.com',
    extensions: [nextJs],
    ...extra,
  });

describe('@niledatabase/nextjs extension', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('gracefully no-ops outside a Next.js request scope (scripts/cron/tests)', async () => {
    mockHeaders.mockRejectedValue(
      new Error('`headers` was called outside a request scope.')
    );
    const server = createServer({ tenantId: 'default-tenant' });

    const context = await server.withContext(async (n) => n.getContext());
    expect(context.tenantId).toBe('default-tenant');
  });

  it('rethrows Next.js DYNAMIC_SERVER_USAGE, StaticGenBailoutError, and cache errors', async () => {
    const dynamicErr = Object.assign(
      new Error('Dynamic server usage: headers'),
      { digest: 'DYNAMIC_SERVER_USAGE' }
    );
    mockHeaders.mockRejectedValueOnce(dynamicErr);
    const server = createServer();

    await expect(
      server.withContext(async (n) => n.getContext())
    ).rejects.toMatchObject({ digest: 'DYNAMIC_SERVER_USAGE' });

    const staticBailoutErr = Object.assign(
      new Error('Static generation bailout'),
      { code: 'NEXT_STATIC_GEN_BAILOUT' }
    );
    mockHeaders.mockRejectedValueOnce(staticBailoutErr);
    await expect(
      server.withContext(async (n) => n.getContext())
    ).rejects.toMatchObject({ code: 'NEXT_STATIC_GEN_BAILOUT' });

    mockHeaders.mockRejectedValueOnce(
      new Error('headers() cannot be called inside "use cache"')
    );
    await expect(
      server.withContext(async (n) => n.getContext())
    ).rejects.toThrow(/use cache/);
  });

  it('hydrates headers and tenantId from Next.js request cookies', async () => {
    mockHeaders.mockResolvedValue(
      new Headers({
        cookie: `${TENANT_COOKIE}=tenant-from-cookie; nile.session-token=sess-1`,
        'x-forwarded-host': 'app.example.com',
      })
    );
    mockCookies.mockResolvedValue({
      get: (name: string) =>
        name === TENANT_COOKIE ? { value: 'tenant-from-cookie' } : undefined,
    });

    const server = createServer();
    const context = await server.withContext(async (n) => n.getContext());

    expect(context.tenantId).toBe('tenant-from-cookie');
    expect(context.headers.get('cookie')).toContain(
      'nile.session-token=sess-1'
    );
    expect(context.headers.get('x-forwarded-host')).toBe('app.example.com');
  });

  it('does not leak tenantId across requests while preserving configured default tenantId when cookie is absent', async () => {
    const serverWithDefault = createServer({ tenantId: 'default-tenant' });
    const serverNoDefault = createServer();

    // Request 1 has tenant cookie
    mockHeaders.mockResolvedValue(
      new Headers({
        cookie: `${TENANT_COOKIE}=tenant-a`,
        'nile-origin': 'https://evil.example',
      })
    );
    mockCookies.mockResolvedValue({
      get: (name: string) =>
        name === TENANT_COOKIE ? { value: 'tenant-a' } : undefined,
    });
    const ctx1 = await serverWithDefault.withContext(async (n) =>
      n.getContext()
    );
    expect(ctx1.tenantId).toBe('tenant-a');
    // Spoofed incoming nile-origin must be stripped, keeping server-configured origin
    expect(ctx1.headers.get('nile-origin')).toBe('https://app.example.com');

    // Request 2 has no tenant cookie -> must NOT leak tenant-a; preserves default-tenant when configured, undefined otherwise
    mockHeaders.mockResolvedValue(new Headers({ cookie: 'other=1' }));
    mockCookies.mockResolvedValue({
      get: () => undefined,
    });
    const ctx2WithDefault = await serverWithDefault.withContext(async (n) =>
      n.getContext()
    );
    expect(ctx2WithDefault.tenantId).toBe('default-tenant');

    const ctx2NoDefault = await serverNoDefault.withContext(async (n) =>
      n.getContext()
    );
    expect(ctx2NoDefault.tenantId).toBeNull();
  });

  it('reads __Secure-nile.tenant-id cookie fallback', async () => {
    mockHeaders.mockResolvedValue(new Headers());
    mockCookies.mockResolvedValue({
      get: (name: string) =>
        name === `__Secure-${TENANT_COOKIE}`
          ? { value: 'secure-cookie-tenant' }
          : undefined,
    });
    const server = createServer();
    const context = await server.withContext(async (n) => n.getContext());
    expect(context.tenantId).toBe('secure-cookie-tenant');
  });

  it('lets explicit withContext({ tenantId }) override the Next.js cookie tenant', async () => {
    mockHeaders.mockResolvedValue(
      new Headers({ cookie: `${TENANT_COOKIE}=cookie-tenant` })
    );
    mockCookies.mockResolvedValue({
      get: (name: string) =>
        name === TENANT_COOKIE ? { value: 'cookie-tenant' } : undefined,
    });

    const server = createServer();
    const context = await server.withContext(
      { tenantId: 'explicit-tenant' },
      async (n) => n.getContext()
    );

    expect(context.tenantId).toBe('explicit-tenant');
    expect(mockHeaders).toHaveBeenCalledTimes(1);
    expect(mockCookies).toHaveBeenCalledTimes(1);
  });

  it('propagates Set-Cookie tokens inside active ALS context and safely no-ops outside', async () => {
    const ext = nextJs();
    const response = new Response(null, {
      status: 200,
      headers: {
        'set-cookie': 'nile.session-token=fresh-tok; Path=/; HttpOnly',
      },
    });

    // Outside ALS context: should not warn or throw
    const setSpy = jest.spyOn(ctx, 'set');
    await ext.onResponse?.({ response }, ctx);
    expect(setSpy).not.toHaveBeenCalled();

    // Inside ALS context: merges response cookies into active store
    await ctx.run(
      { headers: new Headers({ cookie: 'existing=1' }) },
      async () => {
        await ext.onResponse?.({ response }, ctx);
        const cookie = ctx.get().headers.get('cookie');
        expect(cookie).toContain('existing=1');
        expect(cookie).toContain('nile.session-token=fresh-tok');
      }
    );

    setSpy.mockRestore();
  });

  it('preserves Set-Cookie tokens from handlers.withContext without clobbering via stale request headers', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ id: 'u-1' }), {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'set-cookie': 'nile.session-token=new-sess; Path=/; HttpOnly',
        },
      })
    );
    mockHeaders.mockResolvedValue(
      new Headers({ cookie: 'nile.session-token=stale-sess' })
    );
    mockCookies.mockResolvedValue({ get: () => undefined });

    const server = createServer();
    const req = new Request('https://app.example.com/api/me', {
      headers: { cookie: 'nile.session-token=stale-sess' },
    });
    const { nile } = await server.handlers.withContext.GET(req);
    const cookie = nile.getContext().headers.get('cookie');
    expect(cookie).toContain('nile.session-token=new-sess');
    expect(cookie).not.toContain('stale-sess');

    fetchSpy.mockRestore();
  });
});
