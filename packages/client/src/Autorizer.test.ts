/* eslint-disable @typescript-eslint/no-explicit-any */
import { URLSearchParams } from 'url';

import Authorizer, { parseBasePath, parseUrl } from './Authorizer';
import { broadcast } from './broadcast';
import { PartialAuthorizer } from './types';

jest.mock('./broadcast', () => ({
  broadcast: { post: jest.fn() },
  now: jest.fn(),
}));
jest.mock('./logger', () => ({
  logger: () => ({ error: jest.fn() }),
}));
const mockResponse = (data: any, ok = true) => {
  const res = {
    ok,
    json: async () => data,
  };
  return {
    ...res,
    clone: () => mockResponse(data, ok),
  };
};

describe('Authorizer', () => {
  let authorizer: Authorizer;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = jest.fn();
    global.fetch = fetchMock;

    localStorage.clear();
    jest.clearAllMocks();
    delete (window as any).location;
    (window as any).location = {
      origin: 'http://localhost:3000',
      href: '',
      assign: jest.fn(),
      replace: jest.fn(),
    };

    authorizer = new Authorizer({ baseUrl: 'https://example.com' });
  });

  describe('signIn', () => {
    it('should sign in with credentials and not store session', async () => {
      const credResponse = {
        token: 'abc',
        user: { id: '1' },
        credentials: { type: 'credentials' },
      };
      const redirectUrl = 'http://someurl.com';
      fetchMock
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse(credResponse))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ csrfToken: 'csrf-1' }))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ url: redirectUrl }))
        );

      await authorizer.signIn('credentials', {
        email: 'a',
        password: 'b',
      });
      expect(broadcast.post).not.toHaveBeenCalled();
    });
    it('should sign in with credentials and store session if not redirecting', async () => {
      const credResponse = {
        credentials: { type: 'credentials' },
      };
      const fakeSession = {
        user: { id: '1' },
      };
      const redirectUrl = 'http://someurl.com';
      fetchMock
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse(credResponse))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ csrfToken: 'csrf-1' }))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ url: redirectUrl }))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse(fakeSession))
        );

      const res = await authorizer.signIn('credentials', {
        email: 'a',
        password: 'b',
        redirect: false,
      });
      expect(broadcast.post).toHaveBeenCalledWith({
        data: { trigger: 'getSession' },
        event: 'session',
      });
      expect(res).toEqual({
        error: null,
        ok: true,
        status: undefined,
        url: undefined,
      });
      expect(authorizer.state.lastSync).toBeTruthy();
    });

    it('should sign in with google and sends you to the google link', async () => {
      const credResponse = {
        google: { type: 'google' },
      };
      const redirectUrl = 'http://someurl.com/';
      fetchMock
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse(credResponse))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ csrfToken: 'csrf-1' }))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ url: redirectUrl }))
        );

      await authorizer.signIn('google');
      expect(window.location.href).toEqual(redirectUrl);
      expect(broadcast.post).not.toHaveBeenCalled();
    });

    it('should block javascript: and external open redirects on credentials signIn', async () => {
      const credResponse = {
        credentials: { type: 'credentials' },
      };
      fetchMock
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse(credResponse))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ csrfToken: 'csrf-1' }))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ url: 'javascript:alert(1)' }))
        );

      await authorizer.signIn('credentials', {
        email: 'a',
        password: 'b',
        callbackUrl: 'https://evil.example/steal',
      });
      expect(window.location.href).toBe('/');
    });

    it('should block javascript: redirect even for OAuth signIn', async () => {
      const credResponse = {
        google: { type: 'google' },
      };
      fetchMock
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse(credResponse))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ csrfToken: 'csrf-1' }))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ url: 'javascript:alert(1)' }))
        );

      await authorizer.signIn('google');
      expect(window.location.href).toBe('/');
    });

    it('should fail fast when CSRF token fetch fails instead of sending csrfToken=undefined (#1062)', async () => {
      fetchMock
        .mockImplementationOnce(() =>
          Promise.resolve(
            mockResponse({ credentials: { type: 'credentials' } })
          )
        )
        .mockImplementationOnce(() => Promise.resolve(mockResponse({})));

      const res = await authorizer.signIn('credentials', {
        email: 'a',
        password: 'b',
        redirect: false,
      });
      expect(res?.error).toBe('Failed to obtain CSRF token');
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('should throw on failed sign-in', async () => {
      fetchMock.mockResolvedValueOnce({ ok: false, status: 401 });
      await expect(authorizer.signIn('credentials', {})).rejects.toThrow();
    });
  });

  describe('signOut', () => {
    it('should clear session and broadcast sign-out', async () => {
      localStorage.setItem('nile:session', JSON.stringify({ token: 'abc' }));
      const fakeResponse = {};
      fetchMock
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ csrfToken: 'csrf-1' }))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse(fakeResponse))
        );

      await authorizer.signOut();

      expect(broadcast.post).toHaveBeenCalledWith({
        event: 'session',
        data: { trigger: 'signout' },
      });
    });

    it('should block external and javascript: callbackUrl on signOut', async () => {
      fetchMock
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ csrfToken: 'csrf-1' }))
        )
        .mockImplementationOnce(() =>
          Promise.resolve(mockResponse({ url: '//evil.example/phish' }))
        );

      await authorizer.signOut({ callbackUrl: 'javascript:alert(1)' });

      expect(window.location.href).toBe('/');
    });
  });

  describe('signUp', () => {
    let authorizer: Authorizer;

    beforeEach(() => {
      authorizer = new Authorizer({ baseUrl: 'http://localhost' });
      jest.clearAllMocks();
      localStorage.clear();
      (global as any).URLSearchParams = URLSearchParams;
      (window as any).location.origin = 'http://localhost';
      window.location.href = 'http://localhost/';
      window.location.reload = jest.fn();
      jest.spyOn(authorizer, 'initialize').mockResolvedValue(undefined as any);
      jest.spyOn(authorizer, 'getSession').mockResolvedValue(undefined as any);
    });

    const mockFetchResponse = (data: any) =>
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => data,
        clone: () => ({
          json: async () => data,
        }),
      } as Response);

    it('should sign up with basic email and password and redirect', async () => {
      mockFetchResponse({ token: 'abc' });

      await authorizer.signUp({ email: 'test@example.com', password: 'pass' });

      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/signup'),
        expect.objectContaining({
          method: 'post',
          body: JSON.stringify({ email: 'test@example.com', password: 'pass' }),
        })
      );

      expect(authorizer.initialize).toHaveBeenCalled();
      expect(authorizer.getSession).toHaveBeenCalled();
      expect(window.location.href).toBe('http://localhost/');
      expect(window.location.reload).not.toHaveBeenCalled();
    });

    it('should set newTenantName when provided', async () => {
      mockFetchResponse({ token: 'abc' });

      await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        newTenantName: 'Acme Inc',
      });

      // different URL Search params
      expect(fetchMock.mock.calls[0][0]).toContain('newTenantName=Acme+Inc');
    });

    it('should use createTenant=true to fallback to email as tenant name', async () => {
      mockFetchResponse({ token: 'abc' });

      await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        createTenant: true,
      });

      expect(fetchMock.mock.calls[0][0]).toContain('newTenantName=joe%40a.com');
    });

    it('should use createTenant as string to set newTenantName', async () => {
      mockFetchResponse({ token: 'abc' });

      await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        createTenant: 'CompanyX',
      });

      expect(fetchMock.mock.calls[0][0]).toContain('newTenantName=CompanyX');
    });

    it('should include tenantId if provided', async () => {
      mockFetchResponse({ token: 'abc' });

      await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        tenantId: '123',
      });

      expect(fetchMock.mock.calls[0][0]).toContain('tenantId=123');
    });

    it('should use custom fetchUrl if provided', async () => {
      mockFetchResponse({ token: 'abc' });

      await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        fetchUrl: 'http://localhost/custom-signup',
      });

      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost/custom-signup',
        expect.any(Object)
      );
    });

    it('should reload if credentials are set', async () => {
      mockFetchResponse({ token: 'abc' });

      authorizer.requestInit = { credentials: 'include' };

      await authorizer.signUp({ email: 'joe@a.com', password: 'pw' });

      expect(window.location.reload).toHaveBeenCalled();
    });

    it('should not redirect if redirect: false', async () => {
      mockFetchResponse({ token: 'abc' });

      await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        redirect: false,
      });

      expect(window.location.href).toBe('http://localhost/');
      expect(window.location.reload).not.toHaveBeenCalled();
    });

    it('should block external and javascript: callbackUrl on signUp', async () => {
      mockFetchResponse({ token: 'abc' });

      await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        callbackUrl: 'javascript:alert(1)',
      });

      expect(window.location.href).toBe('/');
    });

    it('should handle auth override with baseUrl and requestInit without mutating singleton (#1062)', async () => {
      mockFetchResponse({ token: 'abc' });

      const partialAuth: PartialAuthorizer = {
        requestInit: { headers: { 'x-test': '1' } },
        state: { baseUrl: 'http://custom' },
      };

      await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        auth: partialAuth,
      });

      expect(authorizer.baseUrl).toBe('http://localhost');
      expect(fetchMock).toHaveBeenCalledWith(
        'http://custom/api/signup',
        expect.any(Object)
      );
      const sentHeaders = fetchMock.mock.calls[0][1].headers as Headers;
      expect(sentHeaders.get('x-test')).toBe('1');
      expect(sentHeaders.get('content-type')).toBe('application/json');
    });

    it('should merge init override headers with default Content-Type (#1062)', async () => {
      mockFetchResponse({ token: 'abc' });

      await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        init: { headers: { Authorization: 'Bearer xyz' } },
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const sentHeaders = fetchMock.mock.calls[0][1].headers as Headers;
      expect(sentHeaders.get('authorization')).toBe('Bearer xyz');
      expect(sentHeaders.get('content-type')).toBe('application/json');
    });

    it('should honor redirect: false even when credentials: include is set (#1062)', async () => {
      mockFetchResponse({ token: 'abc' });
      authorizer.requestInit = { credentials: 'include' };

      const result = await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        redirect: false,
      });

      expect(window.location.reload).not.toHaveBeenCalled();
      expect(result).toEqual({ data: { token: 'abc' }, error: null });
    });

    it('should parse error from redirect URL', async () => {
      mockFetchResponse({ url: 'http://localhost/signup?error=Invalid' });

      const result = await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
      });

      expect(result.error).toBe('Invalid');
    });

    it('should reload if redirected URL has a hash', async () => {
      mockFetchResponse({ token: 'abc' });

      await authorizer.signUp({
        email: 'joe@a.com',
        password: 'pw',
        callbackUrl: 'http://localhost/#thanks',
      });

      expect(window.location.href).toBe('http://localhost/#thanks');
      expect(window.location.reload).toHaveBeenCalled();
    });
  });

  describe('getSession', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      localStorage.clear();
      authorizer.state.session = undefined;
      authorizer.state.lastSync = 0;
      authorizer.status = null;
    });

    it('should return cached session if valid and not expired', async () => {
      const mockSession = { token: 'abc', user: { id: '1' } };
      authorizer.state.session = mockSession as any;
      authorizer.state.lastSync = Date.now();

      const result = await authorizer.getSession();

      expect(result).toEqual(mockSession);
      expect(fetchMock).not.toHaveBeenCalled();
      expect(authorizer.status).toBe(null);
    });

    it('should refetch session once cache TTL has expired (no sec/ms freeze)', async () => {
      const initialSession = { token: 'old', user: { id: '1' } };
      const updatedSession = { token: 'new', user: { id: '1' } };
      const nowSpy = jest.spyOn(Date, 'now');
      nowSpy.mockReturnValue(1_700_000_000_000);

      fetchMock.mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => initialSession,
      });

      const first = await authorizer.getSession();
      expect(first).toEqual({ ...initialSession, loading: false });
      expect(fetchMock).toHaveBeenCalledTimes(1);

      // Within TTL: served from cache
      nowSpy.mockReturnValue(1_700_000_002_000);
      const cached = await authorizer.getSession();
      expect(cached).toEqual(initialSession);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      // Past TTL: refetches from server
      nowSpy.mockReturnValue(1_700_000_010_000);
      fetchMock.mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => updatedSession,
      });
      const refreshed = await authorizer.getSession();
      expect(refreshed).toEqual({ ...updatedSession, loading: false });
      expect(fetchMock).toHaveBeenCalledTimes(2);

      nowSpy.mockRestore();
    });

    it('should clear stale session and return null when server returns empty object', async () => {
      authorizer.state.session = {
        id: '1',
        email: 'a@b.com',
        expires: '2099-01-01',
      } as any;
      authorizer.state.lastSync = 0;

      fetchMock.mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => ({}),
      });

      const result = await authorizer.getSession();

      expect(result).toBeNull();
      expect(authorizer.state.session).toBeNull();
      expect(authorizer.state.loading).toBe(false);
    });

    it('should clear session and return null when server returns non-2xx error', async () => {
      authorizer.state.session = {
        id: '1',
        email: 'a@b.com',
        expires: '2099-01-01',
      } as any;
      authorizer.state.lastSync = 0;

      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 401,
        clone: () => ({ ok: false, text: async () => 'Unauthorized' }),
      });

      const result = await authorizer.getSession();

      expect(result).toBeNull();
      expect(authorizer.state.session).toBeNull();
      expect(authorizer.state.loading).toBe(false);
    });

    it('should fetch session and update state without recursive sync when not cached', async () => {
      const mockSession = { token: 'abc', user: { id: '1' } };
      fetchMock.mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }), // required if your fetch wrapper calls `.clone()`
        json: async () => mockSession,
      });

      const syncSpy = jest.spyOn(authorizer, 'sync');

      const result = await authorizer.getSession();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        `${authorizer.apiBaseUrl}/auth/session`,
        expect.any(Object)
      );
      expect(result).toEqual({ ...mockSession, loading: false });
      expect(authorizer.state.session).toEqual(mockSession);
      expect(authorizer.state.lastSync).toBeGreaterThan(0);
      expect(syncSpy).not.toHaveBeenCalled();
      expect(broadcast.post).toHaveBeenCalledWith({
        event: 'session',
        data: { trigger: 'getSession' },
      });
    });

    it('should refetch on cross-tab storage sync even when cache is fresh or signed out', async () => {
      authorizer.state.session = null;
      authorizer.state.lastSync = Date.now();

      const signedInSession = {
        id: 'u1',
        email: 'user@example.com',
        user: { id: 'u1', email: 'user@example.com' },
      };
      fetchMock.mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => signedInSession,
      });

      await authorizer.sync('storage');

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(authorizer.state.session).toEqual(signedInSession);
      // Incoming storage sync should not re-broadcast and trigger cross-tab ping-pong
      expect(broadcast.post).not.toHaveBeenCalled();
    });

    it('should reset status and loading when fetch throws', async () => {
      fetchMock.mockRejectedValueOnce(new Error('network down'));

      const result = await authorizer.getSession();

      expect(result).toBeNull();
      expect(authorizer.status).toBeNull();
      expect(authorizer.state.loading).toBe(false);
    });

    it('should respect per-call baseUrl and init without mutating singleton (#1062)', async () => {
      const mockSession = { token: 'abc', user: { id: '1' } };
      const customBaseUrl = 'http://custom';
      const customInit = { headers: { 'X-Test': '1' } };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => mockSession,
      });

      await authorizer.getSession({ baseUrl: customBaseUrl, init: customInit });

      expect(authorizer.baseUrl).toBe('https://example.com');
      expect(authorizer.requestInit).toBeUndefined();
      expect(fetchMock).toHaveBeenCalledWith(
        'http://custom/api/auth/session',
        expect.any(Object)
      );
      const sentHeaders = fetchMock.mock.calls[0][1].headers as Headers;
      expect(sentHeaders.get('x-test')).toBe('1');
    });

    it('should deduplicate concurrent getSession calls (#1062)', async () => {
      const mockSession = { token: 'abc', user: { id: '1' } };
      fetchMock.mockImplementationOnce(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  clone: () => ({ ok: true }),
                  json: async () => mockSession,
                }),
              10
            )
          )
      );

      const [first, second] = await Promise.all([
        authorizer.getSession(),
        authorizer.getSession(),
      ]);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(first).toEqual({ ...mockSession, loading: false });
      expect(second).toEqual({ ...mockSession, loading: false });
    });
  });

  describe('fetchSession', () => {
    it('should load session from the server and save it', async () => {
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ token: 'abc', user: { id: 1 } }),
        clone: () => ({ ok: true }),
      });

      const session = await authorizer.getSession();
      expect(session).toEqual({
        loading: false,
        token: 'abc',
        user: { id: 1 },
      });
    });
  });

  describe('fetchCsrf', () => {
    it('should fetch a CSRF token', async () => {
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ csrfToken: '1234' }),
        clone: () => ({ ok: true }),
      });

      const token = await authorizer.getCsrfToken();
      expect(token).toBe('1234');
    });

    it('should throw if the CSRF token cannot be fetched', async () => {
      fetchMock.mockResolvedValueOnce({ ok: false });
      await expect(authorizer.getCsrfToken()).rejects.toThrow();
    });
  });

  describe('fetchProviders', () => {
    it('should fetch available providers', async () => {
      const providers = { google: {}, github: {} };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => providers,
        clone: () => ({ ok: true }),
      });

      const result = await authorizer.getProviders();
      expect(result).toEqual(providers);
    });
  });

  describe('resetPassword', () => {
    it('should call all reset password endpoints in non-redirect mode', async () => {
      fetchMock
        .mockResolvedValueOnce(
          mockResponse({
            url: 'https://example.com/api/auth/reset-password',
          })
        )
        .mockResolvedValueOnce(
          mockResponse({
            ok: true,
          })
        )
        .mockResolvedValueOnce(
          mockResponse({
            ok: true,
          })
        );

      await expect(
        authorizer.resetPassword({
          email: 'user@example.com',
          password: '123',
          redirect: false,
          fetchUrl: 'https://example.com/api/auth/reset-password',
        })
      ).resolves.not.toThrow();

      expect(fetchMock).toHaveBeenCalledTimes(3);

      expect(fetchMock.mock.calls[0][0]).toContain('/reset-password?json=true');
      expect(fetchMock.mock.calls[0][1]).toMatchObject({
        method: 'post',
        body: JSON.stringify({
          email: 'user@example.com',
          password: '123',
          redirectUrl: 'https://example.com/api/auth/reset-password',
          callbackUrl: '/',
        }),
      });

      expect(fetchMock.mock.calls[1][0]).toBe(
        'https://example.com/api/auth/reset-password?redirect=false'
      );
      expect(fetchMock.mock.calls[2][1]).toMatchObject({
        method: 'put',
        body: JSON.stringify({
          email: 'user@example.com',
          password: '123',
        }),
      });
    });

    it('throws when step 2 or step 3 fails in non-redirect mode (#1062)', async () => {
      fetchMock
        .mockResolvedValueOnce(
          mockResponse({
            url: 'https://example.com/api/auth/reset-password?token=abc',
          })
        )
        .mockResolvedValueOnce({
          ok: false,
          status: 400,
          clone: () => ({ text: async () => 'Invalid reset token' }),
        });

      await expect(
        authorizer.resetPassword({
          email: 'user@example.com',
          password: '123',
          redirect: false,
          fetchUrl: 'https://example.com/api/auth/reset-password',
        })
      ).rejects.toThrow('Invalid reset token');
    });
    it('should call only the initial reset-password endpoint for redirect=true', async () => {
      fetchMock.mockResolvedValueOnce(
        mockResponse({
          ok: true,
          clone: () => ({
            text: () => Promise.resolve('OK'),
          }),
        })
      );

      await expect(
        authorizer.resetPassword({
          email: 'user@example.com',
          password: '123',
          fetchUrl: 'https://example.com/api/auth/reset-password',
        })
      ).resolves.not.toThrow();

      expect(fetchMock).toHaveBeenCalledTimes(1);

      expect(fetchMock.mock.calls[0][0]).toBe(
        'https://example.com/api/auth/reset-password'
      );
      expect(fetchMock.mock.calls[0][1]).toMatchObject({
        method: 'post',
        body: JSON.stringify({
          email: 'user@example.com',
          password: '123',
          redirectUrl: 'https://example.com/api/auth/reset-password',
          callbackUrl: '/',
        }),
      });
    });
  });

  describe('parseUrl, parseBasePath, mfa, and error edge cases (#1062)', () => {
    it('preserves relative basePath instead of parsing first segment as hostname', () => {
      expect(parseBasePath('/custom/api')).toBe('/custom/api');
      expect(parseBasePath('/custom/api/')).toBe('/custom/api');
      expect(parseUrl('/custom/api').path).toBe('/custom/api');
      expect(parseUrl('/custom/api').origin).toBe('http://localhost:3000');

      const a = new Authorizer({ basePath: '/custom/api' });
      expect(a.state.basePath).toBe('/custom/api');
      expect(a.apiBaseUrl).toBe('http://localhost:3000/custom/api');
    });

    it('normalizes uppercase HTTP method in mfa() so request body is preserved', async () => {
      fetchMock.mockResolvedValueOnce(mockResponse({ ok: true }));

      await authorizer.mfa({
        token: 'tok-1',
        code: '123456',
        init: { method: 'PUT', headers: { 'X-Mfa': '1' } },
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [, init] = fetchMock.mock.calls[0];
      expect(init.method).toBe('put');
      expect(JSON.parse(init.body)).toMatchObject({
        token: 'tok-1',
        code: '123456',
      });
      expect((init.headers as Headers).get('x-mfa')).toBe('1');
    });

    it('handles non-V8 SyntaxError, null JSON, relative URLs, and HTML 500s cleanly', async () => {
      // Null JSON response must not crash Object.keys(null)
      fetchMock.mockResolvedValueOnce(mockResponse(null));
      expect(
        await authorizer.getProviders('/api/auth/providers')
      ).toBeUndefined();

      // Firefox-style SyntaxError text + relative URL must not crash new URL(url)
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new SyntaxError('JSON.parse: unexpected character at line 1');
        },
        clone: () => ({ text: async () => 'plain error text' }),
      });
      const res = await authorizer.getProviders('/api/auth/providers');
      expect(res).toEqual({
        url: 'http://localhost:3000/api/auth/providers?error=plain+error+text',
      });

      // HTML 500 on #fetchFormData + caller header preservation + primitive 401 data.data
      fetchMock
        .mockResolvedValueOnce(
          mockResponse({ credentials: { type: 'credentials' } })
        )
        .mockResolvedValueOnce(mockResponse({ csrfToken: 'csrf-1' }))
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          url: '',
          headers: new Headers({ 'content-type': 'text/html' }),
          text: async () => '<html>Server Error</html>',
          clone: () => ({ text: async () => '<html>Server Error</html>' }),
        });

      const signInRes = await authorizer.signIn('credentials', {
        email: 'a@b.com',
        password: 'pw',
        redirect: false,
        init: { headers: { 'X-Custom': 'keep-me' } },
      });
      expect(signInRes?.ok).toBe(false);
      expect(signInRes?.status).toBe(500);
      expect(signInRes?.error).toBe('<html>Server Error</html>');
      const formHeaders = fetchMock.mock.calls[4][1].headers as Headers;
      expect(formHeaders.get('x-custom')).toBe('keep-me');
      expect(formHeaders.get('content-type')).toBe(
        'application/x-www-form-urlencoded'
      );
    });

    it('lets explicit baseUrl override auth.state.baseUrl and treats 204 empty form response as ok', async () => {
      fetchMock
        .mockResolvedValueOnce(
          mockResponse({ credentials: { type: 'credentials' } })
        )
        .mockResolvedValueOnce(mockResponse({ csrfToken: 'csrf-1' }))
        .mockResolvedValueOnce({
          ok: true,
          status: 204,
          url: 'https://explicit.example.com/api/auth/callback/credentials',
          headers: new Headers(),
          json: async () => {
            throw new SyntaxError('Unexpected end of JSON input');
          },
          clone: () => ({ text: async () => '' }),
        })
        .mockResolvedValueOnce(mockResponse({ user: { id: '1' } }));

      const res = await authorizer.signIn('credentials', {
        email: 'a@b.com',
        password: 'pw',
        redirect: false,
        auth: { state: { baseUrl: 'https://auth-obj.example.com' } },
        baseUrl: 'https://explicit.example.com',
      });

      expect(fetchMock.mock.calls[0][0]).toBe(
        'https://explicit.example.com/api/auth/providers'
      );
      expect(res?.ok).toBe(true);
      expect(res?.status).toBe(204);
      // Post-signin getSession must also target explicit baseUrl
      expect(fetchMock.mock.calls[3][0]).toBe(
        'https://explicit.example.com/api/auth/session'
      );
    });
  });
});
