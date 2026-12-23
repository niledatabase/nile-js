import { ExtensionState } from '../../types';
import {
  HEADER_ORIGIN,
  HEADER_SECURE_COOKIES,
  TENANT_COOKIE,
} from '../../utils/constants';
import { Config } from '../../utils/Config';

import { DEFAULT_PREFIX } from './routes';
import { ctx } from './request-context';

const NULL_BODY_STATUSES = new Set([204, 205, 304]);

/**
 * WHATWG/Node `fetch()` automatically decompresses `res.body` while keeping
 * `content-encoding`, compressed `content-length`, and hop-by-hop
 * `transfer-encoding` on `res.headers`. Strip those stale headers before
 * returning the proxied `Response` so downstream servers/CDNs (Next.js,
 * Vercel, Express, Elysia, H3/Nitro, etc.) do not emit an uncompressed body
 * labeled with the upstream encoding (`ERR_CONTENT_DECODING_FAILED`).
 */
export function stripDecodedResponseHeaders(res: Response): Response {
  if (!(res instanceof Response) || res.status < 200 || res.status > 599) {
    return res;
  }

  const hasContentEncoding = res.headers.has('content-encoding');
  const hasTransferEncoding = res.headers.has('transfer-encoding');

  if (!hasContentEncoding && !hasTransferEncoding) {
    return res;
  }

  const headers = new Headers(res.headers);
  if (hasContentEncoding) {
    headers.delete('content-encoding');
    headers.delete('content-length');
  }
  if (hasTransferEncoding) {
    headers.delete('transfer-encoding');
  }

  return new Response(NULL_BODY_STATUSES.has(res.status) ? null : res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

export default async function request(
  url: string,
  _init: RequestInit & { request: Request },
  config: Config
) {
  const { debug, info, error } = config.logger('[REQUEST]');
  const { request, ...init } = _init;
  const requestUrl = new URL(request.url);
  const updatedHeaders = new Headers({});
  if (request.headers.get('cookie')) {
    updatedHeaders.set('cookie', String(request.headers.get('cookie')));
  }
  if (request.headers.get(TENANT_COOKIE)) {
    updatedHeaders.set(
      TENANT_COOKIE,
      String(request.headers.get(TENANT_COOKIE))
    );
  }
  // sets secure cookies for production
  if (config.secureCookies != null) {
    updatedHeaders.set(HEADER_SECURE_COOKIES, String(config.secureCookies));
  } else {
    updatedHeaders.set(
      HEADER_SECURE_COOKIES,
      process.env.NODE_ENV === 'production' ? 'true' : 'false'
    );
  }

  if (config.skipHostHeader !== true) {
    updatedHeaders.set('host', requestUrl.host);
  }

  if (config.callbackUrl) {
    const cbUrl = new URL(config.callbackUrl);
    debug(`Obtained origin from config.callbackUrl ${config.callbackUrl}`);
    updatedHeaders.set(HEADER_ORIGIN, cbUrl.origin);
    // this origin may be overridden, but when SDK requests are made, we want to ignore it
  } else if (config.origin) {
    debug(`Obtained origin from config.origin ${config.origin}`);
    updatedHeaders.set(HEADER_ORIGIN, config.origin);
  } else {
    // Never trust client-supplied nile-origin headers on incoming requests.
    // Honor server-side HEADER_ORIGIN from active ALS context (adapters strip
    // untrusted client nile-origin headers before storing into context), or
    // derive origin from validated forwarded/host headers or incoming request URL.
    const { headers } = ctx.get();
    const ctxOrigin = parseSafeOrigin(headers.get(HEADER_ORIGIN));
    if (ctxOrigin) {
      updatedHeaders.set(HEADER_ORIGIN, ctxOrigin);
      debug(`Obtained origin from server context header ${ctxOrigin}`);
    } else {
      const forwardedHost = headers
        .get('x-forwarded-host')
        ?.split(',')[0]
        ?.trim();
      const rawHost = headers.get('host')?.trim();
      const host =
        forwardedHost && isSafeHost(forwardedHost)
          ? forwardedHost
          : rawHost && isSafeHost(rawHost)
            ? rawHost
            : undefined;
      if (host) {
        const baseOrigin = `${getProtocolFromHeaders(headers, requestUrl)}://${host}`;
        const serverSideOrigin =
          config.routePrefix !== DEFAULT_PREFIX
            ? `${baseOrigin}${config.routePrefix}`
            : baseOrigin;
        updatedHeaders.set(HEADER_ORIGIN, serverSideOrigin);

        debug(`Obtained origin from server side headers ${serverSideOrigin}`);
      } else {
        const reqOrigin =
          config.routePrefix !== DEFAULT_PREFIX
            ? `${requestUrl.origin}${config.routePrefix}`
            : requestUrl.origin;

        updatedHeaders.set(HEADER_ORIGIN, reqOrigin);
        debug(`Obtained origin from request ${reqOrigin}`);
      }
    }
  }
  const params = { ...init };

  const lowerMethod = params.method?.toLowerCase();
  const bodyStream = _init.body ?? _init.request?.body ?? request.body;

  if (
    lowerMethod === 'post' ||
    lowerMethod === 'put' ||
    (lowerMethod === 'delete' && bodyStream != null)
  ) {
    try {
      let bodyText: string;

      if (bodyStream === request.body) {
        try {
          bodyText = await request.clone().text();
        } catch {
          bodyText = await new Response(bodyStream).text();
        }
      } else {
        bodyText = await new Response(bodyStream).text();
      }

      if (lowerMethod !== 'delete' || bodyText.length > 0) {
        updatedHeaders.set('content-type', 'application/json');
        // try to parse JSON, fallback to text if not
        try {
          params.body = JSON.stringify(JSON.parse(bodyText));
        } catch {
          updatedHeaders.set(
            'content-type',
            'application/x-www-form-urlencoded'
          );
          params.body = bodyText;
        }
      }
    } catch {
      error('Failed to parse request body');
    }
  }
  params.headers = updatedHeaders;
  const fullUrl = mergeQueryParams(url, requestUrl.searchParams);

  if (config.debug) {
    // something going on with `fetch` in nextjs, possibly other places
    // something going on with `fetch` in nextjs, possibly other places
    // hot-reloading does not always give back `set-cookie` from fetchCSRF
    // cURL seems to always do it (and in a real app, you don't have hot reloading),
    // so add a cache bypass to stop the annoying failure reloads that actually work
    params.headers.set('request-id', crypto.randomUUID());
    params.cache = 'no-store';
  }

  await config.extensionCtx?.runExtensions(
    ExtensionState.onRequest,
    config,
    params,
    _init
  );
  try {
    const fetchedRes: Response = await fetch(fullUrl, {
      ...params,
    }).catch((e) => {
      error('An error has occurred in the fetch', {
        message: e.message,
        stack: e.stack,
      });
      return new Response(
        'An unexpected (most likely configuration) problem has occurred',
        { status: 500 }
      );
    });
    const res = stripDecodedResponseHeaders(fetchedRes);
    info(`[${params.method ?? 'GET'}] ${fullUrl}`, {
      status: res?.status,
      statusText: res?.statusText,
    });
    const updatedRes =
      await config.extensionCtx?.runExtensions<Response | void>(
        ExtensionState.onResponse,
        config,
        { ...params, response: res }
      );

    if (updatedRes) {
      return updatedRes;
    }
    return res;
  } catch (e) {
    if (e instanceof Error) {
      error('An error has occurred in the fetch', {
        message: e.message,
        stack: e.stack,
      });
    }
    return new Response(
      'An unexpected (most likely configuration) problem has occurred',
      { status: 500 }
    );
  }
}

function mergeQueryParams(
  targetUrl: string,
  incomingParams: URLSearchParams
): string {
  if (!incomingParams || Array.from(incomingParams.keys()).length === 0) {
    return targetUrl;
  }
  try {
    const parsed = new URL(targetUrl);
    const existingKeys = new Set(parsed.searchParams.keys());
    incomingParams.forEach((value, key) => {
      if (!existingKeys.has(key)) {
        parsed.searchParams.append(key, value);
      }
    });
    return parsed.toString();
  } catch {
    const sep = targetUrl.includes('?') ? '&' : '?';
    return `${targetUrl}${sep}${incomingParams.toString()}`;
  }
}

function parseSafeOrigin(value: string | null): string | undefined {
  if (!value) {
    return undefined;
  }
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return undefined;
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    return cleanPath ? `${parsed.origin}${cleanPath}` : parsed.origin;
  } catch {
    return undefined;
  }
}

function isSafeHost(host: string): boolean {
  return (
    host.length > 0 &&
    !/[\s/@\\]/.test(host) &&
    // eslint-disable-next-line no-control-regex
    !/[\x00-\x1f\x7f]/.test(host)
  );
}

function getProtocolFromHeaders(
  headers: Headers | Record<string, string>,
  requestUrl?: URL
): 'http' | 'https' {
  const get = (key: string) =>
    headers instanceof Headers ? headers.get(key) : headers[key.toLowerCase()];

  // Check x-forwarded-proto (take first hop only and strictly validate)
  const xfp = get('x-forwarded-proto');
  if (xfp) {
    const firstProto = xfp.split(',')[0].trim().toLowerCase();
    if (firstProto === 'http' || firstProto === 'https') {
      return firstProto;
    }
  }

  // Check Forwarded header
  const forwarded = get('forwarded');
  if (forwarded) {
    const match = forwarded.match(/proto=(https?)(?:[;,\s]|$)/i);
    if (match) {
      const proto = match[1].toLowerCase();
      if (proto === 'http' || proto === 'https') {
        return proto;
      }
    }
  }

  // Check incoming request URL protocol (handles direct-TLS OAuth GET callbacks without Referer)
  if (requestUrl?.protocol === 'https:') {
    return 'https';
  }

  // Check referer or origin
  const ref = get('referer') || get('origin');
  if (ref) {
    try {
      const parsed = new URL(ref);
      if (parsed.protocol === 'https:') {
        return 'https';
      }
    } catch {
      // ignore malformed referer/origin
    }
  }

  return 'http'; // fallback
}
