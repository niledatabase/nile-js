/* eslint-disable @typescript-eslint/no-explicit-any */
import http from 'http';
import { AddressInfo } from 'net';
import zlib from 'zlib';

import { Config } from '../../utils/Config';
import { redactSensitiveData } from '../../utils/redact';

import { ctx } from './request-context';
import _request, { stripDecodedResponseHeaders } from './request';

const originalFetch = global.fetch;

describe('request', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    global.fetch = originalFetch;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('sets the correct GET headers', async () => {
    global.fetch = jest.fn((url, p) => {
      return Promise.resolve({
        ...p,
        status: 200,
      }) as unknown as Promise<Response>;
    });
    const request = new Request('http://localhost:3001/v2/databases/123');
    const config = new Config();
    const res = await _request('http://localhost:3000', { request }, config);
    const expectedHeaders: any = {
      host: 'localhost:3001',
      'nile-origin': 'http://localhost:3001',
      'nile-secure-cookies': 'false',
    };
    const headersObject = Object.entries(
      Object.fromEntries(res.headers.entries())
    );
    expect(headersObject.length).toBe(3);
    for (const [key, value] of headersObject) {
      const val = expectedHeaders[key];
      expect(value).toBe(val);
    }
  });
  it('sets the correct POST headers', async () => {
    global.fetch = jest.fn((url, p) => {
      return Promise.resolve({
        ...p,
        status: 200,
      }) as unknown as Promise<Response>;
    });
    const request = new Request('http://localhost:3001/v2/databases/123', {
      method: 'POST',
      body: 'userID=1234',
    });
    const config = new Config();
    const res = await _request(
      'http://localhost:3000',
      { request, method: 'POST' },
      config
    );
    const expectedHeaders: any = {
      host: 'localhost:3001',
      'nile-origin': 'http://localhost:3001',
      'content-type': 'application/x-www-form-urlencoded',
      'nile-secure-cookies': 'false',
    };
    const headersObject = Object.entries(
      Object.fromEntries(res.headers.entries())
    );
    expect(headersObject.length).toBe(4);
    for (const [key, value] of headersObject) {
      const val = expectedHeaders[key];
      expect(value).toBe(val);
    }
  });
  it('sets the correct PUT headers', async () => {
    global.fetch = jest.fn((url, p) => {
      return Promise.resolve({
        ...p,
        status: 200,
      }) as unknown as Promise<Response>;
    });
    const request = new Request('http://localhost:3001/v2/databases/123', {
      method: 'PUT',
      body: JSON.stringify({ userID: '1234' }),
    });
    const config = new Config();
    const res = await _request(
      'http://localhost:3000',
      { request, method: 'POST' },
      config
    );
    const expectedHeaders: any = {
      host: 'localhost:3001',
      'nile-origin': 'http://localhost:3001',
      'content-type': 'application/json',
      'nile-secure-cookies': 'false',
    };
    const headersObject = Object.entries(
      Object.fromEntries(res.headers.entries())
    );

    expect(headersObject.length).toBe(4);
    for (const [key, value] of headersObject) {
      const val = expectedHeaders[key];
      expect(value).toBe(val);
    }
  });

  it('sets secure cookies based on config', async () => {
    global.fetch = jest.fn((url, p) => {
      return Promise.resolve({
        ...p,
        status: 200,
      }) as unknown as Promise<Response>;
    });
    const request = new Request('http://localhost:3001/v2/databases/123');
    const config = new Config({ secureCookies: true });
    const res = await _request('http://localhost:3000', { request }, config);
    expect(res.headers.get('nile-secure-cookies')).toBe('true');
  });

  it('skips setting the host header when skipHostHeader is true', async () => {
    global.fetch = jest.fn((url, p) => {
      return Promise.resolve({
        ...p,
        status: 200,
      }) as unknown as Promise<Response>;
    });
    const request = new Request('http://localhost:3001/v2/databases/123');
    const config = new Config({ skipHostHeader: true });
    const res = await _request('http://localhost:3000', { request }, config);
    expect(res.headers.get('host')).toBeNull();
  });

  it('sets the host header when skipHostHeader is false (default)', async () => {
    global.fetch = jest.fn((url, p) => {
      return Promise.resolve({
        ...p,
        status: 200,
      }) as unknown as Promise<Response>;
    });
    const request = new Request('http://localhost:3001/v2/databases/123');
    const config = new Config(); // skipHostHeader is undefined/false by default
    const res = await _request('http://localhost:3000', { request }, config);
    expect(res.headers.get('host')).toBe('localhost:3001');
  });

  it('strips stale encoding/framing headers on real gzipped fetch responses while preserving Set-Cookie', async () => {
    const payload = JSON.stringify({ csrfToken: 'tok_123' });
    const gzipped = zlib.gzipSync(Buffer.from(payload));

    const server = http.createServer((_req, res) => {
      res.writeHead(200, {
        'content-type': 'application/json',
        'content-encoding': 'gzip',
        'content-length': String(gzipped.length),
        'cache-control': 'private, no-cache, no-store',
        'set-cookie': [
          '__Secure-nile.csrf-token=tok_123; Path=/; HttpOnly; Secure',
          '__Secure-nile.callback-url=https%3A%2F%2Fexample.com; Path=/; HttpOnly; Secure',
        ],
      });
      res.end(gzipped);
    });

    await new Promise<void>((resolve) =>
      server.listen(0, '127.0.0.1', resolve)
    );
    const { port } = server.address() as AddressInfo;

    try {
      const request = new Request('https://example.com/api/auth/csrf');
      const config = new Config({ skipHostHeader: true });
      const res = await _request(
        `http://127.0.0.1:${port}/auth/csrf`,
        { request },
        config
      );

      expect(res.status).toBe(200);
      expect(res.headers.get('content-encoding')).toBeNull();
      expect(res.headers.get('content-length')).toBeNull();
      expect(res.headers.get('transfer-encoding')).toBeNull();
      expect(res.headers.get('content-type')).toBe('application/json');
      expect(res.headers.get('cache-control')).toBe(
        'private, no-cache, no-store'
      );
      expect(res.headers.getSetCookie()).toEqual([
        '__Secure-nile.csrf-token=tok_123; Path=/; HttpOnly; Secure',
        '__Secure-nile.callback-url=https%3A%2F%2Fexample.com; Path=/; HttpOnly; Secure',
      ]);
      await expect(res.json()).resolves.toEqual({ csrfToken: 'tok_123' });
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('strips transfer-encoding without dropping content-length on uncompressed responses', async () => {
    const res = stripDecodedResponseHeaders(
      new Response('ok', {
        status: 200,
        headers: {
          'content-type': 'text/plain',
          'content-length': '2',
          'transfer-encoding': 'chunked',
        },
      })
    );

    expect(res.headers.get('transfer-encoding')).toBeNull();
    expect(res.headers.get('content-length')).toBe('2');
    await expect(res.text()).resolves.toBe('ok');
  });

  it('handles null-body statuses (204) and redirects (302) with content-encoding', () => {
    const noContent = stripDecodedResponseHeaders(
      new Response(null, {
        status: 204,
        headers: { 'content-encoding': 'gzip' },
      })
    );
    expect(noContent.status).toBe(204);
    expect(noContent.body).toBeNull();
    expect(noContent.headers.get('content-encoding')).toBeNull();

    const redirectHeaders = new Headers({
      location: 'https://accounts.google.com/o/oauth2/v2/auth',
      'content-encoding': 'gzip',
    });
    redirectHeaders.append('set-cookie', 'state=abc; Path=/; HttpOnly');
    const redirect = stripDecodedResponseHeaders(
      new Response(null, {
        status: 302,
        headers: redirectHeaders,
      })
    );
    expect(redirect.status).toBe(302);
    expect(redirect.headers.get('location')).toBe(
      'https://accounts.google.com/o/oauth2/v2/auth'
    );
    expect(redirect.headers.get('content-encoding')).toBeNull();
    expect(redirect.headers.getSetCookie()).toEqual([
      'state=abc; Path=/; HttpOnly',
    ]);
  });

  it('returns responses without encoding headers untouched', () => {
    const original = new Response(null, { status: 401 });
    expect(stripDecodedResponseHeaders(original)).toBe(original);
  });

  it('ignores spoofed client nile-origin header and derives origin safely', async () => {
    global.fetch = jest.fn((_url, p) => {
      return Promise.resolve({
        ...p,
        status: 200,
      }) as unknown as Promise<Response>;
    });
    const req = new Request('https://app.example.com/api/auth/signin', {
      headers: {
        'nile-origin': 'https://attacker.evil',
      },
    });
    const config = new Config();
    const res = await _request(
      'https://api.example.com/auth/signin',
      { request: req },
      config
    );
    expect(res.headers.get('nile-origin')).toBe('https://app.example.com');
  });

  it('parses multi-hop x-forwarded-proto safely and rejects invalid protocols', async () => {
    global.fetch = jest.fn((_url, p) => {
      return Promise.resolve({
        ...p,
        status: 200,
      }) as unknown as Promise<Response>;
    });
    const req = new Request('http://internal/api/auth/session');
    const config = new Config();

    await ctx.run(
      {
        headers: new Headers({
          host: 'app.example.com',
          'x-forwarded-proto': 'https, http',
        }),
      },
      async () => {
        const res = await _request(
          'https://api.example.com/auth/session',
          { request: req },
          config
        );
        expect(res.headers.get('nile-origin')).toBe('https://app.example.com');
      }
    );

    await ctx.run(
      {
        headers: new Headers({
          host: 'app.example.com',
          'x-forwarded-proto': 'javascript',
        }),
      },
      async () => {
        const res = await _request(
          'https://api.example.com/auth/session',
          { request: req },
          config
        );
        expect(res.headers.get('nile-origin')).toBe('http://app.example.com');
      }
    );
  });

  it('does not log raw upstream response bodies (e.g. MFA secrets)', async () => {
    const infoMock = jest.fn();
    global.fetch = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ method: 'authenticator', secret: 'TOP_SECRET_TOTP' }),
        {
          status: 200,
        }
      )
    );
    const config = new Config({
      debug: true,
      logger: () => ({
        info: infoMock,
        debug: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        silly: jest.fn(),
      }),
    });
    await _request(
      'https://api.example.com/auth/mfa',
      { request: new Request('http://localhost:3000/api/auth/mfa') },
      config
    );
    expect(JSON.stringify(infoMock.mock.calls)).not.toContain(
      'TOP_SECRET_TOTP'
    );
  });

  it('redacts sensitive fields and handles circular objects safely', () => {
    const obj: Record<string, unknown> = {
      cookie: 'nile.session-token=secret',
      authorization: 'Bearer xyz',
      nested: { password: 'pw', safe: 'ok' },
    };
    obj.self = obj;
    const redacted = redactSensitiveData(obj) as Record<string, unknown>;
    expect(redacted.cookie).toBe('[REDACTED]');
    expect(redacted.authorization).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).password).toBe(
      '[REDACTED]'
    );
    expect((redacted.nested as Record<string, unknown>).safe).toBe('ok');
    expect(redacted.self).toBe('[Circular]');
  });

  it('forwards JSON bodies on DELETE requests (e.g. DELETE /api/auth/mfa) while leaving empty DELETE body-less (#1060)', async () => {
    const fetchMock = jest.fn(async (_url, init) => {
      return new Response(JSON.stringify({ ok: true, body: init?.body }), {
        status: 200,
      });
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const config = new Config();
    const mfaReq = new Request('http://localhost:3001/api/auth/mfa', {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ remove: true, method: 'authenticator' }),
    });
    await _request(
      'http://localhost:3000/auth/mfa',
      { request: mfaReq, method: 'DELETE' },
      config
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, firstInit] = fetchMock.mock.calls[0];
    expect(firstInit.body).toBe(
      JSON.stringify({ remove: true, method: 'authenticator' })
    );
    expect(firstInit.headers.get('content-type')).toBe('application/json');

    const emptyDel = new Request('http://localhost:3001/api/me', {
      method: 'DELETE',
    });
    await _request(
      'http://localhost:3000/me',
      { request: emptyDel, method: 'DELETE' },
      config
    );
    const [, secondInit] = fetchMock.mock.calls[1];
    expect(secondInit.body).toBeUndefined();
  });

  it('honors server-side HEADER_ORIGIN in ctx, appends custom routePrefix, prefers x-forwarded-host, and preserves HTTPS', async () => {
    global.fetch = jest.fn((_url, p) => {
      return Promise.resolve({
        ...p,
        status: 200,
      }) as unknown as Promise<Response>;
    });

    // Server-set HEADER_ORIGIN in ALS context (e.g. Vercel preview override)
    await ctx.run(
      {
        headers: new Headers({
          'nile-origin': 'https://pr-42.myapp.vercel.app',
        }),
      },
      async () => {
        const res = await _request(
          'https://api.example.com/me',
          { request: new Request('http://localhost:3000/api/me') },
          new Config()
        );
        expect(res.headers.get('nile-origin')).toBe(
          'https://pr-42.myapp.vercel.app'
        );
      }
    );

    // Custom routePrefix + x-forwarded-host + direct HTTPS requestUrl without x-forwarded-proto
    await ctx.run(
      {
        headers: new Headers({
          host: 'internal:3000',
          'x-forwarded-host': 'public.example.com',
        }),
      },
      async () => {
        const res = await _request(
          'https://api.example.com/auth/callback/google',
          {
            request: new Request(
              'https://internal:3000/auth-api/auth/callback/google'
            ),
          },
          new Config({ routePrefix: '/auth-api' })
        );
        expect(res.headers.get('nile-origin')).toBe(
          'https://public.example.com/auth-api'
        );
      }
    );
  });
});
