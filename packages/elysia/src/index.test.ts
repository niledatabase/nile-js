import { jest, describe, expect, it, beforeEach } from '@jest/globals';
import { Elysia } from 'elysia';

import { nilePlugin } from './index';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FixAny = any;

function createMockNile(overrides: Partial<FixAny> = {}) {
  const mockHandlers = {
    GET: jest
      .fn<(req: Request) => Promise<Response>>()
      .mockResolvedValue(
        new Response(JSON.stringify({ msg: 'GET OK' }), { status: 200 })
      ),
    POST: jest
      .fn<(req: Request) => Promise<Response>>()
      .mockImplementation(async (req: Request) => {
        const text = await req.text();
        return new Response(JSON.stringify({ msg: 'POST OK', body: text }), {
          status: 201,
          headers: { 'content-type': 'application/json' },
        });
      }),
    PUT: jest
      .fn<(req: Request) => Promise<Response>>()
      .mockImplementation(async (req: Request) => {
        const text = await req.text();
        return new Response(JSON.stringify({ msg: 'PUT OK', body: text }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }),
    DELETE: jest
      .fn<(req: Request) => Promise<Response>>()
      .mockImplementation(async (req: Request) => {
        const text = await req.text();
        return new Response(JSON.stringify({ msg: 'DELETE OK', body: text }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }),
  };

  const mockNile: FixAny = {
    paths: {
      get: ['/api/test/{id}'],
      post: ['/api/submit/{formId}'],
      put: ['/api/update/{id}'],
      delete: ['/api/remove/{id}'],
    },
    handlers: mockHandlers,
    withContext: jest.fn(async (context: FixAny, cb?: FixAny) => {
      const scoped = {
        ...mockNile,
        handlers: mockHandlers,
        getContext: () => context,
      };
      if (typeof cb === 'function') {
        return cb(scoped);
      }
      return scoped;
    }),
    ...overrides,
  };

  return { mockNile, mockHandlers };
}

describe('Elysia Nile integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('registers routes pointing to server handlers', async () => {
    const { mockNile, mockHandlers } = createMockNile();
    const app = new Elysia().use(nilePlugin(mockNile as FixAny));

    const req = new Request('http://localhost/api/test/123');
    const res = await app.handle(req);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ msg: 'GET OK' });

    expect(mockHandlers.GET).toHaveBeenCalled();
    const lastCall = mockHandlers.GET.mock.lastCall;
    expect(lastCall).toBeDefined();
    const [calledReq] = lastCall ?? [];
    expect(calledReq).toBeInstanceOf(Request);
    expect(calledReq?.url).toContain('/api/test/123');
  });

  it('preserves unconsumed JSON, form-urlencoded, and DELETE request bodies', async () => {
    const { mockNile, mockHandlers } = createMockNile();
    const app = new Elysia().use(nilePlugin(mockNile as FixAny));

    // JSON POST
    const jsonRes = await app.handle(
      new Request('http://localhost/api/submit/form1', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'a@b.com', password: 'secret' }),
      })
    );
    expect(jsonRes.status).toBe(201);
    expect(await jsonRes.json()).toEqual({
      msg: 'POST OK',
      body: JSON.stringify({ email: 'a@b.com', password: 'secret' }),
    });

    // Form-urlencoded PUT
    const formRes = await app.handle(
      new Request('http://localhost/api/update/item1', {
        method: 'PUT',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: 'name=hello+world&active=true',
      })
    );
    expect(formRes.status).toBe(200);
    expect(await formRes.json()).toEqual({
      msg: 'PUT OK',
      body: 'name=hello+world&active=true',
    });

    // JSON DELETE (e.g. MFA removal)
    const delRes = await app.handle(
      new Request('http://localhost/api/remove/mfa1', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: '123456', remove: true }),
      })
    );
    expect(delRes.status).toBe(200);
    expect(await delRes.json()).toEqual({
      msg: 'DELETE OK',
      body: JSON.stringify({ code: '123456', remove: true }),
    });
    expect(mockHandlers.DELETE).toHaveBeenCalledTimes(1);
  });

  it('preserves multiple Set-Cookie headers without duplicating the last one', async () => {
    const { mockNile, mockHandlers } = createMockNile();
    const headers = new Headers({ 'content-type': 'application/json' });
    headers.append('set-cookie', 'a=1; Path=/; HttpOnly');
    headers.append('set-cookie', 'b=2; Path=/; HttpOnly');
    mockHandlers.GET.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200, headers })
    );

    const app = new Elysia().use(nilePlugin(mockNile as FixAny));
    const res = await app.handle(new Request('http://localhost/api/test/123'));

    expect(res.status).toBe(200);
    expect(res.headers.getSetCookie()).toEqual([
      'a=1; Path=/; HttpOnly',
      'b=2; Path=/; HttpOnly',
    ]);
  });

  it('passes context and tenantId to Nile', async () => {
    const { mockNile } = createMockNile({
      paths: {
        get: ['/api/tenants/{tenantId}/users'],
        post: [],
        put: [],
        delete: [],
      },
    });

    const app = new Elysia().use(nilePlugin(mockNile as FixAny));
    const req = new Request('http://localhost/api/tenants/my-tenant/users');
    await app.handle(req);

    expect(mockNile.withContext).toHaveBeenCalled();
    const [context] = mockNile.withContext.mock.lastCall as FixAny;
    expect(context.tenantId).toBe('my-tenant');
  });

  it('propagates isolated per-request Nile context to concurrent user-defined Elysia routes', async () => {
    const { mockNile } = createMockNile();
    const delay = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    const app = new Elysia()
      .use(nilePlugin(mockNile as FixAny))
      .get('/tenants/:tenantId/info', async ({ nile }) => {
        const ctx = nile.getContext();
        await delay(ctx.tenantId === 'tenant-A' ? 25 : 5);
        return {
          tenantId: nile.getContext().tenantId,
          cookie: nile.getContext().headers.get('cookie'),
        };
      });

    const [resA, resB] = await Promise.all([
      app.handle(
        new Request('http://localhost/tenants/tenant-A/info', {
          headers: { cookie: 'session=tokenA' },
        })
      ),
      app.handle(
        new Request('http://localhost/tenants/tenant-B/info', {
          headers: { cookie: 'session=tokenB' },
        })
      ),
    ]);

    expect(await resA.json()).toEqual({
      tenantId: 'tenant-A',
      cookie: 'session=tokenA',
    });
    expect(await resB.json()).toEqual({
      tenantId: 'tenant-B',
      cookie: 'session=tokenB',
    });
  });

  it('throws if nile instance is missing', () => {
    expect(() => {
      // @ts-expect-error - should be there
      nilePlugin(undefined);
    }).toThrow('Nile instance is required');
  });

  it('allows chaining methods and accessing request-scoped nile context', async () => {
    const { mockNile } = createMockNile();
    const req = new Request('http://localhost/extra');
    const app = new Elysia()
      .use(nilePlugin(mockNile as FixAny))
      .get('/extra', ({ nile }) => {
        return nile ? 'has-nile' : 'no-nile';
      });

    const res = await app.handle(req);
    expect(await res.text()).toBe('has-nile');
    expect('nile' in app.decorator).toBe(true);
  });

  it('preserves app.decorator.nile in onTransform hooks and does not wipe default tenantId when no :tenantId param exists', async () => {
    const { mockNile } = createMockNile();
    let seenInTransform = false;
    const app = new Elysia()
      .use(nilePlugin(mockNile as FixAny))
      .onTransform((ctx) => {
        if (ctx.nile) {
          seenInTransform = true;
        }
      })
      .get('/no-param', ({ nile }) => ({
        hasTenantKey: 'tenantId' in nile.getContext(),
        nileOrigin: nile.getContext().headers.get('nile-origin'),
      }));

    const res = await app.handle(
      new Request('http://localhost/no-param', {
        headers: { 'nile-origin': 'https://evil.example' },
      })
    );
    expect(seenInTransform).toBe(true);
    expect(await res.json()).toEqual({
      hasTenantKey: false,
      nileOrigin: null,
    });
  });
});
