import { Server } from '../../../Server';
import {
  Context,
  ContextReturn,
  CTXHandlerType,
  NileConfig,
  RouteReturn,
} from '../../../types';
import { Config } from '../../../utils/Config';
import { HEADER_ORIGIN, TENANT_COOKIE } from '../../../utils/constants';
import getter from '../GET';
import poster from '../POST';
import deleter from '../DELETE';
import puter from '../PUT';

export type SpawnScopedServerFn = (
  scopedContext: Context,
  options?: { origin?: string }
) => Server;

export function handlersWithContext(
  config: Config,
  spawnScoped?: SpawnScopedServerFn
): CTXHandlerType {
  const GET = getter(config.routes, config);
  const POST = poster(config.routes, config);
  const DELETE = deleter(config.routes, config);
  const PUT = puter(config.routes, config);

  const createRequestServer = (response: RouteReturn, req: Request): Server => {
    if (spawnScoped) {
      const { context, origin } = buildScopedContext(response, config, req);
      return spawnScoped(context, { origin });
    }
    const updatedConfig = updateConfig(response, config, req);
    return new Server(updatedConfig);
  };

  return {
    GET: async <T = Response>(req: Request): Promise<ContextReturn<T>> => {
      const response = await GET(req);
      return {
        response: response as T,
        nile: createRequestServer(response, req),
      };
    },
    POST: async <T = Response>(req: Request): Promise<ContextReturn<T>> => {
      const response = await POST(req);
      return {
        response: response as T,
        nile: createRequestServer(response, req),
      };
    },
    DELETE: async <T = Response>(req: Request): Promise<ContextReturn<T>> => {
      const response = await DELETE(req);
      return {
        response: response as T,
        nile: createRequestServer(response, req),
      };
    },
    PUT: async <T = Response>(req: Request): Promise<ContextReturn<T>> => {
      const response = await PUT(req);
      return {
        response: response as T,
        nile: createRequestServer(response, req),
      };
    },
  };
}

function parseCookieString(cookieHeader?: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!cookieHeader) {
    return map;
  }
  for (const part of cookieHeader.split(/;\s*/)) {
    if (!part) continue;
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const name = part.slice(0, eqIdx).trim();
    const value = part.slice(eqIdx + 1).trim();
    if (name) {
      map.set(name, value);
    }
  }
  return map;
}

function splitSetCookieEntries(entries: string[]): string[] {
  const result: string[] = [];
  for (const entry of entries) {
    // Split comma-joined Set-Cookie headers without breaking Expires=Wed, 21 Oct ...
    const parts = entry.split(/,\s*(?=[^;,\s]+=)/);
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed) {
        result.push(trimmed);
      }
    }
  }
  return result;
}

function getResponseSetCookies(response: Response): string[] {
  if (typeof response.headers?.getSetCookie === 'function') {
    const cookies = response.headers.getSetCookie();
    if (cookies.length > 0) {
      return splitSetCookieEntries(cookies);
    }
  }
  const collected: string[] = [];
  if (response.headers) {
    for (const [key, value] of response.headers) {
      if (key.toLowerCase() === 'set-cookie') {
        collected.push(value);
      }
    }
  }
  return splitSetCookieEntries(collected);
}

function resolveOrigin(
  response: RouteReturn,
  config: Config,
  req?: Request
): string | undefined {
  let origin: string | undefined = config.origin ?? undefined;
  if (!origin && req?.url) {
    try {
      origin = new URL(req.url).origin;
    } catch {
      // ignore invalid req.url
    }
  }
  if (!origin) {
    origin = config.serverOrigin ?? undefined;
  }

  if (response instanceof Response && response.status === 302) {
    const location = response.headers.get('location');
    if (location) {
      try {
        const base = origin || req?.url || 'http://localhost:3000';
        const urlLocation = new URL(location, base);
        if (
          urlLocation.protocol === 'http:' ||
          urlLocation.protocol === 'https:'
        ) {
          origin = urlLocation.origin;
        }
      } catch {
        // preserve existing origin if Location header is malformed
      }
    }
  }

  return origin;
}

const PRESERVED_REQUEST_HEADERS = [
  'host',
  'x-forwarded-proto',
  'x-forwarded-host',
  'forwarded',
  'authorization',
  TENANT_COOKIE,
  'nile.user-id',
];

function isExpiredCookieAttr(attr: string): boolean {
  const trimmed = attr.trim();
  const maxAgeMatch = trimmed.match(/^max-age\s*=\s*(-?\d+)$/i);
  if (maxAgeMatch) {
    return Number(maxAgeMatch[1]) <= 0;
  }
  const expiresMatch = trimmed.match(/^expires\s*=\s*(.+)$/i);
  if (expiresMatch) {
    const ts = Date.parse(expiresMatch[1].trim());
    if (!Number.isNaN(ts) && ts <= Date.now()) {
      return true;
    }
  }
  return false;
}

function buildMergedHeaders(
  response: RouteReturn,
  req?: Request,
  origin?: string
): { headers: Headers; tenantId?: string } {
  const cookieMap = parseCookieString(req?.headers?.get('cookie'));

  if (response instanceof Response) {
    const setCookies = getResponseSetCookies(response);
    for (const cookieStr of setCookies) {
      const [pair, ...attrs] = cookieStr.split(';');
      const eqIdx = pair.indexOf('=');
      if (eqIdx <= 0) continue;
      const name = pair.slice(0, eqIdx).trim();
      const value = pair.slice(eqIdx + 1).trim();
      const isClearing =
        value === '' || attrs.some((a) => isExpiredCookieAttr(a));
      if (isClearing) {
        cookieMap.delete(name);
      } else if (name) {
        cookieMap.set(name, value);
      }
    }
  }

  const headers = new Headers();
  if (req?.headers) {
    for (const headerName of PRESERVED_REQUEST_HEADERS) {
      const value = req.headers.get(headerName);
      if (value) {
        headers.set(headerName, value);
      }
    }
  }
  if (cookieMap.size > 0) {
    const serialized = Array.from(cookieMap.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
    headers.set('cookie', serialized);
  }
  if (origin) {
    headers.set(HEADER_ORIGIN, origin);
  }

  const tenantId =
    cookieMap.get(TENANT_COOKIE) ??
    cookieMap.get(`__Secure-${TENANT_COOKIE}`) ??
    req?.headers?.get(TENANT_COOKIE) ??
    undefined;
  return { headers, tenantId };
}

export function buildScopedContext(
  response: RouteReturn,
  config: Config,
  req?: Request
): { context: Context; origin?: string } {
  const origin = resolveOrigin(response, config, req);
  const { headers, tenantId } = buildMergedHeaders(response, req, origin);

  return {
    origin,
    context: {
      headers,
      tenantId: tenantId ?? config.context.tenantId,
      userId: config.context.userId,
    },
  };
}

export function updateConfig(
  response: RouteReturn,
  config: Config,
  req?: Request
): NileConfig {
  const { context, origin } = buildScopedContext(response, config, req);
  const hasCookies = Boolean(context.headers.get('cookie'));

  return {
    ...config,
    user: config.db?.user,
    password:
      typeof config.db?.password === 'string' ? config.db.password : undefined,
    databaseName: config.db?.database,
    origin,
    tenantId: context.tenantId ?? undefined,
    headers: hasCookies ? context.headers : undefined,
    useLastContext: true,
  };
}
