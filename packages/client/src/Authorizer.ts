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

function getDefaultOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'http://localhost:3000';
}

function getDefaultHref(): string {
  if (typeof window !== 'undefined' && window.location?.href) {
    return window.location.href;
  }
  return '/';
}

function navigateTo(url: string): void {
  if (typeof window === 'undefined' || !window.location) {
    return;
  }
  window.location.href = url;
  if (url.includes('#')) {
    window.location.reload();
  }
}

function reloadPage(): void {
  if (typeof window === 'undefined' || !window.location) {
    return;
  }
  window.location.reload();
}

function mergeHeaders(...sources: Array<HeadersInit | undefined>): Headers {
  const merged = new Headers();
  for (const source of sources) {
    if (!source) continue;
    new Headers(source).forEach((value, key) => {
      merged.set(key, value);
    });
  }
  return merged;
}

function resolveUrl(url: string, fallbackBase?: string): URL {
  const base = fallbackBase || getDefaultOrigin();
  return new URL(url, base);
}

function appendSearchParams(
  url: string,
  params: URLSearchParams | Record<string, string>,
  fallbackBase?: string
): string {
  const entries =
    params instanceof URLSearchParams
      ? Array.from(params.entries())
      : Object.entries(params);
  if (entries.length === 0) {
    return url;
  }
  const isAbsolute = /^https?:\/\//i.test(url);
  const parsed = resolveUrl(url, fallbackBase);
  for (const [key, value] of entries) {
    parsed.searchParams.set(key, value);
  }
  if (isAbsolute) {
    return parsed.toString();
  }
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

function extractErrorParam(url: unknown): string | null {
  if (typeof url !== 'string' || !url) {
    return null;
  }
  try {
    return resolveUrl(url).searchParams.get('error');
  } catch {
    return null;
  }
}

export type GetSessionParams = CtxOrReq & {
  event?: 'storage' | 'timer' | 'hidden' | string;
  triggerEvent?: boolean;
  broadcast?: boolean;
  baseUrl?: string;
  basePath?: string;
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
  allowedOrigins?: string[];
  addListener: (cb: Listener) => void;
  removeListener: (cb: Listener) => void;
  status: null | State;
  constructor(config?: AuthConfig) {
    const { proxy, addListener, removeListener } =
      createObservableObject<AuthState>(
        {
          basePath: parseBasePath(config?.basePath),
          baseUrl: config?.baseUrl
            ? normalizeBaseUrl(config.baseUrl)
            : parseUrl(undefined).origin,
          lastSync: 0,
          getSession: (...args: any[]) => this.getSession(...args),
          session: undefined,
          loading: true,
        },
        config?.listenerKeys,
        'auth'
      );
    this.state = proxy;
    this.allowedOrigins = config?.allowedOrigins;
    this.addListener = addListener;
    this.removeListener = removeListener;
    this.#logger = logger(this);
    this.status = null;
  }

  #buildAllowedOrigins(
    effectiveBaseUrl?: string,
    extraOrigins?: string[]
  ): string[] {
    const origins: string[] = [];
    if (this.allowedOrigins?.length) {
      origins.push(...this.allowedOrigins);
    }
    if (extraOrigins?.length) {
      origins.push(...extraOrigins);
    }
    if (effectiveBaseUrl) {
      try {
        origins.push(new URL(effectiveBaseUrl, getDefaultOrigin()).origin);
      } catch {
        // ignore invalid baseUrl
      }
    }
    return origins;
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
    return this.state.baseUrl;
  }

  configure(config?: Config) {
    if (config?.basePath) {
      this.state.basePath = parseBasePath(config.basePath);
    }
    if (config?.baseUrl) this.baseUrl = normalizeBaseUrl(config.baseUrl);
    if (config?.init) this.requestInit = config.init;
    if (config?.allowedOrigins) this.allowedOrigins = config.allowedOrigins;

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
    init?: RequestInit,
    baseInit?: RequestInit
  ): Promise<Response | undefined> {
    try {
      const effectiveBaseInit = baseInit ?? this.requestInit;
      const headers = mergeHeaders(
        { 'Content-Type': 'application/json' },
        effectiveBaseInit?.headers,
        init?.headers
      );
      const options: RequestInit = {
        ...(effectiveBaseInit ?? {}),
        ...init,
        headers,
      };

      const filledUrl = /^https?:\/\//i.test(url)
        ? url
        : `${getDefaultOrigin()}${url.startsWith('/') ? url : `/${url}`}`;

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
    init?: RequestInit,
    baseInit?: RequestInit
  ): Promise<T | undefined> {
    const res = await this.#sendData(url, init, baseInit);

    const errorHandler = res?.clone();
    try {
      if (res?.ok) {
        const data = await res.json();
        this.state.loading = false;
        if (data == null) {
          return undefined;
        }
        if (typeof data !== 'object') {
          return data as T;
        }
        return Object.keys(data).length > 0 ? data : undefined;
      } else {
        const errorText = await errorHandler?.text?.();
        if (errorText) {
          const updatedUrl = resolveUrl(url);
          updatedUrl.searchParams.set('error', errorText);
          return { url: updatedUrl.toString() } as T;
        }
        if (res?.status === 404) {
          const updatedUrl = resolveUrl(url);
          updatedUrl.searchParams.set('error', 'Not found');
          return { url: updatedUrl.toString() } as T;
        }
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        const errorText = await errorHandler?.text?.();
        if (errorText) {
          const updatedUrl = resolveUrl(url);
          updatedUrl.searchParams.set('error', errorText);
          return { url: updatedUrl.toString() } as T;
        }
      } else if (error instanceof Error) {
        this.#logger.error('CLIENT_FETCH_ERROR', {
          error,
          url,
        });
      }
      return undefined;
    }
  }
  async #fetchFormData<T = { url: string }>(
    url: string,
    init: RequestInit,
    baseInit?: RequestInit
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
      const effectiveBaseInit = baseInit ?? this.requestInit;
      const headers = mergeHeaders(effectiveBaseInit?.headers, init.headers, {
        'Content-Type': 'application/x-www-form-urlencoded',
      });
      const filledUrl = /^https?:\/\//i.test(url)
        ? url
        : `${getDefaultOrigin()}${url.startsWith('/') ? url : `/${url}`}`;

      const res = await fetch(filledUrl, {
        ...(effectiveBaseInit ?? {}),
        ...init,
        headers,
      });
      if (!res) {
        throw new Error(`Unable to fetch ${url}`);
      }

      const fallbackClone =
        typeof res.clone === 'function' ? res.clone() : undefined;
      const contentType = res.headers?.get?.('content-type');
      const isJsonContentType =
        !contentType ||
        contentType.toLowerCase().includes('application/json') ||
        contentType.toLowerCase().includes('+json');

      if (!isJsonContentType) {
        const text = typeof res.text === 'function' ? await res.text() : '';
        if (text) {
          try {
            const parsed = JSON.parse(text);
            if (parsed !== null && typeof parsed === 'object') {
              if (res.ok) {
                return {
                  data: parsed as T,
                  status: res.status,
                  ok: res.ok,
                  url: res.url,
                };
              }
              const errUrl =
                'url' in parsed
                  ? String((parsed as { url?: unknown }).url ?? '')
                  : (res.url ?? '');
              return {
                data: parsed as T,
                status: res.status,
                ok: res.ok,
                url: errUrl,
              };
            }
          } catch {
            // not JSON — fall through to text/redirect handling
          }
        }
        if (res.ok) {
          const resolvedUrl = res.url || filledUrl;
          return {
            data: { url: resolvedUrl } as unknown as T,
            status: res.status,
            ok: res.ok,
            url: resolvedUrl,
          };
        }
        const errorUrl = resolveUrl(res.url || url);
        if (text) {
          errorUrl.searchParams.set('error', text);
        }
        return {
          data: { url: errorUrl.toString() } as unknown as T,
          status: res.status,
          ok: res.ok,
          url: res.url || errorUrl.toString(),
        };
      }

      try {
        const data = await res.json();
        if (res.ok) {
          return {
            data: data as T,
            status: res.status,
            ok: res.ok,
            url: res.url,
          };
        }
        const errUrl =
          data && typeof data === 'object' && 'url' in data
            ? String((data as { url?: unknown }).url ?? '')
            : (res.url ?? '');
        return {
          data: data as T,
          status: res.status,
          ok: res.ok,
          url: errUrl,
        };
      } catch (parseError) {
        if (parseError instanceof SyntaxError) {
          const text =
            typeof fallbackClone?.text === 'function'
              ? await fallbackClone.text()
              : '';
          if (res.ok) {
            const resolvedUrl = res.url || filledUrl;
            return {
              data: { url: resolvedUrl } as unknown as T,
              status: res.status,
              ok: res.ok,
              url: resolvedUrl,
            };
          }
          const errorUrl = resolveUrl(url);
          if (text) {
            errorUrl.searchParams.set('error', text);
          }
          return {
            data: { url: errorUrl.toString() } as unknown as T,
            status: res.status,
            ok: res.ok,
            url: res.url || errorUrl.toString(),
          };
        }
        throw parseError;
      }
    } catch (error) {
      if (error instanceof Error && !(error instanceof SyntaxError)) {
        this.#logger.error('CLIENT_FETCH_ERROR', {
          error,
          url,
        });
      }
      return undefined;
    }
  }

  async getProviders(url?: string, baseInit?: RequestInit) {
    return await this.#fetchData<
      Record<LiteralUnion<BuiltInProviderType>, ClientSafeProvider>
    >(url ?? `${this.apiBaseUrl}/auth/providers`, undefined, baseInit);
  }

  async getCsrfToken(url?: string, baseInit?: RequestInit) {
    const response = await this.#fetchData<{ csrfToken: string }>(
      url ?? `${this.apiBaseUrl}/auth/csrf`,
      undefined,
      baseInit
    );
    return response?.csrfToken;
  }

  async getSession(params?: GetSessionParams): Promise<NonErrorSession> {
    const {
      apiBaseUrl,
      baseUrl: effectiveBaseUrl,
      basePath: effectiveBasePath,
      requestInit,
    } = this.#resolveCallConfig({
      baseUrl: params?.baseUrl,
      basePath: params?.basePath,
      init: params?.init,
    });
    const hasCustomCallConfig =
      effectiveBaseUrl !== this.baseUrl ||
      effectiveBasePath !== this.state.basePath ||
      requestInit !== this.requestInit;

    if (!hasCustomCallConfig && this.status === State.SESSION) {
      return this.#inFlightSession ?? this.state.session ?? null;
    }

    const forceFetch =
      params?.event === 'storage' ||
      params?.event === 'poll' ||
      params?.event === 'timer';

    if (
      !hasCustomCallConfig &&
      !forceFetch &&
      this.state.session &&
      this.#isSessionCacheFresh()
    ) {
      return this.state.session;
    }

    if (!hasCustomCallConfig) {
      this.status = State.SESSION;
    }

    const isBackgroundRevalidation =
      this.state.session !== undefined ||
      params?.event === 'visibilitychange' ||
      params?.event === 'poll' ||
      params?.event === 'timer' ||
      params?.event === 'storage';

    const run = async (): Promise<NonErrorSession> => {
      try {
        if (!isBackgroundRevalidation) {
          this.state.loading = true;
        }

        const session = await this.#fetchData<NonErrorSession | undefined>(
          `${apiBaseUrl}/auth/session`,
          undefined,
          requestInit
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
        if (!hasCustomCallConfig) {
          this.status = null;
          this.#inFlightSession = null;
        }
        if (this.state.loading) {
          this.state.loading = false;
        }
      }
    };

    const promise = run();
    if (!hasCustomCallConfig) {
      this.#inFlightSession = promise;
    }
    return promise;
  }

  async refreshSession() {
    if (this.state.session === undefined) {
      this.state.loading = true;
    }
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
      init?: RequestInit;
    }
  ): Promise<R extends true ? undefined : SignOutResponse> {
    const {
      callbackUrl = getDefaultHref(),
      baseUrl,
      auth,
      fetchUrl,
      basePath,
      init,
      allowedOrigins,
    } = options ?? {};
    const {
      apiBaseUrl,
      baseUrl: effectiveBaseUrl,
      basePath: effectiveBasePath,
      requestInit,
    } = this.#resolveCallConfig({
      baseUrl,
      basePath,
      auth,
      init,
    });
    const resolvedAllowedOrigins = this.#buildAllowedOrigins(
      effectiveBaseUrl,
      allowedOrigins
    );
    const safeCallbackUrl = sanitizeRedirectUrl(callbackUrl, {
      allowedOrigins: resolvedAllowedOrigins,
    });

    const csrfToken = await this.getCsrfToken(
      `${apiBaseUrl}/auth/csrf`,
      requestInit
    );
    if (!csrfToken) {
      this.#logger.error(
        'CLIENT_CSRF_ERROR',
        new Error('Failed to obtain CSRF token')
      );
      return undefined as R extends true ? undefined : SignOutResponse;
    }

    const baseFetch = fetchUrl ?? `${apiBaseUrl}/auth/signout`;
    const fetchOptions: RequestInit = {
      method: 'post',
      body: new URLSearchParams({
        csrfToken,
        callbackUrl: safeCallbackUrl,
        json: String(true),
      }),
    };
    const res = await this.#fetchFormData<SignOutResponse>(
      baseFetch,
      fetchOptions,
      requestInit
    );

    broadcast.post({ event: 'session', data: { trigger: 'signout' } });

    const shouldRedirect = options?.redirect ?? true;
    // in the case you are going x-origin, we don't want to trust the nile.callback-url, so we will redirect to safeCallbackUrl
    if (shouldRedirect && requestInit?.credentials === 'include') {
      navigateTo(safeCallbackUrl);
      return undefined as R extends true ? undefined : SignOutResponse;
    }
    if (shouldRedirect) {
      const url = sanitizeRedirectUrl(res?.data?.url ?? safeCallbackUrl, {
        allowedOrigins: resolvedAllowedOrigins,
      });
      navigateTo(url);
      return undefined as R extends true ? undefined : SignOutResponse;
    }

    await this.getSession({
      event: 'storage',
      broadcast: false,
      baseUrl: effectiveBaseUrl !== this.baseUrl ? effectiveBaseUrl : undefined,
      basePath:
        effectiveBasePath !== this.state.basePath
          ? effectiveBasePath
          : undefined,
      init: requestInit !== this.requestInit ? requestInit : undefined,
    });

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
      init?: RequestInit;
      fetchUrl?: string;
      resetUrl?: string;
      auth?: Authorizer | PartialAuthorizer;
    },
    authorizationParams?: SignInAuthorizationParams
  ): Promise<
    P extends RedirectableProviderType ? SignInResponse | undefined : undefined
  > {
    const {
      callbackUrl = getDefaultHref(),
      resetUrl = getDefaultHref(),
      providersUrl,
      csrfUrl,
      baseUrl,
      fetchUrl,
      init,
      auth,
      redirect = true,
      allowedOrigins,
      ...remaining
    } = options ?? {};

    const {
      apiBaseUrl,
      baseUrl: effectiveBaseUrl,
      basePath: effectiveBasePath,
      requestInit,
    } = this.#resolveCallConfig({
      baseUrl,
      auth,
      init,
    });
    const resolvedAllowedOrigins = this.#buildAllowedOrigins(
      effectiveBaseUrl,
      allowedOrigins
    );
    const safeCallbackUrl = sanitizeRedirectUrl(callbackUrl, {
      allowedOrigins: resolvedAllowedOrigins,
    });
    const safeResetUrl = sanitizeRedirectUrl(resetUrl, {
      allowedOrigins: resolvedAllowedOrigins,
    });

    const providers = await this.getProviders(
      providersUrl ?? `${apiBaseUrl}/auth/providers`,
      requestInit
    );

    if (!providers) {
      return { error: 'No providers enabled' } as any;
    }
    if (!provider || !(provider in providers)) {
      return { error: `Provider ${provider} not enabled` } as any;
    }

    const isCredentials = providers[provider].type === 'credentials';
    const isEmail = providers[provider].type === 'email';
    const isSupportingReturn = isCredentials || isEmail;

    const csrfToken = await this.getCsrfToken(
      csrfUrl ?? `${apiBaseUrl}/auth/csrf`,
      requestInit
    );
    if (!csrfToken) {
      return {
        error: 'Failed to obtain CSRF token',
        status: 0,
        ok: false,
        url: null,
      } as any;
    }

    const baseFetch = `${apiBaseUrl}/auth`;
    const signInUrl =
      fetchUrl ??
      `${baseFetch}/${isCredentials ? 'callback' : 'signin'}/${provider}`;

    let _signInUrl = signInUrl;
    if (authorizationParams) {
      _signInUrl = appendSearchParams(
        signInUrl,
        new URLSearchParams(authorizationParams),
        apiBaseUrl
      );
    }

    const data = await this.#fetchFormData(
      _signInUrl,
      {
        method: 'post',
        body: new URLSearchParams({
          ...remaining,
          csrfToken,
          callbackUrl: safeCallbackUrl,
          json: String(true),
          resetUrl: safeResetUrl,
        }),
      },
      requestInit
    );
    if (
      data?.ok &&
      redirect &&
      requestInit?.credentials === 'include' &&
      isSupportingReturn
    ) {
      reloadPage();
      return;
    }

    // check for MFA stuff
    if (
      data?.status === 401 &&
      data.data != null &&
      typeof data.data === 'object' &&
      'scope' in data.data &&
      (redirect || !isSupportingReturn)
    ) {
      // if it's got an error, don't do anything.
      const error = extractErrorParam(data?.data?.url);

      if (!error) {
        const url = sanitizeRedirectUrl(data?.data?.url ?? safeCallbackUrl, {
          allowedOrigins: resolvedAllowedOrigins,
        });
        navigateTo(url);
        return;
      }
    }

    if (data?.ok && (redirect || !isSupportingReturn)) {
      const candidate = data?.data?.url ?? safeCallbackUrl;
      const url = sanitizeRedirectUrl(candidate, {
        allowExternalOrigin: !isSupportingReturn && Boolean(data?.data?.url),
        allowedOrigins: resolvedAllowedOrigins,
      });
      navigateTo(url);
      return;
    }

    const error = extractErrorParam(data?.data?.url);

    if (data?.ok) {
      await this.initialize();
      await this.getSession({
        event: 'storage',
        baseUrl:
          effectiveBaseUrl !== this.baseUrl ? effectiveBaseUrl : undefined,
        basePath:
          effectiveBasePath !== this.state.basePath
            ? effectiveBasePath
            : undefined,
        init: requestInit !== this.requestInit ? requestInit : undefined,
      });
    }
    const providerData =
      data?.data != null && typeof data.data === 'object'
        ? (data.data as Record<string, unknown>)
        : undefined;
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
    init?: RequestInit;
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
      callbackUrl = getDefaultHref(),
    } = options;

    const {
      apiBaseUrl,
      baseUrl: effectiveBaseUrl,
      basePath: effectiveBasePath,
      requestInit,
    } = this.#resolveCallConfig({
      baseUrl,
      auth,
      init,
    });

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

    const signUpUrl = appendSearchParams(
      fetchUrl ?? `${apiBaseUrl}/signup`,
      searchParams,
      apiBaseUrl
    );
    const data = await this.#fetchData(
      signUpUrl,
      {
        method: 'post',
        body: JSON.stringify({ email, password }),
      },
      requestInit
    );

    const error = extractErrorParam(data?.url);

    if (!error) {
      if (data) {
        await this.initialize();
        await this.getSession({
          event: 'storage',
          baseUrl:
            effectiveBaseUrl !== this.baseUrl ? effectiveBaseUrl : undefined,
          basePath:
            effectiveBasePath !== this.state.basePath
              ? effectiveBasePath
              : undefined,
          init: requestInit !== this.requestInit ? requestInit : undefined,
        });
      }
      const shouldRedirect = options?.redirect ?? true;
      if (shouldRedirect && requestInit?.credentials === 'include') {
        reloadPage();
        return;
      }

      if (shouldRedirect) {
        const url = sanitizeRedirectUrl(callbackUrl, {
          allowedOrigins: this.#buildAllowedOrigins(
            effectiveBaseUrl,
            (options as { allowedOrigins?: string[] })?.allowedOrigins
          ),
        });
        navigateTo(url);
      }
    }

    return {
      data,
      error,
    } as any;
  }

  async forgotPassword(options: {
    baseUrl?: string;
    init?: RequestInit;
    fetchUrl?: string;
    password: string;
    auth?: Authorizer | PartialAuthorizer;
    callbackUrl?: string;
    redirect?: boolean;
  }) {
    const { password, fetchUrl, redirect, callbackUrl = '/' } = options;

    const { apiBaseUrl, requestInit } = this.#resolveCallConfig(options);

    const resetPasswordUrl = fetchUrl ?? `${apiBaseUrl}/auth/reset-password`;

    const searchParams = new URLSearchParams();

    if (redirect === false) {
      searchParams.set('json', 'true');
    }
    const resetPasswordWithParams = appendSearchParams(
      resetPasswordUrl,
      searchParams,
      apiBaseUrl
    );

    const data = await this.#sendData(
      resetPasswordWithParams,
      {
        method: 'put',
        body: JSON.stringify({
          password,
          callbackUrl,
        }),
      },
      requestInit
    );
    if (!data?.ok) {
      throw new Error(await data?.clone().text());
    }
    return data;
  }

  async resetPassword(options: {
    baseUrl?: string;
    init?: RequestInit;
    fetchUrl?: string;
    email: string;
    password: string;
    auth?: Authorizer | PartialAuthorizer;
    callbackUrl?: string;
    redirect?: boolean;
  }) {
    const { password, fetchUrl, email, redirect, callbackUrl = '/' } = options;

    const { apiBaseUrl, requestInit } = this.#resolveCallConfig(options);

    const resetPasswordUrl = fetchUrl ?? `${apiBaseUrl}/auth/reset-password`;

    const searchParams = new URLSearchParams();

    if (redirect === false) {
      searchParams.set('json', 'true');
    }
    const resetPasswordWithParams = appendSearchParams(
      resetPasswordUrl,
      searchParams,
      apiBaseUrl
    );

    const data = await this.#sendData(
      resetPasswordWithParams,
      {
        method: 'post',
        body: JSON.stringify({
          email,
          password,
          redirectUrl: resetPasswordUrl,
          callbackUrl,
        }),
      },
      requestInit
    );
    if (!data?.ok) {
      throw new Error(await data?.clone().text());
    }
    if (redirect === false) {
      const json = await data?.json();
      const { url: urlWithParams } = json ?? {};
      if (!urlWithParams) {
        throw new Error('Missing reset password redirect URL');
      }
      const nextUrl = appendSearchParams(
        urlWithParams,
        { redirect: 'false' },
        apiBaseUrl
      );
      const step2 = await this.#sendData(nextUrl, undefined, requestInit);
      if (!step2?.ok) {
        throw new Error(
          (await step2?.clone().text?.()) ||
            `Reset password verification failed (${
              step2?.status ?? 'network error'
            })`
        );
      }

      const step3 = await this.#sendData(
        nextUrl,
        {
          method: password ? 'put' : 'post',
          body: JSON.stringify({ email, password }),
        },
        requestInit
      );
      if (!step3?.ok) {
        throw new Error(
          (await step3?.clone().text?.()) ||
            `Reset password update failed (${step3?.status ?? 'network error'})`
        );
      }
      return step3;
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
    const { apiBaseUrl, requestInit } = this.#resolveCallConfig(options);
    const overrideMethod = options?.init?.method;
    const baseMethod = token ? 'put' : 'post';
    const normalizedMethod = (overrideMethod ?? baseMethod).toLowerCase();

    const mfaUrl = fetchUrl ?? `${apiBaseUrl}/auth/mfa`;
    const init: RequestInit = {
      method: normalizedMethod,
    };
    if (normalizedMethod === 'put') {
      init.body = JSON.stringify({ token, scope, method, code });
    } else if (normalizedMethod === 'post') {
      init.body = JSON.stringify({ method, scope });
    }
    if (options?.remove) {
      init.method = 'delete';
    }
    const res = await this.#fetchData(mfaUrl, init, requestInit);
    return res;
  }

  #resolveCallConfig(params?: {
    baseUrl?: string;
    basePath?: string;
    auth?: Authorizer | PartialAuthorizer;
    init?: RequestInit;
  }): {
    apiBaseUrl: string;
    baseUrl: string;
    basePath: string;
    requestInit?: RequestInit;
  } {
    let effectiveBaseUrl = this.baseUrl;
    let effectiveBasePath = this.state.basePath;
    let effectiveInit: RequestInit | undefined = this.requestInit;

    // Apply auth object first, then explicit per-call overrides so callers win.
    if (params?.auth) {
      if (params.auth.requestInit) {
        effectiveInit = params.auth.requestInit;
      }
      if (params.auth.state?.baseUrl) {
        effectiveBaseUrl = normalizeBaseUrl(params.auth.state.baseUrl);
      }
      if (
        'basePath' in (params.auth.state ?? {}) &&
        typeof (params.auth.state as { basePath?: unknown }).basePath ===
          'string'
      ) {
        effectiveBasePath = parseBasePath(
          (params.auth.state as { basePath: string }).basePath
        );
      }
    }
    if (params?.basePath) {
      effectiveBasePath = parseBasePath(params.basePath);
    }
    if (params?.baseUrl) {
      effectiveBaseUrl = normalizeBaseUrl(params.baseUrl);
    }
    if (params?.init) {
      if (effectiveInit) {
        effectiveInit = {
          ...effectiveInit,
          ...params.init,
          headers: mergeHeaders(effectiveInit.headers, params.init.headers),
        };
      } else {
        effectiveInit = params.init;
      }
    }

    return {
      apiBaseUrl: `${effectiveBaseUrl}${effectiveBasePath}`,
      baseUrl: effectiveBaseUrl,
      basePath: effectiveBasePath,
      requestInit: effectiveInit,
    };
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

export function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim();
  if (!trimmed) {
    return '';
  }
  if (trimmed.startsWith('/')) {
    return trimmed.replace(/\/+$/, '');
  }
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    return cleanPath ? `${parsed.origin}${cleanPath}` : parsed.origin;
  } catch {
    return trimmed.replace(/\/+$/, '');
  }
}

export function parseBasePath(basePath?: string): string {
  if (!basePath) {
    return '/api';
  }
  if (/^https?:\/\//i.test(basePath)) {
    const pathname = new URL(basePath).pathname.replace(/\/+$/, '');
    return pathname || '/api';
  }
  const normalized = basePath.startsWith('/') ? basePath : `/${basePath}`;
  const trimmed = normalized.replace(/\/+$/, '');
  return trimmed || '/api';
}

export function parseUrl(url?: string): InternalUrl {
  const defaultUrl = new URL(`${getDefaultOrigin()}/api`);

  let parsed: URL;
  if (!url) {
    parsed = defaultUrl;
  } else if (url.startsWith('/')) {
    parsed = new URL(url, defaultUrl.origin);
  } else if (!/^https?:\/\//i.test(url)) {
    parsed = new URL(`https://${url}`);
  } else {
    parsed = new URL(url);
  }

  const path = (
    parsed.pathname === '/' ? defaultUrl.pathname : parsed.pathname
  ).replace(/\/+$/, '');

  const base = `${parsed.origin}${path}`;

  return {
    origin: parsed.origin,
    host: parsed.host,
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
