import { Config } from '../../utils/Config';

import auth from './auth';
import request from './request';

jest.mock('./request');

function makeConfig() {
  return new Config({
    apiUrl: 'https://api.example.com',
    user: 'u',
    password: 'p',
    databaseName: 'db',
  });
}

describe('api/utils/auth', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns undefined on non-2xx JSON error responses (prevents auth bypass)', async () => {
    for (const status of [401, 403, 500]) {
      (request as jest.Mock).mockResolvedValueOnce(
        new Response(
          JSON.stringify({ errorCode: 'unauthorized', message: 'denied' }),
          { status, headers: { 'content-type': 'application/json' } }
        )
      );
      const req = new Request('http://localhost:3000/api/me', {
        headers: { cookie: 'nile.session-token=bad' },
      });
      await expect(auth(req, makeConfig())).resolves.toBeUndefined();
    }
  });

  it('returns undefined for JSON null, empty object, or object without user/id', async () => {
    for (const body of ['null', '{}', '{"foo":"bar"}']) {
      (request as jest.Mock).mockResolvedValueOnce(
        new Response(body, {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      );
      const req = new Request('http://localhost:3000/api/me');
      await expect(auth(req, makeConfig())).resolves.toBeUndefined();
    }
  });

  it('returns active session on 200 with valid session payload', async () => {
    const validSession = {
      id: 'user-1',
      email: 'a@b.com',
      expires: '2099-01-01',
    };
    (request as jest.Mock).mockResolvedValueOnce(
      new Response(JSON.stringify(validSession), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    );
    const req = new Request('http://localhost:3000/api/me?extra=1', {
      method: 'POST',
      headers: {
        'content-length': '42',
        cookie: 'nile.session-token=good',
      },
    });
    const session = await auth(req, makeConfig());
    expect(session).toEqual(validSession);

    const [, init] = (request as jest.Mock).mock.calls[0];
    expect(init.request.method).toBe('GET');
    expect(init.request.url).toBe('http://localhost:3000/api/auth/session');
    expect(init.request.headers.get('content-length')).toBeNull();
    expect(init.request.headers.get('cookie')).toBe('nile.session-token=good');
  });

  it('does not mutate incoming Request headers (supports immutable headers)', async () => {
    (request as jest.Mock).mockResolvedValueOnce(
      new Response(JSON.stringify({ user: { id: 'u1' } }), { status: 200 })
    );
    const immutableHeaders = new Headers({
      'content-length': '10',
      cookie: 'nile.session-token=abc',
    });
    immutableHeaders.delete = () => {
      throw new TypeError('Headers are immutable');
    };
    const fakeReq = {
      url: 'http://localhost:3000/api/tenants',
      headers: immutableHeaders,
    } as unknown as Request;

    await expect(auth(fakeReq, makeConfig())).resolves.toEqual({
      user: { id: 'u1' },
    });
  });

  it('awaits cloned.text() on invalid JSON without throwing', async () => {
    const errorMock = jest.fn();
    const config = new Config({
      apiUrl: 'https://api.example.com',
      user: 'u',
      password: 'p',
      databaseName: 'db',
      logger: () => ({
        info: jest.fn(),
        warn: jest.fn(),
        debug: jest.fn(),
        error: errorMock,
        silly: jest.fn(),
      }),
    });
    (request as jest.Mock).mockResolvedValueOnce(
      new Response('not-json', { status: 200 })
    );

    const result = await auth(
      new Request('http://localhost:3000/api/me'),
      config
    );
    expect(result).toBeUndefined();
    expect(errorMock).toHaveBeenCalledWith('not-json');
  });
});
