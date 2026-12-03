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

  it('rethrows Next.js DYNAMIC_SERVER_USAGE signals so routes opt into dynamic rendering', async () => {
    const dynamicErr = Object.assign(
      new Error('Dynamic server usage: headers'),
      { digest: 'DYNAMIC_SERVER_USAGE' }
    );
    mockHeaders.mockRejectedValue(dynamicErr);
    const server = createServer();

    await expect(
      server.withContext(async (n) => n.getContext())
    ).rejects.toMatchObject({ digest: 'DYNAMIC_SERVER_USAGE' });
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

  it('clears stale tenantId across requests when tenant cookie is absent', async () => {
    const server = createServer({ tenantId: 'default-tenant' });

    // Request 1 has tenant cookie
    mockHeaders.mockResolvedValue(
      new Headers({ cookie: `${TENANT_COOKIE}=tenant-a` })
    );
    mockCookies.mockResolvedValue({
      get: (name: string) =>
        name === TENANT_COOKIE ? { value: 'tenant-a' } : undefined,
    });
    const ctx1 = await server.withContext(async (n) => n.getContext());
    expect(ctx1.tenantId).toBe('tenant-a');

    // Request 2 has no tenant cookie -> must clear tenantId instead of keeping stale value
    mockHeaders.mockResolvedValue(new Headers({ cookie: 'other=1' }));
    mockCookies.mockResolvedValue({
      get: () => undefined,
    });
    const ctx2 = await server.withContext(async (n) => n.getContext());
    expect(ctx2.tenantId).toBeUndefined();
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
