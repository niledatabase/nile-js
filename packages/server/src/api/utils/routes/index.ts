import { Routes } from '../../types';
import { Config } from '../../../utils/Config';
import { isUUID as isValidUUID } from '../../../utils/uuid';

export const DEFAULT_PREFIX = '/api';

const PROVIDER_SLUG_REGEX = /^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/i;

export function isValidProviderSlug(value: string | null | undefined): boolean {
  return (
    typeof value === 'string' &&
    PROVIDER_SLUG_REGEX.test(value) &&
    !value.includes('..')
  );
}

export enum DefaultNileAuthRoutes {
  SIGNUP = '/signup',
  TENANTS = '/tenants',
  TENANT = '/tenants/{tenantId}',
  USER_TENANTS = '/users/{userId}/tenants',
  TENANT_USER = '/tenants/{tenantId}/users/{userId}',
  TENANT_USERS = '/tenants/{tenantId}/users',
  USER = '/users/{userId}',
  USERS = '/users',
  ME = '/me',
  INVITES = '/tenants/{tenantId}/invites',
  INVITE = '/tenants/{tenantId}/invite',
}

export enum NileAuthRoutes {
  CSRF = '/auth/csrf',
  PROVIDERS = '/auth/providers',
  SESSION = '/auth/session',
  SIGNIN = '/auth/signin',
  CALLBACK = '/auth/callback',
  SIGNOUT = '/auth/signout',
  PASSWORD_RESET = '/auth/reset-password',
  VERIFY_EMAIL = '/auth/verify-email',
  MULTI_FACTOR = '/auth/mfa',
}

// these map to the developer app
export const appRoutes = (prefix = DEFAULT_PREFIX): Routes => ({
  SIGNIN: `${prefix}${NileAuthRoutes.SIGNIN}`,
  PROVIDERS: `${prefix}${NileAuthRoutes.PROVIDERS}`,
  SESSION: `${prefix}${NileAuthRoutes.SESSION}`,
  CSRF: `${prefix}${NileAuthRoutes.CSRF}`,
  CALLBACK: `${prefix}${NileAuthRoutes.CALLBACK}`,
  SIGNOUT: `${prefix}${NileAuthRoutes.SIGNOUT}`,
  MULTI_FACTOR: `${prefix}${NileAuthRoutes.MULTI_FACTOR}`,
  ERROR: `${prefix}/auth/error`,
  VERIFY_REQUEST: `${prefix}/auth/verify-request`,
  VERIFY_EMAIL: `${prefix}${NileAuthRoutes.VERIFY_EMAIL}`,
  PASSWORD_RESET: `${prefix}${NileAuthRoutes.PASSWORD_RESET}`,
  ME: `${prefix}${DefaultNileAuthRoutes.ME}`,
  USER: `${prefix}${DefaultNileAuthRoutes.USER}`,
  USERS: `${prefix}${DefaultNileAuthRoutes.USERS}`,
  USER_TENANTS: `${prefix}${DefaultNileAuthRoutes.USER_TENANTS}`,
  TENANTS: `${prefix}${DefaultNileAuthRoutes.TENANTS}`,
  TENANT: `${prefix}${DefaultNileAuthRoutes.TENANT}`,
  TENANT_USER: `${prefix}${DefaultNileAuthRoutes.TENANT_USER}`,
  TENANT_USERS: `${prefix}${DefaultNileAuthRoutes.TENANT_USERS}`,
  SIGNUP: `${prefix}${DefaultNileAuthRoutes.SIGNUP}`,
  INVITES: `${prefix}${DefaultNileAuthRoutes.INVITES}`,
  INVITE: `${prefix}${DefaultNileAuthRoutes.INVITE}`,
  LOG: `${prefix}/_log`,
});

// these map to nile-auth
export const apiRoutes = (apiUrl: string) => ({
  ME: makeRestUrl(apiUrl, '/me'),
  USERS: (qp: { tenantId?: null | string; newTenantName?: null | string }) =>
    makeRestUrl(apiUrl, '/users', qp),
  USER: (userId: string) =>
    makeRestUrl(apiUrl, `/users/${encodeURIComponent(userId)}`),
  TENANTS: makeRestUrl(apiUrl, '/tenants'),
  TENANT: (tenantId: string) =>
    makeRestUrl(apiUrl, `/tenants/${encodeURIComponent(tenantId)}`),
  SIGNUP: makeRestUrl(apiUrl, '/signup'),
  TENANT_USERS: (tenantId: string) =>
    makeRestUrl(apiUrl, `/tenants/${encodeURIComponent(tenantId)}/users`),
  INVITES: (tenantId: string) =>
    makeRestUrl(apiUrl, `/tenants/${encodeURIComponent(tenantId)}/invites`),
  INVITE: (tenantId: string) =>
    makeRestUrl(apiUrl, `/tenants/${encodeURIComponent(tenantId)}/invite`),
  TENANT_USER: (tenantId: string, userId: string) =>
    makeRestUrl(
      apiUrl,
      `/tenants/${encodeURIComponent(tenantId)}/users/${encodeURIComponent(
        userId
      )}`
    ),
  USER_TENANTS: (userId: string) =>
    makeRestUrl(apiUrl, `/users/${encodeURIComponent(userId)}/tenants`),
});
type ApiRouteMap = ReturnType<typeof apiRoutes>;
export type ApiRouteKeys = keyof ApiRouteMap;
export type ApiRoutePaths = ApiRouteMap[ApiRouteKeys];

// these map to nile-auth
export const proxyRoutes = (config: string) => ({
  SIGNIN: makeRestUrl(config, NileAuthRoutes.SIGNIN),
  PROVIDERS: makeRestUrl(config, NileAuthRoutes.PROVIDERS),
  SESSION: makeRestUrl(config, NileAuthRoutes.SESSION),
  CSRF: makeRestUrl(config, NileAuthRoutes.CSRF),
  CALLBACK: makeRestUrl(config, NileAuthRoutes.CALLBACK),
  SIGNOUT: makeRestUrl(config, NileAuthRoutes.SIGNOUT),
  ERROR: makeRestUrl(config, '/auth/error'),
  VERIFY_REQUEST: makeRestUrl(config, '/auth/verify-request'),
  PASSWORD_RESET: makeRestUrl(config, NileAuthRoutes.PASSWORD_RESET),
  VERIFY_EMAIL: makeRestUrl(config, NileAuthRoutes.VERIFY_EMAIL),
  MULTI_FACTOR: makeRestUrl(config, NileAuthRoutes.MULTI_FACTOR),
});
type ProxyRouteMap = ReturnType<typeof proxyRoutes>;
export type ProxyKeys = keyof ProxyRouteMap;
export type ProxyPaths = ProxyRouteMap[ProxyKeys];

function filterNullUndefined(
  obj?: Record<string, string | null>
): { [k: string]: string | null } | undefined {
  if (!obj) {
    return undefined;
  }
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([, value]) => value !== null && value !== undefined
    )
  );
}

export function makeRestUrl(
  apiUrl: string,
  path: string,
  qp?: Record<string, string | null>
) {
  const url = apiUrl || process.env.NILEDB_API_URL;
  if (!url) {
    throw new Error(
      'An API url is required. Set it via NILEDB_API_URL. Was auto configuration run?'
    );
  }
  const params = new URLSearchParams(
    filterNullUndefined(qp) as Record<string, string>
  );
  const strParams = params.toString();
  const base = url.replace(/\/+$/, '');
  const cleanPath = path.replace(/^\/+/, '');
  return `${base}/${cleanPath}${strParams ? `?${strParams}` : ''}`;
}

function normalizePathname(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function urlMatches(requestUrl: string, route: string): boolean {
  const url = new URL(requestUrl);
  const path = normalizePathname(url.pathname);
  const target = normalizePathname(route);
  if (target === '/') {
    return path === '/';
  }
  return path === target || path.startsWith(`${target}/`);
}

export function matchRoutePattern(
  requestUrl: string,
  pattern: string
): boolean {
  const url = new URL(requestUrl);
  const pathSegments = normalizePathname(url.pathname)
    .split('/')
    .filter(Boolean);
  const patternSegments = normalizePathname(pattern).split('/').filter(Boolean);

  if (pathSegments.length !== patternSegments.length) {
    return false;
  }

  for (let i = 0; i < patternSegments.length; i++) {
    const expected = patternSegments[i];
    const actual = pathSegments[i];
    if (expected.startsWith('{') && expected.endsWith('}')) {
      if (!actual) {
        return false;
      }
      continue;
    }
    if (actual !== expected) {
      return false;
    }
  }
  return true;
}
export function prefixAppRoute(config: Config) {
  return `${config.serverOrigin}${config.routePrefix}`;
}

export function isUUID(value: string | null | undefined): value is string {
  return isValidUUID(value);
}
