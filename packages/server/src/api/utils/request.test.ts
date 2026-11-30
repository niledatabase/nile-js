/* eslint-disable @typescript-eslint/no-explicit-any */
import http from 'http';
import { AddressInfo } from 'net';
import zlib from 'zlib';

import { Config } from '../../utils/Config';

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
});
