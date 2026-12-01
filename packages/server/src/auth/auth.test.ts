import Auth, { parseCallback, parseCSRF, parseToken } from '../auth';
import { fetchCallback } from '../api/routes/auth/callback';
import { fetchCsrf } from '../api/routes/auth/csrf';
import { fetchProviders } from '../api/routes/auth/providers';
import { fetchSession } from '../api/routes/auth/session';
import { fetchSignOut } from '../api/routes/auth/signout';
import { fetchSignUp } from '../api/routes/signup';
import { Config } from '../utils/Config';
import { ctx } from '../api/utils/request-context';

jest.mock('../api/routes/auth/callback');
jest.mock('../api/routes/auth/csrf');
jest.mock('../api/routes/auth/providers');
jest.mock('../api/routes/auth/session');
jest.mock('../api/routes/auth/signin');
jest.mock('../api/routes/auth/signout');
jest.mock('../api/routes/signup');
jest.mock('../utils/Logger', () => ({
  __esModule: true,
  default: jest.fn(() => () => ({
    info: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    error: jest.fn(),
    silly: jest.fn(),
  })),
}));

const mockHeaders = new Headers();
mockHeaders.set(
  'set-cookie',
  '__Secure-nile.csrf-token=abc; __Secure-nile.callback-url=/cb; __Secure-nile.session-token=token123'
);

const mockConfig = {
  headers: new Headers(),
};

describe('Auth', () => {
  let auth: Auth;

  beforeEach(() => {
    auth = new Auth(new Config(mockConfig));
    jest.clearAllMocks();
  });

  describe('getSession', () => {
    it('returns parsed session json', async () => {
      const session = { user: 'bob' };
      (fetchSession as jest.Mock).mockResolvedValue(
        new Response(JSON.stringify(session))
      );
      await expect(auth.getSession()).resolves.toEqual(session);
    });

    it('returns undefined for empty session', async () => {
      (fetchSession as jest.Mock).mockResolvedValue(new Response('{}'));
      await expect(auth.getSession()).resolves.toBeUndefined();
    });

    it('returns undefined for JSON null session', async () => {
      (fetchSession as jest.Mock).mockResolvedValue(new Response('null'));
      await expect(auth.getSession()).resolves.toBeUndefined();
    });

    it('returns undefined on non-2xx JSON error responses', async () => {
      (fetchSession as jest.Mock).mockResolvedValue(
        new Response(JSON.stringify({ errorCode: 'unauthorized' }), {
          status: 401,
        })
      );
      await expect(auth.getSession()).resolves.toBeUndefined();
    });

    it('returns raw response on failure to parse', async () => {
      (fetchSession as jest.Mock).mockResolvedValue(new Response('broken'));
      const res = await auth.getSession();
      expect(res).toBeInstanceOf(Response);
    });
  });

  describe('getCsrf', () => {
    it('sets cookies and returns csrf JSON', async () => {
      (fetchCsrf as jest.Mock).mockResolvedValue(
        new Response('{"csrfToken":"abc"}', { headers: mockHeaders })
      );
      let updatedCookie: string | null = null;
      const result = await ctx.run({}, async () => {
        const res = await auth.getCsrf();
        updatedCookie = ctx.get().headers.get('cookie');
        return res;
      });
      expect(result).toEqual({ csrfToken: 'abc' });
      expect(updatedCookie).toContain('__Secure-nile.csrf-token=abc');
    });

    it('returns raw response if specified', async () => {
      const response = new Response('{}', { headers: mockHeaders });
      (fetchCsrf as jest.Mock).mockResolvedValue(response);
      const result = await auth.getCsrf(true);
      expect(result).toBe(response);
    });

    it('preserves existing session token when csrf response sets new cookies', async () => {
      const existingHeaders = new Headers({
        cookie: '__Secure-nile.session-token=caller-token',
      });
      const authed = new Auth(new Config({ headers: existingHeaders }));
      const csrfHeaders = new Headers({
        'set-cookie':
          '__Secure-nile.csrf-token=newcsrf%7Csig; Path=/, __Secure-nile.callback-url=/cb; Path=/',
      });
      (fetchCsrf as jest.Mock).mockResolvedValue(
        new Response('{"csrfToken":"newcsrf"}', { headers: csrfHeaders })
      );

      let updatedCookie: string | null = null;
      const result = await ctx.run({ headers: existingHeaders }, async () => {
        const res = await authed.getCsrf();
        updatedCookie = ctx.get().headers.get('cookie');
        return res;
      });
      expect(result).toEqual({ csrfToken: 'newcsrf' });
      expect(updatedCookie).toContain(
        '__Secure-nile.session-token=caller-token'
      );
      expect(updatedCookie).toContain('__Secure-nile.csrf-token=newcsrf%7Csig');
    });
  });

  describe('listProviders', () => {
    it('returns parsed provider list', async () => {
      const data = { credentials: { id: 'creds' } };
      (fetchProviders as jest.Mock).mockResolvedValue(
        new Response(JSON.stringify(data))
      );
      await expect(auth.listProviders()).resolves.toEqual(data);
    });
  });

  describe('signOut', () => {
    it('calls getCsrf and fetchSignOut, clears headers in active context', async () => {
      (fetchCsrf as jest.Mock).mockResolvedValue(
        new Response('{"csrfToken":"abc"}')
      );
      (fetchSignOut as jest.Mock).mockResolvedValue(
        new Response('{"url":"/bye"}')
      );

      let headersAfterSignOut: Headers | undefined;
      await ctx.run(
        { headers: new Headers({ cookie: 'nile.session-token=old' }) },
        async () => {
          await auth.signOut();
          headersAfterSignOut = ctx.get().headers;
        }
      );
      expect(headersAfterSignOut?.get('cookie')).toBeNull();
    });
  });

  describe('signUp', () => {
    it('signs up with email/password and sets token', async () => {
      (fetchProviders as jest.Mock).mockResolvedValue(
        new Response('{"credentials":{"callbackUrl":"/cb"}}')
      );
      (fetchCsrf as jest.Mock).mockResolvedValue(
        new Response('{"csrfToken":"abc"}')
      );
      (fetchSignUp as jest.Mock).mockResolvedValue(
        new Response('{"id":"user123"}', { headers: mockHeaders })
      );

      const result = await auth.signUp({ email: 'a@b.com', password: 'pass' });
      expect(result).toEqual({ id: 'user123' });
    });

    it('returns undefined if status > 299', async () => {
      (fetchProviders as jest.Mock).mockResolvedValue(
        new Response('{"credentials":{"callbackUrl":"/cb"}}')
      );
      (fetchCsrf as jest.Mock).mockResolvedValue(
        new Response('{"csrfToken":"abc"}')
      );
      (fetchSignUp as jest.Mock).mockResolvedValue(
        new Response('test error', { status: 400, headers: mockHeaders })
      );

      const result = await auth.signUp({ email: 'a@b.com', password: 'pass' });
      expect(result).toBeUndefined();
    });

    it('preserves caller session for tenantId signup and replaces it with the new user token', async () => {
      const callerHeaders = new Headers({
        cookie: 'nile.session-token=caller-token',
      });
      const authed = new Auth(new Config({ headers: callerHeaders }));
      const csrfHeaders = new Headers({
        'set-cookie': 'nile.csrf-token=tok%7Csig; Path=/',
      });
      const newUserHeaders = new Headers({
        'set-cookie': 'nile.session-token=new-user-token; Path=/',
      });

      (fetchProviders as jest.Mock).mockResolvedValue(
        new Response('{"credentials":{"callbackUrl":"/cb"}}')
      );
      (fetchCsrf as jest.Mock).mockResolvedValue(
        new Response('{"csrfToken":"tok"}', { headers: csrfHeaders })
      );
      let cookieDuringSignup: string | null = null;
      (fetchSignUp as jest.Mock).mockImplementation(async () => {
        cookieDuringSignup = ctx.get().headers.get('cookie');
        return new Response('{"id":"user2","tenants":["tenant-1"]}', {
          headers: newUserHeaders,
        });
      });

      let headersAfterSignup: Headers | undefined;
      const result = await ctx.run({ headers: callerHeaders }, async () => {
        const res = await authed.signUp({
          email: 'user2@b.com',
          password: 'pass',
          tenantId: 'tenant-1',
        });
        headersAfterSignup = ctx.get().headers;
        return res;
      });

      expect(result).toEqual({ id: 'user2', tenants: ['tenant-1'] });
      expect(cookieDuringSignup).toContain('nile.session-token=caller-token');
      expect(cookieDuringSignup).toContain('nile.csrf-token=tok%7Csig');
      expect(parseToken(headersAfterSignup)).toBe(
        'nile.session-token=new-user-token'
      );
      expect(headersAfterSignup?.get('cookie')).not.toContain('caller-token');
    });

    it('clears prior session before signup when tenantId is not provided', async () => {
      const callerHeaders = new Headers({
        cookie: 'nile.session-token=caller-token',
      });
      const authed = new Auth(new Config({ headers: callerHeaders }));
      const csrfHeaders = new Headers({
        'set-cookie': 'nile.csrf-token=tok%7Csig; Path=/',
      });

      (fetchProviders as jest.Mock).mockResolvedValue(
        new Response('{"credentials":{"callbackUrl":"/cb"}}')
      );
      (fetchCsrf as jest.Mock).mockResolvedValue(
        new Response('{"csrfToken":"tok"}', { headers: csrfHeaders })
      );
      let cookieDuringSignup: string | null = null;
      (fetchSignUp as jest.Mock).mockImplementation(async () => {
        cookieDuringSignup = ctx.get().headers.get('cookie');
        return new Response('{"id":"user1"}', { headers: mockHeaders });
      });

      await authed.signUp({ email: 'user1@b.com', password: 'pass' });

      expect(cookieDuringSignup).not.toContain('caller-token');
    });
  });

  describe('signIn', () => {
    it('performs credentials signIn and updates headers', async () => {
      (fetchProviders as jest.Mock).mockResolvedValue(
        new Response('{"credentials":{"callbackUrl":"/cb"}}')
      );
      (fetchCsrf as jest.Mock).mockResolvedValue(
        new Response('{"csrfToken":"abc"}')
      );
      (fetchCallback as jest.Mock).mockResolvedValue(
        new Response('{"user":"ok"}', { headers: mockHeaders })
      );

      let headersAfterSignIn: Headers | undefined;
      const result = await ctx.run({}, async () => {
        const res = await auth.signIn('credentials', {
          email: 'a@b.com',
          password: '1234',
        });
        headersAfterSignIn = ctx.get().headers;
        return res;
      });
      expect(result).toEqual({ user: 'ok' });
      expect(parseToken(headersAfterSignIn)).toBe(
        '__Secure-nile.session-token=token123'
      );
    });
  });

  describe('parsers', () => {
    it('parses CSRF from headers', () => {
      expect(parseCSRF(mockHeaders)).toEqual('__Secure-nile.csrf-token=abc');
    });

    it('parses callback from headers', () => {
      expect(parseCallback(mockHeaders)).toEqual(
        '__Secure-nile.callback-url=/cb'
      );
    });

    it('parses session token from headers', () => {
      expect(parseToken(mockHeaders)).toEqual(
        '__Secure-nile.session-token=token123'
      );
    });
  });
});
