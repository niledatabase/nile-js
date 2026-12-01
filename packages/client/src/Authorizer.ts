/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  ActiveSession,
  AuthConfig,
  AuthState,
  Config,
  CtxOrReq,
  BuiltInProviderType,
  JWT,
  RedirectableProviderType,
  ClientSafeProvider,
  SignInAuthorizationParams,
  SignInOptions,
  LiteralUnion,
  SignInResponse,
  Listener,
  NonErrorSession,
  PartialAuthorizer,
  SignOutParams,
  SignOutResponse,
} from './types';
import { logger, LoggerInstance } from './logger';
import { broadcast } from './broadcast';
import { createObservableObject } from './observable';
import { sanitizeRedirectUrl } from './sanitizeRedirectUrl';

const SESSION_CACHE_TTL_MS = 5_000;

function extractErrorParam(url: unknown): string | null {
  if (typeof url !== 'string' || !url) {
    return null;
  }
  try {
    const base =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'http://localhost';
    return new URL(url, base).searchParams.get('error');
  } catch {
    return null;
  }
}

export type GetSessionParams = CtxOrReq & {
  event?: 'storage' | 'timer' | 'hidden' | string;
  triggerEvent?: boolean;
  broadcast?: boolean;
  baseUrl?: string;
  init?: RequestInit;
};
type BaseFetchOptions = {
  baseUrl?: string;
  auth?: Authorizer | PartialAuthorizer;
  init?: RequestInit;
};

enum State {
  SESSION = 'getSession',
}

export default class Authorizer {
  state: AuthState;
  #logger: LoggerInstance;
  #inFlightSession: Promise<NonErrorSession | null> | null = null;
  requestInit?: RequestInit;
  addListener: (cb: Listener) => void;
  removeListener: (cb: Listener) => void;
  status: null | State;
  constructor(config?: AuthConfig) {
    const { proxy, addListener, removeListener } =
      createObservableObject<AuthState>(
        {
          basePath: parseUrl(config?.basePath).path,
          baseUrl: parseUrl(config?.baseUrl).origin,
          lastSync: 0,
          getSession: (...args: any[]) => this.getSession(...args),
          session: undefined,
          loading: true,
        },
        config?.listenerKeys,
        'auth'
      );
    this.state = proxy;
    this.addListener = addListener;
    this.removeListener = removeListener;
    this.#logger = logger(this);
    this.status = null;
  }

  #isSessionCacheFresh(): boolean {
    return (
      this.state.lastSync > 0 &&
      Date.now() - this.state.lastSync < SESSION_CACHE_TTL_MS
    );
  }

  #normalizeSessionResponse(session: unknown): ActiveSession | JWT | null {
    if (!session || typeof session !== 'object' || Array.isArray(session)) {
      return null;
    }
    const record = session as Record<string, unknown>;
    if (Object.keys(record).length === 0) {
      return null;
    }
    // Reject synthesized error-redirect objects from #fetchData on non-2xx responses
    if (
      typeof record.url === 'string' &&
      !('user' in record) &&
      !('id' in record) &&
      !('sub' in record) &&
      !('email' in record) &&
      !('token' in record)
    ) {
      return null;
    }
    return session as ActiveSession | JWT;
  }

  async sync(
    event?: 'storage' | 'timer' | 'hidden' | 'poll' | 'visibilitychange'
  ) {
    try {
      this.state.getSession = this.getSession.bind(this);
      if (!event) {
        return;
      }

      if (event === 'storage') {
        await this.getSession({ event: 'storage', broadcast: false });
        return;
      }

      if (event === 'visibilitychange' && this.#isSessionCacheFresh()) {
        return;
      }

      await this.getSession({ event, broadcast: false });
    } catch (error) {
      this.#logger.error('CLIENT_SESSION_ERROR', error as Error);
    }
  }

  set baseUrl(val: string) {
    this.state.baseUrl = val;
    this.#logger = logger(this);
  }

  get baseUrl() {
    this.#logger = logger(this);
    return this.state.baseUrl;
  }

  configure(config?: Config) {
    if (config?.basePath) this.state.basePath = parseUrl(config?.basePath).path;
    if (config?.baseUrl) this.baseUrl = config.baseUrl;
    if (config?.init) this.requestInit = config.init;

    return this;
  }
  sanitize(): PartialAuthorizer {
    return {
      state: {
        baseUrl: this.baseUrl,
        session: {
          user: {
            email: (this.state.session as ActiveSession)?.user?.email,
          },
        },
      },
      requestInit: this.requestInit,
    };
  }

  async initialize(params?: {
    baseUrl?: string;
    session?: NonErrorSession | null | undefined;
    event?: 'storage' | 'timer' | 'hidden' | 'poll' | 'visibilitychange';
  }) {
    const { baseUrl, session, event } = params ?? {};

    if (baseUrl) this.baseUrl = baseUrl;

    const hasInitialSession = session !== undefined;

    this.state.loading = !hasInitialSession;
    this.state.lastSync = hasInitialSession ? Date.now() : 0;
    this.state.session = session;

    await this.sync(event);
  }

  get apiBaseUrl() {
    return `${this.baseUrl}${this.state.basePath}`;
  }

  async #sendData(
    url: string,
    init?: RequestInit
  ): Promise<Response | undefined> {
    try {
      const options: RequestInit = {
        headers: {
          'Content-Type': 'application/json',
        },
        ...(this.requestInit ? this.requestInit : {}),
        ...init,
      };

      const filledUrl = !url.startsWith('http')
        ? `${window.location.origin}${url}`
        : url;

      const res = await fetch(filledUrl, options);
      this.state.loading = false;
      return res;
    } catch (error) {
      this.#logger.error('CLIENT_FETCH_ERROR', { error: error as Error, url });
      return undefined;
    }
  }
  async #fetchData<T = any>(
    url: string,
    init?: RequestInit
  ): Promise<T | undefined> {
    const options: RequestInit = {
      ...(this.requestInit ? this.requestInit : {}),
      ...init,
    };
    const res = await this.#sendData(url, options);

    const errorHandler = res?.clone();
    try {
      if (res?.ok) {
        const data = await res.json();
        this.state.loading = false;
        return Object.keys(data).length > 0 ? data : undefined;
      } else {
        const error = await errorHandler?.text();
        if (error) {
          const updatedUrl = new URL(url);
          updatedUrl.searchParams.set('error', error);
          return { url: updatedUrl.toString() } as T;
        }
        if (res?.status === 404) {
          const updatedUrl = new URL(url);
          updatedUrl.searchParams.set('error', 'Not found');
          return { url: updatedUrl.toString() } as T;
        }
      }
    } catch (error) {
      if (error instanceof Error) {
        // this is fine
        if (!error.message.includes('is not valid JSON')) {
          this.#logger.error('CLIENT_FETCH_ERROR', {
            error: error as Error,
            url,
          });
        } else {
          const error = await errorHandler?.text();
          if (error) {
            const updatedUrl = new URL(url);
            updatedUrl.searchParams.set('error', error);
            return { url: updatedUrl.toString() } as T;
          }
        }
      }
      return undefined;
    }
  }
  async #fetchFormData<T = { url: string }>(
    url: string,
    init: RequestInit
  ): Promise<
    | {
        data: T;
        status: number;
        ok: boolean;
        url: string;
      }
    | undefined
  > {
    try {
      const res = await fetch(url, {
        ...this.requestInit,
        ...init,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });
      if (res) {
        if (res.ok) {
          return {
            data: (await res.json()) as T,
            status: res.status,
            ok: res.ok,
            url: res.url,
          };
        }
        const data = await res.json();
        return {
          data: data as T,
          status: res.status,
          ok: res?.ok,
          url: data.url,
        };
      }
      throw new Error(`Unable to fetch ${url}`);
    } catch (error) {
      if (error instanceof Error) {
        // this is fine
        if (!error.message.includes('is not valid JSON')) {
          this.#logger.error('CLIENT_FETCH_ERROR', {
            error: error as Error,
            url,
          });
        }
      }
      return undefined;
    }
  }

  async getProviders(url?: string) {
    return await this.#fetchData<
      Record<LiteralUnion<BuiltInProviderType>, ClientSafeProvider>
    >(url ?? `${this.apiBaseUrl}/auth/providers`);
  }

  async getCsrfToken(url?: string) {
    const response = await this.#fetchData<{ csrfToken: string }>(
      url ?? `${this.apiBaseUrl}/auth/csrf`
    );
    return response?.csrfToken;
  }

  async getSession(params?: GetSessionParams): Promise<NonErrorSession> {
    if (this.status === State.SESSION) {
      return this.#inFlightSession ?? this.state.session ?? null;
    }
    this.status = State.SESSION;
    const run = async (): Promise<NonErrorSession> => {
      try {
        if (params?.init) {
          this.requestInit = params.init;
        }

        if (params?.baseUrl) {
          this.baseUrl = params.baseUrl;
        }

        const forceFetch =
          params?.event === 'storage' ||
          params?.event === 'poll' ||
          params?.event === 'timer';

        if (!forceFetch && this.state.session && this.#isSessionCacheFresh()) {
          return this.state.session;
        }
        this.state.loading = true;

        const session = await this.#fetchData<NonErrorSession | undefined>(
          `${this.apiBaseUrl}/auth/session`
        );

        const nextSession = this.#normalizeSessionResponse(session);
        this.state.session = nextSession;
        this.state.lastSync = Date.now();
        this.state.loading = false;

        if (params?.broadcast !== false) {
          broadcast.post({ event: 'session', data: { trigger: 'getSession' } });
        }

        if (nextSession) {
          return { ...nextSession, loading: this.state.loading };
        }
        return null;
      } finally {
        this.status = null;
        this.#inFlightSession = null;
        if (this.state.loading) {
          this.state.loading = false;
        }
      }
    };

    const promise = run();
    this.#inFlightSession = promise;
    return promise;
  }

  async refreshSession() {
    this.state.loading = true;
    try {
      const session = await this.#fetchData<NonErrorSession | undefined>(
        `${this.apiBaseUrl}/auth/session`
      );

      const nextSession = this.#normalizeSessionResponse(session);
      this.state.session = nextSession;
      this.state.lastSync = Date.now();
      this.state.loading = false;

      broadcast.post({ event: 'session', data: { trigger: 'getSession' } });
      return nextSession;
    } finally {
      if (this.state.loading) {
        this.state.loading = false;
      }
    }
  }
  async signOut<R extends boolean = true>(
    options?: SignOutParams<R> & {
      baseUrl?: string;
      auth?: Authorizer | PartialAuthorizer;
      fetchUrl?: string;
      basePath?: string;
    }
  ): Promise<R extends true ? undefined : SignOutResponse> {
    const {
      callbackUrl = window.location.href,
      baseUrl,
      auth,
      fetchUrl,
      basePath,
    } = options ?? {};
    const safeCallbackUrl = sanitizeRedirectUrl(callbackUrl);

    if (basePath) {
      this.state.basePath = basePath;
    }

    if (baseUrl) {
      this.baseUrl = baseUrl;
    }

    if (auth) {
      this.requestInit = auth.requestInit;
      if (auth.state?.baseUrl) {
        this.baseUrl = auth.state.baseUrl;
      }
    }
    const baseFetch = fetchUrl ?? `${this.apiBaseUrl}/auth/signout`;
    const fetchOptions: RequestInit = {
      method: 'post',
      body: new URLSearchParams({
        csrfToken: String(await this.getCsrfToken()),
        callbackUrl: safeCallbackUrl,
        json: String(true),
      }),
    };
    const res = await this.#fetchFormData<SignOutResponse>(
      baseFetch,
      fetchOptions
    );

    broadcast.post({ event: 'session', data: { trigger: 'signout' } });

    // in the case you are going x-origin, we don't want to trust the nile.callback-url, so we will not redirect and just refresh the page
    if (this.requestInit?.credentials) {
      window.location.href = safeCallbackUrl;
      if (safeCallbackUrl.includes('#')) window.location.reload();
      return undefined as R extends true ? undefined : SignOutResponse;
    }
    if (options?.redirect ?? true) {
      const url = sanitizeRedirectUrl(res?.data?.url ?? safeCallbackUrl);
      window.location.href = url;
      // If url contains a hash, the browser does not reload the page. We reload manually
      if (url.includes('#')) window.location.reload();
      return undefined as R extends true ? undefined : SignOutResponse;
    }

    await this.getSession({ event: 'storage', broadcast: false });

    return res?.data as R extends true ? undefined : SignOutResponse;
  }
  async signIn<P extends RedirectableProviderType | undefined = undefined>(
    provider?: LiteralUnion<
      P extends RedirectableProviderType
        ? P | BuiltInProviderType
        : BuiltInProviderType
    >,
    options?: SignInOptions & {
      baseUrl?: string;
      providersUrl?: string;
      csrfUrl?: string;
      init?: ResponseInit;
      fetchUrl?: string;
      resetUrl?: string;
      auth?: Authorizer | PartialAuthorizer;
    },
    authorizationParams?: SignInAuthorizationParams
  ): Promise<
    P extends RedirectableProviderType ? SignInResponse | undefined : undefined
  > {
    const {
      callbackUrl = window.location.href,
      resetUrl = window.location.href,
      providersUrl,
      csrfUrl,
      baseUrl,
      fetchUrl,
      init,
      auth,
      redirect = true,
      ...remaining
    } = options ?? {};
    const safeCallbackUrl = sanitizeRedirectUrl(callbackUrl);
    const safeResetUrl = sanitizeRedirectUrl(resetUrl);

    if (baseUrl) {
      this.baseUrl = baseUrl;
    }
    if (auth) {
      if (auth.requestInit) {
        this.requestInit = auth.requestInit;
      }
      if (auth.state?.baseUrl) {
        this.baseUrl = auth.state.baseUrl;
      }
    }
    if (init) {
      this.requestInit = init;
    }

    const providers = await this.getProviders(providersUrl);

    if (!providers) {
      return { error: 'No providers enabled' } as any;
    }
    if (!provider || !(provider in providers)) {
      return { error: `Provider ${provider} not enabled` } as any;
    }

    const isCredentials = providers[provider].type === 'credentials';
    const isEmail = providers[provider].type === 'email';
    const isSupportingReturn = isCredentials || isEmail;

    const baseFetch = `${this.apiBaseUrl}/auth`;
    const signInUrl =
      fetchUrl ??
      `${baseFetch}/${isCredentials ? 'callback' : 'signin'}/${provider}`;

    const _signInUrl = `${signInUrl}${
      authorizationParams ? `?${new URLSearchParams(authorizationParams)}` : ''
    }`;

    const data = await this.#fetchFormData(_signInUrl, {
      method: 'post',
      body: new URLSearchParams({
        ...remaining,
        csrfToken: String(await this.getCsrfToken(csrfUrl)),
        callbackUrl: safeCallbackUrl,
        json: String(true),
        resetUrl: safeResetUrl,
      }),
    });
    if (data?.ok && this.requestInit?.credentials && isSupportingReturn) {
      window.location.reload();
      return;
    }

    // check for MFA stuff
    if (
      data?.status === 401 &&
      'scope' in data.data &&
      (redirect || !isSupportingReturn)
    ) {
      // if it's got an error, don't do anything.
      const error = extractErrorParam(data?.data?.url);

      if (!error) {
        const url = sanitizeRedirectUrl(data?.data?.url ?? safeCallbackUrl);
        window.location.href = url;
        if (url.includes('#')) window.location.reload();
        return;
      }
    }

    if (data?.ok && (redirect || !isSupportingReturn)) {
      const candidate = data?.data?.url ?? safeCallbackUrl;
      const url = sanitizeRedirectUrl(candidate, {
        allowExternalOrigin: !isSupportingReturn && Boolean(data?.data?.url),
      });
      window.location.href = url;
      if (url.includes('#')) window.location.reload();
      return;
    }

    const error = extractErrorParam(data?.data?.url);

    if (data?.ok) {
      await this.initialize();
      await this.getSession({ event: 'storage' });
    }
    const providerData = data?.data as Record<string, unknown> | undefined;
    const shouldIncludeData =
      !!providerData && Object.keys(providerData).some((key) => key !== 'url');

    const response: SignInResponse = {
      error,
      status: data?.status,
      ok: Boolean(data?.ok),
      url: error ? null : data?.url,
    } as SignInResponse;

    if (shouldIncludeData) {
      response.data = data?.data as SignInResponse['data'];
    }

    return response as any;
  }
  async signUp(options: {
    baseUrl?: string;
    init?: ResponseInit;
    fetchUrl?: string;
    newTenantName?: string;
    createTenant?: string | boolean;
    email: string;
    password: string;
    auth?: Authorizer | PartialAuthorizer;
    tenantId?: string;
    callbackUrl?: string;
    redirect?: boolean;
  }) {
    const {
      password,
      tenantId,
      fetchUrl,
      newTenantName,
      createTenant,
      baseUrl,
      init,
      email,
      auth,
      callbackUrl = window.location.href,
    } = options;

    if (baseUrl) {
      this.baseUrl = baseUrl;
    }

    if (auth) {
      if (auth.requestInit) {
        this.requestInit = auth.requestInit;
      }
      if (auth.state?.baseUrl) {
        this.baseUrl = auth.state.baseUrl;
      }
    }

    if (init) {
      this.requestInit = init;
    }

    const searchParams = new URLSearchParams();

    if (newTenantName) {
      searchParams.set('newTenantName', newTenantName);
    } else if (createTenant) {
      if (typeof createTenant === 'boolean') {
        searchParams.set('newTenantName', email);
      } else if (typeof createTenant === 'string') {
        searchParams.set('newTenantName', createTenant);
      }
    }
    if (tenantId) {
      searchParams.set('tenantId', tenantId);
    }

    let signUpUrl = fetchUrl ?? `${this.apiBaseUrl}/signup`;
    if (searchParams.size > 0) {
      signUpUrl += `?${searchParams}`;
    }
    const data = await this.#fetchData(signUpUrl, {
      method: 'post',
      body: JSON.stringify({ email, password }),
    });

    const error = extractErrorParam(data?.url);

    if (!error) {
      if (data) {
        await this.initialize();
        await this.getSession({ event: 'storage' });
      }
      if (this.requestInit?.credentials) {
        window.location.reload();
        return;
      }

      if (options?.redirect ?? true) {
        const url = sanitizeRedirectUrl(callbackUrl);
        window.location.href = url;
        // If url contains a hash, the browser does not reload the page. We reload manually
        if (url.includes('#')) window.location.reload();
      }
    }

    return {
      data,
      error,
    } as any;
  }

  async forgotPassword(options: {
    baseUrl?: string;
    init?: ResponseInit;
    fetchUrl?: string;
    password: string;
    auth?: Authorizer | PartialAuthorizer;
    callbackUrl?: string;
    redirect?: boolean;
  }) {
    const { password, fetchUrl, redirect, callbackUrl = '/' } = options;

    this.#configureFetch(options);

    const resetPasswordUrl =
      fetchUrl ?? `${this.apiBaseUrl}/auth/reset-password`;

    let resetPasswordWithParams = resetPasswordUrl;

    const searchParams = new URLSearchParams();

    if (redirect === false) {
      searchParams.set('json', 'true');
    }
    if (searchParams.size > 0) {
      resetPasswordWithParams += `?${searchParams}`;
    }

    const data = await this.#sendData(resetPasswordWithParams, {
      method: 'put',
      body: JSON.stringify({
        password,
        callbackUrl,
      }),
    });
    if (!data?.ok) {
      throw new Error(await data?.clone().text());
    }
    return data;
  }

  async resetPassword(options: {
    baseUrl?: string;
    init?: ResponseInit;
    fetchUrl?: string;
    email: string;
    password: string;
    auth?: Authorizer | PartialAuthorizer;
    callbackUrl?: string;
    redirect?: boolean;
  }) {
    const { password, fetchUrl, email, redirect, callbackUrl = '/' } = options;

    this.#configureFetch(options);

    const resetPasswordUrl =
      fetchUrl ?? `${this.apiBaseUrl}/auth/reset-password`;

    let resetPasswordWithParams = resetPasswordUrl;

    const searchParams = new URLSearchParams();

    if (redirect === false) {
      searchParams.set('json', 'true');
    }
    if (searchParams.size > 0) {
      resetPasswordWithParams += `?${searchParams}`;
    }

    const data = await this.#sendData(resetPasswordWithParams, {
      method: 'post',
      body: JSON.stringify({
        email,
        password,
        redirectUrl: resetPasswordUrl,
        callbackUrl,
      }),
    });
    if (!data?.ok) {
      throw new Error(await data?.clone().text());
    }
    if (redirect === false) {
      const json = await data?.json();
      const { url: urlWithParams } = json;
      resetPasswordWithParams = `${urlWithParams}&redirect=false`;
      await this.#sendData(resetPasswordWithParams);

      return await this.#sendData(resetPasswordWithParams, {
        method: password ? 'put' : 'post',
        body: JSON.stringify({ email, password }),
      });
    }
  }

  async mfa(
    options?: BaseFetchOptions & {
      fetchUrl?: string;
      token?: string;
      scope?: 'setup' | 'challenge';
      method?: 'authenticator' | 'email';
      code?: string;
      remove?: boolean;
    }
  ) {
    const {
      token,
      scope = 'challenge',
      method = 'authenticator',
      code,
      fetchUrl,
    } = options ?? {};
    if (options) {
      this.#configureFetch(options);
    }
    const overrideMethod = options?.init?.method;
    const baseMethod = token ? 'put' : 'post';

    const mfaUrl = fetchUrl ?? `${this.apiBaseUrl}/auth/mfa`;
    const init: RequestInit = {
      method: overrideMethod ?? baseMethod,
    };
    if (init.method === 'put') {
      init.body = JSON.stringify({ token, scope, method, code });
    } else if (init.method === 'post') {
      init.body = JSON.stringify({ method, scope });
    }
    if (options?.remove) {
      init.method = 'delete';
    }
    const res = await this.#fetchData(mfaUrl, init);
    return res;
  }

  #configureFetch(params: {
    baseUrl?: string;
    auth?: Authorizer | PartialAuthorizer;
    init?: RequestInit;
  }) {
    const { baseUrl, init, auth } = params;
    if (baseUrl) {
      this.baseUrl = baseUrl;
    }

    if (auth) {
      if (auth.requestInit) {
        this.requestInit = auth.requestInit;
      }
      if (auth.state?.baseUrl) {
        this.baseUrl = auth.state.baseUrl;
      }
    }

    if (init) {
      this.requestInit = init;
    }
  }
}
export interface InternalUrl {
  /** @default "http://localhost:3000" */
  origin: string;
  /** @default "localhost:3000" */
  host: string;
  /** @default "/api/auth" */
  path: string;
  /** @default "http://localhost:3000/api/auth" */
  base: string;
  /** @default "http://localhost:3000/api/auth" */
  toString: () => string;
}

function parseUrl(url?: string): InternalUrl {
  let defaultUrl = new URL('http://localhost:3000');
  if (typeof window !== 'undefined') {
    defaultUrl = new URL(`${window.location.origin}/api`);
  }

  if (url && !url.startsWith('http')) {
    url = `https://${url}`;
  }

  const _url = new URL(url ?? defaultUrl);
  const path = (_url.pathname === '/' ? defaultUrl.pathname : _url.pathname)
    // Remove trailing slash
    .replace(/\/$/, '');

  const base = `${_url.origin}${path}`;

  return {
    origin: _url.origin,
    host: _url.host,
    path,
    base,
    toString: () => base,
  };
}

export const authorizer = new Authorizer();

const _auth = () => {
  return authorizer;
};

export const auth: Authorizer = _auth();

export const getSession = async function getSession(params?: GetSessionParams) {
  return await auth.getSession(params);
};

export const getCsrfToken = async function getCsrfToken(url?: string) {
  return auth.getCsrfToken(url);
};

export const getProviders = async function getProviders() {
  return auth.getProviders();
};

export const signOut: typeof authorizer.signOut = async function signOut(
  options
) {
  return auth.signOut(options);
};

export const signIn: typeof authorizer.signIn = async function signIn(
  provider,
  options,
  authParams
) {
  return auth.signIn(provider, options, authParams);
};

export const signUp: typeof authorizer.signUp = async function signUp(options) {
  return auth.signUp(options);
};

export const resetPassword: typeof authorizer.resetPassword =
  async function resetPassword(options) {
    return auth.resetPassword(options);
  };

export const forgotPassword: typeof authorizer.forgotPassword =
  async function forgotPassword(options) {
    return auth.forgotPassword(options);
  };

export const mfa: typeof authorizer.mfa = async function setupMfa(options) {
  return auth.mfa(options);
};
