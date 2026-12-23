import { Config } from '../../../utils/Config';
import DELETER from '../../handlers/DELETE';
import GETTER from '../../handlers/GET';
import POSTER from '../../handlers/POST';
import PUTTER from '../../handlers/PUT';
import callbackRoute, { fetchCallback } from '../../routes/auth/callback';
import { parseTenantId, parseToken } from '../../../auth';
import { getTenantFromHttp } from '../../../utils/fetch';
import { fetchTenants } from '../../routes/tenants';
import type { Paths } from '../../types';
import type { ExtensionResult } from '../../../types';

import {
  ApiRoutePaths,
  appRoutes,
  isUUID,
  makeRestUrl,
  matchRoutePattern,
  ProxyPaths,
  urlMatches,
} from './index';

jest.mock('../auth', () => () => ({
  id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
}));

const TENANT_ID = '11111111-1111-4111-8111-111111111111';
const USER_ID = '22222222-2222-4222-8222-222222222222';

function makeConfig() {
  return new Config({
    apiUrl: 'https://api.example.com/v2/databases/testdb',
    user: 'u',
    password: 'p',
    databaseName: 'db',
  });
}

describe('routing, URLs, and Config.paths (#1048)', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('enforces segment boundaries in urlMatches (no prefix collisions)', () => {
    expect(urlMatches('http://localhost/api/me', '/api/me')).toBe(true);
    expect(urlMatches('http://localhost/api/me/', '/api/me')).toBe(true);
    expect(urlMatches('http://localhost/api/metrics', '/api/me')).toBe(false);
    expect(
      urlMatches('http://localhost/api/tenants-billing', '/api/tenants')
    ).toBe(false);
    expect(urlMatches('http://localhost/api/_login', '/api/_log')).toBe(false);
  });

  it('matches route patterns with trailing slashes and params', () => {
    expect(
      matchRoutePattern(
        `http://localhost/api/tenants/${TENANT_ID}/users/${USER_ID}/`,
        '/api/tenants/{tenantId}/users/{userId}'
      )
    ).toBe(true);
    expect(
      matchRoutePattern(
        `http://localhost/api/tenants/${TENANT_ID}/users/${USER_ID}/link`,
        '/api/tenants/{tenantId}/users/{userId}/link'
      )
    ).toBe(true);
  });

  it('validates UUID v1-v8 case-insensitively and rejects literal pipe character', () => {
    expect(isUUID('11111111-1111-4111-8111-111111111111')).toBe(true);
    expect(isUUID('11111111-1111-6111-8111-111111111111')).toBe(true);
    expect(isUUID('11111111-1111-7111-9111-111111111111')).toBe(true);
    expect(isUUID('11111111-1111-8111-a111-111111111111')).toBe(true);
    expect(isUUID('ABCDEF12-3456-4789-ABCD-EF0123456789')).toBe(true);
    expect(isUUID('11111111-1111-|111-8111-111111111111')).toBe(false);
  });

  it('does not duplicate query strings on OAuth GET callback, signin, or POST /api/users', async () => {
    const calledUrls: string[] = [];
    global.fetch = jest.fn(async (url: RequestInfo | URL) => {
      calledUrls.push(String(url));
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });

    const config = makeConfig();
    const routes = appRoutes();
    const GET = GETTER(routes, config);
    const POST = POSTER(routes, config);

    await GET(
      new Request(
        'http://localhost:3000/api/auth/callback/google?code=abc&state=xyz'
      )
    );
    await POST(
      new Request(
        'http://localhost:3000/api/auth/signin/google?callbackUrl=%2Fhome',
        { method: 'POST', body: '{}' }
      )
    );
    await POST(
      new Request(
        `http://localhost:3000/api/users?tenantId=${TENANT_ID}&newTenantName=acme`,
        { method: 'POST', body: JSON.stringify({ email: 'a@b.com' }) }
      )
    );

    expect(calledUrls[0]).toBe(
      'https://api.example.com/v2/databases/testdb/auth/callback/google?code=abc&state=xyz'
    );
    expect(calledUrls[1]).toBe(
      'https://api.example.com/v2/databases/testdb/auth/signin/google?callbackUrl=%2Fhome'
    );
    expect(calledUrls[2]).toBe(
      `https://api.example.com/v2/databases/testdb/users?tenantId=${TENANT_ID}&newTenantName=acme`
    );
  });

  it('routes DELETE /api/tenants/{tid}/users/{uid} to tenant user unlink (never deletes tenant)', async () => {
    const calledUrls: string[] = [];
    global.fetch = jest.fn(async (url: RequestInfo | URL) => {
      calledUrls.push(String(url));
      return new Response(null, { status: 204 });
    });

    const config = makeConfig();
    const DELETE = DELETER(appRoutes(), config);

    const res = (await DELETE(
      new Request(
        `http://localhost:3000/api/tenants/${TENANT_ID}/users/${USER_ID}`,
        { method: 'DELETE' }
      )
    )) as Response;

    expect(res.status).toBe(204);
    expect(calledUrls).toEqual([
      `https://api.example.com/v2/databases/testdb/tenants/${TENANT_ID}/users/${USER_ID}/link`,
    ]);
  });

  it('wires PUT /api/users/{userId} and PUT /api/tenants/{tid}/users/{uid}', async () => {
    const calledUrls: string[] = [];
    global.fetch = jest.fn(async (url: RequestInfo | URL) => {
      calledUrls.push(String(url));
      return new Response(JSON.stringify({ id: USER_ID }), { status: 200 });
    });

    const config = makeConfig();
    const PUT = PUTTER(appRoutes(), config);

    const res1 = (await PUT(
      new Request(`http://localhost:3000/api/users/${USER_ID}`, {
        method: 'PUT',
        body: JSON.stringify({ name: 'Ada' }),
      })
    )) as Response;
    const res2 = (await PUT(
      new Request(
        `http://localhost:3000/api/tenants/${TENANT_ID}/users/${USER_ID}`,
        { method: 'PUT', body: '{}' }
      )
    )) as Response;

    expect(res1.status).toBe(200);
    expect(res2.status).toBe(200);
    expect(calledUrls).toEqual([
      `https://api.example.com/v2/databases/testdb/users/${USER_ID}`,
      `https://api.example.com/v2/databases/testdb/tenants/${TENANT_ID}/users/${USER_ID}/link`,
    ]);
  });

  it('handles GET /api/tenants/{uuid} with query strings and trailing slashes', async () => {
    const calledUrls: string[] = [];
    global.fetch = jest.fn(async (url: RequestInfo | URL) => {
      calledUrls.push(String(url));
      return new Response(JSON.stringify({ id: TENANT_ID }), { status: 200 });
    });

    const config = makeConfig();
    const GET = GETTER(appRoutes(), config);

    await GET(
      new Request(`http://localhost:3000/api/tenants/${TENANT_ID}?foo=1`)
    );
    await GET(new Request(`http://localhost:3000/api/tenants/${TENANT_ID}/`));

    expect(calledUrls).toEqual([
      `https://api.example.com/v2/databases/testdb/tenants/${TENANT_ID}?foo=1`,
      `https://api.example.com/v2/databases/testdb/tenants/${TENANT_ID}`,
    ]);
  });

  it('returns 502 (never 200 OK) when callback fetch fails, and dispatches correct HTTP method in fetchCallback & fetchTenants', async () => {
    const config = makeConfig();
    global.fetch = jest.fn().mockRejectedValue(new Error('network down'));

    const errRes = await callbackRoute(
      new Request('http://localhost:3000/api/auth/callback/google?code=1'),
      config
    );
    expect(errRes.status).toBeGreaterThanOrEqual(500);

    const getSpy = jest
      .spyOn(config.handlers, 'GET')
      .mockResolvedValue(new Response('ok'));
    const postSpy = jest
      .spyOn(config.handlers, 'POST')
      .mockResolvedValue(new Response('ok'));

    await fetchCallback(
      config,
      'google',
      undefined,
      new Request('http://localhost:3000/api/auth/callback/google?code=1'),
      'GET'
    );
    expect(getSpy).toHaveBeenCalledTimes(1);
    expect(postSpy).not.toHaveBeenCalled();

    await fetchTenants(config, 'GET');
    expect(getSpy).toHaveBeenCalledTimes(2);
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('registers all active routes in Config.paths', () => {
    const config = makeConfig();
    expect(config.paths.get).toEqual(
      expect.arrayContaining([
        '/api/auth/callback/{provider}',
        '/api/auth/verify-email',
        '/api/tenants/{tenantId}/invites',
        '/api/tenants/{tenantId}/invite',
        '/api/users',
      ])
    );
    expect(config.paths.post).toEqual(
      expect.arrayContaining([
        '/api/auth/mfa',
        '/api/auth/verify-email',
        '/api/tenants/{tenantId}/invite',
        '/api/_log',
      ])
    );
    expect(config.paths.put).toEqual(
      expect.arrayContaining([
        '/api/me',
        '/api/tenants/{tenantId}/invite',
        '/api/auth/mfa',
        '/api/tenants/{tenantId}/users/{userId}/link',
        '/api/users/{userId}',
      ])
    );
    expect(config.paths.put).not.toContain('/api/tenants/{tenantId}/users');
    expect(config.paths.delete).toEqual(
      expect.arrayContaining([
        '/api/me',
        '/api/tenants/{tenantId}/invite/{inviteId}',
        '/api/auth/mfa',
        '/api/tenants/{tenantId}/users/{userId}/link',
      ])
    );
  });

  it('rejects POST /api/users/{userId} with 404 and GET /api/tenants/not-a-uuid with 400', async () => {
    global.fetch = jest.fn(async () => new Response('ok', { status: 200 }));

    const config = makeConfig();
    const routes = appRoutes();
    const POST = POSTER(routes, config);
    const GET = GETTER(routes, config);

    const postUserItemRes = (await POST(
      new Request(`http://localhost:3000/api/users/${USER_ID}`, {
        method: 'POST',
        body: JSON.stringify({ email: 'a@b.com' }),
      })
    )) as Response;
    expect(postUserItemRes.status).toBe(404);

    const invalidTenantRes = (await GET(
      new Request('http://localhost:3000/api/tenants/not-a-uuid')
    )) as Response;
    expect(invalidTenantRes.status).toBe(400);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('enforces the 4 KiB /api/_log cap while streaming chunked bodies without Content-Length', async () => {
    const config = new Config({
      apiUrl: 'https://api.example.com/v2/databases/testdb',
      user: 'u',
      password: 'p',
      databaseName: 'db',
      debug: true,
    });
    const POST = POSTER(appRoutes(), config);

    let chunksEmitted = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        chunksEmitted += 1;
        controller.enqueue(new Uint8Array(2048).fill(65));
        if (chunksEmitted >= 20) {
          controller.close();
        }
      },
    });

    const req = new Request('http://localhost:3000/api/_log', {
      method: 'POST',
      body: stream,
      duplex: 'half',
    } as RequestInit);

    const res = (await POST(req)) as Response;
    expect(res.status).toBe(200);
    // Stream aborted early once >4096 bytes were read, well before 20 chunks
    expect(chunksEmitted).toBeLessThan(10);
  });

  it('parses exact cookie names without prefix collision or whitespace assumptions, handles 204 callback, and preserves PUT invite body (#1066)', async () => {
    const h = new Headers();
    h.append('set-cookie', 'foo_nile.session-token=fake; Path=/');
    h.append('set-cookie', 'nile.session-token=real=tok==; Path=/; HttpOnly');
    expect(parseToken(h)).toBe('nile.session-token=real=tok==');

    const commaJoined = new Headers({
      'set-cookie':
        'nile.csrf-token=abc; Path=/, nile.session-token=xyz; Path=/; HttpOnly',
    });
    expect(parseToken(commaJoined)).toBe('nile.session-token=xyz');

    const noSpaceCookies = new Headers({
      cookie: `a=1;foo_nile.tenant-id=wrong;nile.tenant-id=${TENANT_ID}`,
    });
    expect(parseTenantId(noSpaceCookies)).toBe(TENANT_ID);
    expect(getTenantFromHttp(noSpaceCookies)).toBe(TENANT_ID);

    // 204 No Content from upstream callback must not crash new Response(body, { status: 204 })
    global.fetch = jest.fn(async () => new Response(null, { status: 204 }));
    const config = makeConfig();
    const res204 = await callbackRoute(
      new Request('http://localhost:3000/api/auth/callback/google?code=1'),
      config
    );
    expect(res204.status).toBe(204);

    // PUT /api/tenants/{id}/invite?extra=1 preserves actual PUT body instead of overwriting with searchParams
    let sentBody: unknown;
    global.fetch = jest.fn(async (_url, init) => {
      sentBody = init?.body;
      return new Response(null, { status: 204 });
    });
    const PUT = PUTTER(appRoutes(), config);
    const putInviteRes = (await PUT(
      new Request(
        `http://localhost:3000/api/tenants/${TENANT_ID}/invite?extra=1`,
        {
          method: 'PUT',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ identifier: 'a@b.com', token: 'inv-tok' }),
        }
      )
    )) as Response;
    expect(putInviteRes.status).toBe(204);
    expect(sentBody).toBe(
      JSON.stringify({ identifier: 'a@b.com', token: 'inv-tok' })
    );
  });

  it('normalizes slashes and reads NILEDB_API_URL at call time in makeRestUrl and exports non-never route/extension types (#1068)', async () => {
    const prevApiUrl = process.env.NILEDB_API_URL;
    try {
      process.env.NILEDB_API_URL = 'https://runtime.nile.dev/v2/databases/db/';
      expect(makeRestUrl('', '/me')).toBe(
        'https://runtime.nile.dev/v2/databases/db/me'
      );
      expect(makeRestUrl('https://explicit.nile.dev///', '///tenants')).toBe(
        'https://explicit.nile.dev/tenants'
      );
      expect(makeRestUrl('https://explicit.nile.dev/', 'users')).toBe(
        'https://explicit.nile.dev/users'
      );
    } finally {
      if (prevApiUrl === undefined) {
        delete process.env.NILEDB_API_URL;
      } else {
        process.env.NILEDB_API_URL = prevApiUrl;
      }
    }

    // Compile-time checks: ApiRoutePaths, ProxyPaths, Paths must not collapse to never,
    // and ExtensionResult allows returning Response from onResponse and Promises from withTenantId/withUserId.
    const apiPath: ApiRoutePaths = 'https://api.example.com/me';
    const proxyPath: ProxyPaths = 'https://api.example.com/auth/signin';
    const anyPath: Paths = apiPath;
    const ext: ExtensionResult<Response> = {
      id: 'type-check',
      onResponse: async (res) => res,
      withTenantId: async () => TENANT_ID,
      withUserId: async () => USER_ID,
    };
    expect(anyPath).toBe(apiPath);
    expect(proxyPath).toContain('/auth/signin');
    expect(await ext.withTenantId?.()).toBe(TENANT_ID);
    expect(await ext.withUserId?.()).toBe(USER_ID);
  });
});
