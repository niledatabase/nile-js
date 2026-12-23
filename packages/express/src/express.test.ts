import { Readable } from 'stream';

import {
  ctx as serverCtx,
  CTX,
  ExtensionState,
  PartialContext,
  Server,
} from '@niledatabase/server';
import type {
  Request as ExpressRequest,
  Response as ExpressResponse,
  NextFunction,
  Express,
} from 'express';

import { express as expressExtension, cleaner } from '.';

describe('express extension', () => {
  let instance: Server;
  let mockApp: Express;

  beforeEach(() => {
    mockApp = {
      use: jest.fn(),
      param: jest.fn(),
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    } as unknown as Express;

    instance = {
      logger: () => ({
        error: jest.fn(),
        debug: jest.fn(),
        warn: jest.fn(),
        info: jest.fn(),
      }),
      handlers: {
        GET: jest.fn(
          async () =>
            new Response(JSON.stringify({ msg: 'GET OK' }), { status: 200 })
        ),
        POST: jest.fn(
          async () =>
            new Response(JSON.stringify({ msg: 'POST OK' }), { status: 201 })
        ),
        PUT: jest.fn(
          async () =>
            new Response(JSON.stringify({ msg: 'PUT OK' }), { status: 201 })
        ),
        DELETE: jest
          .fn()
          .mockResolvedValue(
            new Response(JSON.stringify({ msg: 'DELETE OK' }), { status: 200 })
          ),
      },
      withContext: jest.fn((_context, fn) => {
        return fn(instance);
      }),
      paths: {
        get: ['/test/{id}'],
        post: ['/submit/{formId}'],
        put: [],
        delete: [],
      },
    } as unknown as Server;
  });

  describe('cleaner()', () => {
    it('replaces {param} with :param', () => {
      expect(cleaner('/api/{tenantId}/resource')).toBe(
        '/api/:tenantId/resource'
      );
    });
  });

  describe('onConfigure & withContext isolation', () => {
    it('cleans up path params and updates instance.paths', () => {
      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);
      expect(instance.paths).toEqual({
        get: ['/test/:id'],
        post: ['/submit/:formId'],
        put: [],
        delete: [],
      });
    });

    it('isolates per-request AsyncLocalStorage context across concurrent Express requests', async () => {
      const middlewares: Array<
        (req: ExpressRequest, res: ExpressResponse, next: NextFunction) => void
      > = [];
      let tenantParamHandler:
        | ((
            req: ExpressRequest,
            res: ExpressResponse,
            next: NextFunction,
            tenantId: string
          ) => void)
        | undefined;

      (mockApp.use as jest.Mock).mockImplementation((fn) =>
        middlewares.push(fn)
      );
      (mockApp.param as jest.Mock).mockImplementation((name, fn) => {
        if (name === 'tenantId') tenantParamHandler = fn;
      });

      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const delay = (ms: number) =>
        new Promise((resolve) => setTimeout(resolve, ms));

      const runExpressReq = (
        headers: Record<string, string>,
        tenantId: string | undefined,
        waitMs: number
      ) =>
        new Promise<PartialContext>((resolve) => {
          const fakeReq = { headers } as unknown as ExpressRequest;
          const fakeRes = {} as ExpressResponse;
          middlewares[0](fakeReq, fakeRes, async () => {
            if (tenantId && tenantParamHandler) {
              tenantParamHandler(fakeReq, fakeRes, () => undefined, tenantId);
            }
            await delay(waitMs);
            let captured: PartialContext = {};
            const mockCtx = {
              set: (partial: Partial<PartialContext>) => {
                captured = { ...captured, ...partial };
              },
            } as unknown as CTX;
            await ext.withContext?.(mockCtx);
            resolve(captured);
          });
        });

      const [ctxA, ctxB, ctxNoTenant] = await Promise.all([
        runExpressReq({ cookie: 's=A' }, 'tenant-A', 25),
        runExpressReq({ cookie: 's=B' }, 'tenant-B', 5),
        runExpressReq({ cookie: 's=C' }, undefined, 10),
      ]);

      expect(ctxA.tenantId).toBe('tenant-A');
      expect(ctxA.headers?.get('cookie')).toBe('s=A');
      expect(ctxB.tenantId).toBe('tenant-B');
      expect(ctxB.headers?.get('cookie')).toBe('s=B');
      expect(ctxNoTenant.tenantId).toBeUndefined();
      expect(ctxNoTenant.headers?.get('cookie')).toBe('s=C');
      // Must NOT fire unawaited instance.withContext in middleware
      expect(instance.withContext).not.toHaveBeenCalled();
    });

    it('populates @niledatabase/server ALS ctx in app.use and app.param so direct nile.query() stays tenant-scoped', async () => {
      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const useMiddleware = (mockApp.use as jest.Mock).mock.calls[0][0];
      const paramMiddleware = (mockApp.param as jest.Mock).mock.calls[0][1];

      let seenTenant: string | null | undefined;
      let seenCookie: string | null | undefined;
      const req = {
        headers: { cookie: 'nile.session-token=tok' },
      } as unknown as ExpressRequest;

      await new Promise<void>((resolve) => {
        useMiddleware(req, {}, () => {
          paramMiddleware(
            req,
            {},
            () => {
              const active = serverCtx.get();
              seenTenant = active.tenantId;
              seenCookie = active.headers.get('cookie');
              resolve();
            },
            'tenant-direct'
          );
        });
      });

      expect(seenTenant).toBe('tenant-direct');
      expect(seenCookie).toBe('nile.session-token=tok');
    });
  });

  describe('onHandleRequest', () => {
    it('returns early without mutating or consuming internal Fetch Request SDK calls', async () => {
      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const sdkReq = new Request('http://localhost:3000/api/tenants', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Acme' }),
      });

      const result = await ext.onHandleRequest?.([
        sdkReq as unknown as ExpressRequest,
        undefined as unknown as ExpressResponse,
        undefined as unknown as NextFunction,
      ]);

      expect(result).toBeUndefined();
      expect(instance.handlers.POST).not.toHaveBeenCalled();
      expect(sdkReq.bodyUsed).toBe(false);
      await expect(sdkReq.json()).resolves.toEqual({ name: 'Acme' });
    });

    it('proxies GET request with JSON response and forwards all normalized headers', async () => {
      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const req = {
        method: 'GET',
        protocol: 'http',
        get: () => 'localhost',
        originalUrl: '/api/test',
        headers: {
          cookie: 'a=b',
          'nile.tenant-id': 'tenant-1',
          authorization: 'Bearer tok',
          'x-undefined': undefined,
          connection: 'keep-alive',
        },
        body: {},
      } as unknown as ExpressRequest;
      const res = {
        headersSent: false,
        status: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        json: jest.fn(),
        send: jest.fn(),
      } as unknown as ExpressResponse;

      const result = await ext.onHandleRequest?.([req, res, jest.fn()]);

      expect(instance.handlers.GET).toHaveBeenCalled();
      const [forwardedReq] = (instance.handlers.GET as jest.Mock).mock.calls[0];
      expect(forwardedReq.headers.get('cookie')).toBe('a=b');
      expect(forwardedReq.headers.get('nile.tenant-id')).toBe('tenant-1');
      expect(forwardedReq.headers.get('authorization')).toBe('Bearer tok');
      expect(forwardedReq.headers.get('x-undefined')).toBeNull();
      expect(forwardedReq.headers.get('connection')).toBeNull();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.send).toHaveBeenCalledWith(
        Buffer.from(JSON.stringify({ msg: 'GET OK' }))
      );
      expect(result).toBe(ExtensionState.onHandleRequest);
    });

    it('forwards DELETE bodies, string bodies without double-encoding, and raw unparsed streams', async () => {
      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const makeRes = () =>
        ({
          headersSent: false,
          status: jest.fn().mockReturnThis(),
          set: jest.fn().mockReturnThis(),
          json: jest.fn(),
          send: jest.fn(),
          end: jest.fn(),
        }) as unknown as ExpressResponse;

      // DELETE with JSON body (e.g. MFA removal)
      const deleteReq = {
        method: 'DELETE',
        protocol: 'http',
        get: () => 'localhost',
        originalUrl: '/api/auth/mfa',
        headers: { 'content-type': 'application/json' },
        body: { code: '123456', remove: true },
      } as unknown as ExpressRequest;
      await ext.onHandleRequest?.([deleteReq, makeRes(), jest.fn()]);
      const [forwardedDel] = (instance.handlers.DELETE as jest.Mock).mock
        .calls[0];
      await expect(forwardedDel.json()).resolves.toEqual({
        code: '123456',
        remove: true,
      });

      // String body must not be double-JSON-stringified
      const strReq = {
        method: 'POST',
        protocol: 'http',
        get: () => 'localhost',
        originalUrl: '/api/auth/signin/credentials',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: 'email=a%40b.com&password=pw',
      } as unknown as ExpressRequest;
      await ext.onHandleRequest?.([strReq, makeRes(), jest.fn()]);
      const [forwardedStr] = (instance.handlers.POST as jest.Mock).mock
        .calls[0];
      await expect(forwardedStr.text()).resolves.toBe(
        'email=a%40b.com&password=pw'
      );

      // Raw unparsed stream when express.json() was not mounted
      const rawStream = Readable.from([
        Buffer.from(JSON.stringify({ name: 'RawTenant' })),
      ]);
      const streamReq = Object.assign(rawStream, {
        method: 'POST',
        protocol: 'http',
        get: () => 'localhost',
        originalUrl: '/api/tenants',
        headers: { 'content-type': 'application/json' },
        body: undefined,
      }) as unknown as ExpressRequest;
      await ext.onHandleRequest?.([streamReq, makeRes(), jest.fn()]);
      const [forwardedStream] = (instance.handlers.POST as jest.Mock).mock
        .calls[1];
      await expect(forwardedStream.json()).resolves.toEqual({
        name: 'RawTenant',
      });

      // Express 4 express.json() sets req.body = {} on form-urlencoded requests
      // while leaving the stream unconsumed and _body falsy
      const formStream = Readable.from([
        Buffer.from('email=user%40example.com&password=secret'),
      ]);
      const express4FormReq = Object.assign(formStream, {
        method: 'POST',
        protocol: 'http',
        get: () => 'localhost',
        originalUrl: '/api/auth/callback/credentials',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: {},
      }) as unknown as ExpressRequest;
      await ext.onHandleRequest?.([express4FormReq, makeRes(), jest.fn()]);
      const [forwardedForm] = (instance.handlers.POST as jest.Mock).mock
        .calls[2];
      await expect(forwardedForm.text()).resolves.toBe(
        'email=user%40example.com&password=secret'
      );
    });

    it('handles non-JSON response fallback', async () => {
      (instance.handlers.GET as jest.Mock).mockResolvedValue(
        new Response('Plain text body', { status: 200 })
      );
      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const req = {
        method: 'GET',
        protocol: 'http',
        get: () => 'localhost',
        originalUrl: '/api/test',
        headers: {},
        body: {},
      } as unknown as ExpressRequest;
      const res = {
        headersSent: false,
        status: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        json: jest.fn(),
        send: jest.fn(),
      } as unknown as ExpressResponse;

      await ext.onHandleRequest?.([req, res, jest.fn()]);

      expect(res.send).toHaveBeenCalledWith(Buffer.from('Plain text body'));
    });

    it('preserves raw JSON string literals, JSON null, and 204 empty bodies without corruption (#1066)', async () => {
      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const makeReq = () =>
        ({
          method: 'GET',
          protocol: 'http',
          get: () => 'localhost',
          originalUrl: '/api/test',
          headers: {},
          body: {},
        }) as unknown as ExpressRequest;
      const makeRes = () =>
        ({
          headersSent: false,
          status: jest.fn().mockReturnThis(),
          set: jest.fn().mockReturnThis(),
          json: jest.fn(),
          send: jest.fn(),
          end: jest.fn(),
        }) as unknown as ExpressResponse;

      // JSON string literal `"ok"` must stay quoted JSON bytes, not be unquoted
      (instance.handlers.GET as jest.Mock).mockResolvedValueOnce(
        new Response(JSON.stringify('ok'), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      );
      const resStr = makeRes();
      await ext.onHandleRequest?.([makeReq(), resStr, jest.fn()]);
      expect(resStr.send).toHaveBeenCalledWith(Buffer.from('"ok"'));

      // JSON null must stay `null`, not become `{}`
      (instance.handlers.GET as jest.Mock).mockResolvedValueOnce(
        new Response('null', {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      );
      const resNull = makeRes();
      await ext.onHandleRequest?.([makeReq(), resNull, jest.fn()]);
      expect(resNull.send).toHaveBeenCalledWith(Buffer.from('null'));

      // 204 No Content calls res.end()
      (instance.handlers.GET as jest.Mock).mockResolvedValueOnce(
        new Response(null, { status: 204 })
      );
      const res204 = makeRes();
      await ext.onHandleRequest?.([makeReq(), res204, jest.fn()]);
      expect(res204.status).toHaveBeenCalledWith(204);
      expect(res204.end).toHaveBeenCalledTimes(1);
      expect(res204.send).not.toHaveBeenCalled();
    });

    it('does not re-send headers if already sent', async () => {
      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const req = {
        method: 'GET',
        protocol: 'http',
        get: () => 'localhost',
        originalUrl: '/api/test',
        headers: {},
        body: {},
      } as unknown as ExpressRequest;
      const res = {
        headersSent: true,
        status: jest.fn(),
        set: jest.fn(),
        json: jest.fn(),
        send: jest.fn(),
      } as unknown as ExpressResponse;

      const result = await ext.onHandleRequest?.([req, res, jest.fn()]);

      expect(res.status).not.toHaveBeenCalled();
      expect(result).toBe(ExtensionState.onHandleRequest);
    });

    it('strips content-encoding, content-length, and transfer-encoding headers while preserving multiple Set-Cookie headers', async () => {
      const upstreamHeaders = new Headers({
        'content-type': 'application/json',
        'content-encoding': 'gzip',
        'content-length': '20',
        'transfer-encoding': 'chunked',
        'cache-control': 'no-store',
      });
      upstreamHeaders.append('set-cookie', 'a=1; Path=/');
      upstreamHeaders.append('set-cookie', 'b=2; Path=/');
      (instance.handlers.GET as jest.Mock).mockResolvedValue(
        new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: upstreamHeaders,
        })
      );
      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const req = {
        method: 'GET',
        protocol: 'http',
        get: () => 'localhost',
        originalUrl: '/api/test',
        headers: {},
        body: {},
      } as unknown as ExpressRequest;
      const res = {
        headersSent: false,
        status: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        json: jest.fn(),
        send: jest.fn(),
      } as unknown as ExpressResponse;

      await ext.onHandleRequest?.([req, res, jest.fn()]);

      expect(res.set).toHaveBeenCalledWith({
        'content-type': 'application/json',
        'cache-control': 'no-store',
        'set-cookie': ['a=1; Path=/', 'b=2; Path=/'],
      });
      expect(res.send).toHaveBeenCalledWith(
        Buffer.from(JSON.stringify({ ok: true }))
      );
    });

    it('does not serialize Express 4 dummy req.body = {} on bodiless DELETE or POST requests', async () => {
      let receivedBody: string | null = 'unset';
      (instance.handlers.DELETE as jest.Mock).mockImplementation(
        async (proxyReq: Request) => {
          receivedBody = proxyReq.body ? await proxyReq.text() : null;
          return new Response(null, { status: 204 });
        }
      );

      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const emptyStream = Object.assign(Readable.from([]), {
        method: 'DELETE',
        protocol: 'http',
        get: () => 'localhost',
        originalUrl: '/api/tenants/123',
        headers: {},
        body: {},
        _body: false,
      }) as unknown as ExpressRequest;
      const res = {
        headersSent: false,
        status: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        end: jest.fn(),
        send: jest.fn(),
      } as unknown as ExpressResponse;

      await ext.onHandleRequest?.([emptyStream, res, jest.fn()]);
      expect(receivedBody).toBeNull();
    });

    it('forwards pre-handler URL and stream errors to next(err) for Express 4 safety', async () => {
      const ext = expressExtension(mockApp)();
      ext.onConfigure?.(instance);

      const badReq = {
        method: 'GET',
        protocol: 'http',
        get: () => undefined,
        originalUrl: '',
        headers: {},
      } as unknown as ExpressRequest;
      const res = { headersSent: false } as unknown as ExpressResponse;
      const next = jest.fn();

      await ext.onHandleRequest?.([badReq, res, next]);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });
});
