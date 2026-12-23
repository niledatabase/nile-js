import { createApp, createRouter, defineEventHandler, toWebHandler } from 'h3';
import {
  ctx as serverCtx,
  type CTX,
  type NileHandlers,
  type PartialContext,
} from '@niledatabase/server';

import { nitro, withNitroContext } from './index';

function createBaseHandlers(overrides: Partial<NileHandlers> = {}) {
  return {
    GET: jest.fn(
      async () =>
        new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
    ),
    POST: jest.fn(async (req: Request) => {
      const text = await req.text();
      return new Response(JSON.stringify({ received: text }), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      });
    }),
    PUT: jest.fn(async () => new Response('updated', { status: 200 })),
    DELETE: jest.fn(async (req: Request) => {
      const text = await req.text();
      if (text) {
        return new Response(JSON.stringify({ deleted: text }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response(null, { status: 204 });
    }),
    withContext: {} as NileHandlers['withContext'],
    ...overrides,
  } as unknown as NileHandlers;
}

describe('@niledatabase/nitro extension', () => {
  it('handles JSON, plain text, 302 redirects, 204 empty responses, and errors via portable Web H3 handler', async () => {
    const redirectHeaders = new Headers({
      location: 'https://accounts.google.com/o/oauth2/v2/auth',
      'content-encoding': 'gzip',
      'content-length': '999',
      'transfer-encoding': 'chunked',
    });
    redirectHeaders.append('set-cookie', 'a=1; Path=/; HttpOnly');
    redirectHeaders.append('set-cookie', 'b=2; Path=/; HttpOnly');

    const baseHandlers = createBaseHandlers({
      GET: jest.fn(async (req: Request) => {
        const path = new URL(req.url).pathname;
        if (path === '/api/redirect') {
          return new Response(null, { status: 302, headers: redirectHeaders });
        }
        if (path === '/api/text') {
          return new Response('plain text ok', {
            status: 200,
            headers: {
              'content-type': 'text/plain',
              'content-encoding': 'gzip',
              'content-length': '5',
            },
          });
        }
        if (path === '/api/unauth') {
          return new Response(null, { status: 401 });
        }
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }),
    });

    const ext = nitro();
    const nitroHandler = ext.replace?.handlers(baseHandlers);
    const app = createApp();
    const router = createRouter();
    router.use('/api/**', defineEventHandler(nitroHandler));
    app.use(router);
    const webHandler = toWebHandler(app);

    // 302 redirect with multiple Set-Cookie headers & stale encoding headers stripped
    const redirectRes = await webHandler(
      new Request('http://localhost/api/redirect')
    );
    expect(redirectRes.status).toBe(302);
    expect(redirectRes.headers.get('location')).toBe(
      'https://accounts.google.com/o/oauth2/v2/auth'
    );
    expect(redirectRes.headers.get('content-encoding')).toBeNull();
    expect(redirectRes.headers.get('content-length')).toBeNull();
    expect(redirectRes.headers.get('transfer-encoding')).toBeNull();
    expect(redirectRes.headers.getSetCookie()).toEqual([
      'a=1; Path=/; HttpOnly',
      'b=2; Path=/; HttpOnly',
    ]);

    // Plain text response (would crash old res.json())
    const textRes = await webHandler(new Request('http://localhost/api/text'));
    expect(textRes.status).toBe(200);
    expect(textRes.headers.get('content-encoding')).toBeNull();
    expect(await textRes.text()).toBe('plain text ok');

    // Empty 401 response
    const unauthRes = await webHandler(
      new Request('http://localhost/api/unauth')
    );
    expect(unauthRes.status).toBe(401);

    // 204 No Content on DELETE without body
    const emptyDelRes = await webHandler(
      new Request('http://localhost/api/me', { method: 'DELETE' })
    );
    expect(emptyDelRes.status).toBe(204);

    // DELETE with JSON body (e.g. MFA removal)
    const bodyDelRes = await webHandler(
      new Request('http://localhost/api/auth/mfa', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: '123456', remove: true }),
      })
    );
    expect(bodyDelRes.status).toBe(200);
    expect(await bodyDelRes.json()).toEqual({
      deleted: JSON.stringify({ code: '123456', remove: true }),
    });
  });

  it('returns 405 for unsupported HTTP methods and 500 on unexpected handler errors', async () => {
    const baseHandlers = createBaseHandlers({
      GET: jest.fn(async () => {
        throw new Error('boom');
      }),
    });

    const ext = nitro();
    const nitroHandler = ext.replace?.handlers(baseHandlers);
    const app = createApp();
    const router = createRouter();
    router.use('/api/**', defineEventHandler(nitroHandler));
    app.use(router);
    const webHandler = toWebHandler(app);

    const patchRes = await webHandler(
      new Request('http://localhost/api/me', { method: 'PATCH' })
    );
    expect(patchRes.status).toBe(405);

    const errRes = await webHandler(new Request('http://localhost/api/me'));
    expect(errRes.status).toBe(500);
    expect(await errRes.json()).toEqual({ message: 'boom' });
  });

  it('propagates H3 event headers and tenantId via withNitroContext and extension withContext', async () => {
    const ext = nitro();
    const app = createApp();
    app.use(
      '/tenants',
      defineEventHandler(async (event) => {
        event.context.params = { tenantId: 'tenant-123' };
        return withNitroContext(event, async () => {
          let captured: PartialContext = {};
          const mockCtx = {
            set: (partial: Partial<PartialContext>) => {
              captured = { ...captured, ...partial };
            },
          } as unknown as CTX;
          await ext.withContext?.(mockCtx);
          const directCtx = serverCtx.get();
          return {
            tenantId: captured.tenantId,
            cookie: captured.headers?.get('cookie'),
            directTenantId: directCtx.tenantId,
            directCookie: directCtx.headers.get('cookie'),
          };
        });
      })
    );

    const webHandler = toWebHandler(app);
    const res = await webHandler(
      new Request('http://localhost/tenants', {
        headers: { cookie: 'nile.session-token=tok1' },
      })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      tenantId: 'tenant-123',
      cookie: 'nile.session-token=tok1',
      directTenantId: 'tenant-123',
      directCookie: 'nile.session-token=tok1',
    });
  });

  it('strips untrusted client nile-origin headers and avoids setting tenantId: undefined when absent', async () => {
    const app = createApp();
    app.use(
      '/check',
      defineEventHandler(async (event) => {
        return withNitroContext(event, () => ({
          tenantId: serverCtx.get().tenantId,
          nileOrigin: serverCtx.get().headers.get('nile-origin'),
        }));
      })
    );

    const webHandler = toWebHandler(app);
    const res = await webHandler(
      new Request('http://localhost/check', {
        headers: { 'nile-origin': 'https://evil.example' },
      })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      tenantId: undefined,
      nileOrigin: null,
    });
  });
});
