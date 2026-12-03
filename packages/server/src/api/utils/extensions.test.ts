import { Extension, ExtensionState } from '../../types';
import { TENANT_COOKIE } from '../../utils/constants';
import { Server } from '../../Server';
import { Config } from '../../utils/Config';

import { bindRunExtensions, buildExtensionConfig } from './extensions';
import { ctx } from './request-context';

const createMockServer = (): Server => {
  let context: Record<string, unknown> = {};
  return {
    getContext: jest.fn(() => context),
    setContext: jest.fn((ctx) => {
      context = { ...context, ...ctx };
    }),
  } as unknown as Server;
};

describe('bindHandleOnRequest', () => {
  let mockServer: ReturnType<typeof createMockServer>;
  let config: Config;
  let params: { headers: Headers };
  const mockDebug = jest.fn();
  beforeEach(() => {
    mockServer = createMockServer();

    config = new Config({
      logger: () => ({
        debug: mockDebug,
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        silly: jest.fn(),
      }),
      extensions: [],
    });

    params = {
      headers: new Headers(),
    };
  });

  it('does nothing when there are no extensions', async () => {
    const handler = bindRunExtensions(mockServer);
    await handler(ExtensionState.onRequest, config, params, {
      request: new Request('http://test'),
    });
    expect(config.logger().debug).not.toHaveBeenCalled();
  });

  it('ignores non-function extensions', async () => {
    config.extensions = ['not a function' as unknown as Extension];
    const handler = bindRunExtensions(mockServer);
    await handler(ExtensionState.onRequest, config, params, {
      request: new Request('http://test'),
    });
    expect(config.logger().debug).not.toHaveBeenCalled();
  });

  it('runs valid extensions with onRequest', async () => {
    await ctx.run({}, async () => {
      const ext = {
        id: 'mock-extension',
        onRequest: jest.fn(async (_request, ctx) => {
          ctx.set({
            headers: new Headers({
              cookie: 'foo=bar',
              [TENANT_COOKIE]: 'abc123',
            }),
            tenantId: 'abc123',
          });
        }),
      };

      config.extensions = [jest.fn(() => ext) as unknown as Extension];

      const handler = bindRunExtensions(mockServer);

      const params = {
        headers: new Headers(),
      };

      await handler(ExtensionState.onRequest, config, [params], {
        request: new Request('http://test'),
      });

      expect(ext.onRequest).toHaveBeenCalled();

      const [calledRequest, calledCtx] = ext.onRequest.mock.calls[0];

      expect(calledRequest).toBeInstanceOf(Request);
      expect(typeof calledCtx.get).toBe('function');

      const updatedContext = calledCtx.get();
      expect(updatedContext.headers.get('cookie')).toEqual('foo=bar');
      expect(updatedContext.tenantId).toBe('abc123');
      expect(params.headers.get('cookie')).toBe('foo=bar');
      expect(params.headers.get(TENANT_COOKIE)).toBe('abc123');

      expect(mockDebug).toHaveBeenCalledWith('mock-extension ran onRequest');
    });
  });

  it('preserves previous cookies if preserveHeaders is true', async () => {
    const previousContext = {
      preserveHeaders: true,
      headers: new Headers({ cookie: 'session=123' }),
      userId: null,
      tenantId: null,
    };

    const updatedContext = {
      headers: new Headers({ cookie: 'auth=456' }),
    };

    await ctx.run({ ...previousContext }, async () => {
      const ext = {
        id: 'mock-extension',
        onRequest: jest.fn(async (_request, ctx) => {
          ctx.set(updatedContext);
        }),
      };

      config.extensions = [jest.fn(() => ext) as unknown as Extension];

      const handler = bindRunExtensions(mockServer);
      const params = { headers: new Headers() };

      await handler(ExtensionState.onRequest, config, [params], {
        request: new Request('http://test'),
      });

      // ✅ merged result of previousContext + updatedContext
      expect(params.headers.get('cookie')).toBe('session=123; auth=456');
    });
  });

  it('avoids literal "null" tenant header, preserves "=" in cookies, logs errors, guards null config, and chains onResponse (#1060)', async () => {
    const warnMock = jest.fn();
    config = new Config({
      logger: () => ({
        debug: mockDebug,
        info: jest.fn(),
        warn: warnMock,
        error: jest.fn(),
        silly: jest.fn(),
      }),
      extensions: [],
    });

    await ctx.run({}, async () => {
      const factory1 = jest.fn(() => ({
        id: 'ext-1',
        onRequest: async (_req: Request, c: typeof ctx) => {
          c.set({
            tenantId: 'tenant-xyz',
            headers: new Headers({
              cookie: 'jwt=abc==def',
              'x-custom': 'preserved',
            }),
          });
        },
        onResponse: async (p: { response: Response }) => {
          const nextHeaders = new Headers(p.response.headers);
          nextHeaders.set('x-ext-1', 'ran');
          return new Response(await p.response.clone().text(), {
            status: p.response.status,
            headers: nextHeaders,
          });
        },
      }));

      const factory2 = jest.fn(() => ({
        id: 'ext-2',
        onRequest: async () => {
          throw new Error('boom-ext');
        },
        onResponse: async (p: { response: Response }) => {
          const nextHeaders = new Headers(p.response.headers);
          nextHeaders.set('x-ext-2', 'chained');
          return new Response(await p.response.clone().text(), {
            status: p.response.status,
            headers: nextHeaders,
          });
        },
      }));

      config.extensions = [
        factory1 as unknown as Extension,
        factory2 as unknown as Extension,
      ];
      const handler = bindRunExtensions(mockServer);

      const reqParams = {
        headers: new Headers({ cookie: 'orig=1' }),
      };

      // Passing null as second param must not crash getRequestConfig
      await handler(ExtensionState.onRequest, config, [reqParams, null], {
        request: new Request('http://test'),
      });

      expect(reqParams.headers.get(TENANT_COOKIE)).toBe('tenant-xyz');
      expect(reqParams.headers.get('x-custom')).toBe('preserved');
      expect(reqParams.headers.get('cookie')).toContain('jwt=abc==def');
      expect(reqParams.headers.get('cookie')).toContain('orig=1');
      expect(warnMock).toHaveBeenCalledWith(
        'ext-2 onRequest failed',
        expect.objectContaining({ message: 'boom-ext' })
      );

      const chained = (await handler(ExtensionState.onResponse, config, {
        response: new Response('ok', { status: 200 }),
      })) as Response;
      expect(chained.headers.get('x-ext-1')).toBe('ran');
      expect(chained.headers.get('x-ext-2')).toBe('chained');
      // Each extension factory instantiated once per Server instance
      expect(factory1).toHaveBeenCalledTimes(1);
      expect(factory2).toHaveBeenCalledTimes(1);
    });
  });

  it('only forwards headers added by onRequest without clobbering trusted request headers or returnedInit', async () => {
    await ctx.run(
      {
        headers: new Headers({
          host: 'evil-client-host',
          'content-length': '9999',
          'nile.origin': 'https://spoofed.example',
          cookie: 'preexisting=1',
        }),
      },
      async () => {
        const ext = {
          id: 'onreq-precedence',
          onRequest: async (_req: Request, c: typeof ctx) => {
            c.set({
              headers: new Headers({
                'x-from-ctx': 'ctx-val',
                'x-override': 'from-ctx',
              }),
            });
            return {
              headers: {
                'x-override': 'from-returned-init',
              },
            };
          },
        };
        config.extensions = [jest.fn(() => ext) as unknown as Extension];
        const handler = bindRunExtensions(mockServer);

        const reqParams = {
          headers: new Headers({
            'nile.origin': 'https://trusted.example',
            cookie: 'incoming=2',
          }),
        };

        await handler(ExtensionState.onRequest, config, [reqParams], {
          request: new Request('https://trusted.example/api/me'),
        });

        // Trusted request header and hop-by-hop headers must not be polluted by pre-existing ctx headers
        expect(reqParams.headers.get('nile.origin')).toBe(
          'https://trusted.example'
        );
        expect(reqParams.headers.get('host')).toBeNull();
        expect(reqParams.headers.get('content-length')).toBeNull();
        // Newly added ctx header is forwarded, and returnedInit wins on precedence
        expect(reqParams.headers.get('x-from-ctx')).toBe('ctx-val');
        expect(reqParams.headers.get('x-override')).toBe('from-returned-init');
      }
    );
  });
});

describe('buildExtensionConfig', () => {
  it('returns an object with handleOnRequest bound to the instance', () => {
    const mockServer = createMockServer();
    const config = buildExtensionConfig(mockServer);
    expect(typeof config.runExtensions).toBe('function');
  });
});
