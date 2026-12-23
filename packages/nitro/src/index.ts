import { AsyncLocalStorage } from 'node:async_hooks';

import {
  EventHandlerRequest,
  getHeaders,
  getRequestURL,
  H3Event,
  readRawBody,
  sendWebResponse,
} from 'h3';
import {
  ctx as serverCtx,
  HEADER_ORIGIN,
  type CTX,
  type Extension,
  type Server,
} from '@niledatabase/server';

export type withNitro = Omit<Server, 'handlers'> & {
  handlers: (event: H3Event) => Promise<unknown>;
};

const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'DELETE'] as const);
type AllowedMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

const METHODS_WITH_BODY = new Set<AllowedMethod>(['POST', 'PUT', 'DELETE']);
const NULL_BODY_STATUSES = new Set([204, 205, 304]);
const STRIP_RESPONSE_HEADERS = new Set([
  'content-encoding',
  'content-length',
  'transfer-encoding',
]);

const nitroEventStore = new AsyncLocalStorage<H3Event>();

export function withNitroContext<T>(event: H3Event, fn: () => T): T {
  const params = event.context?.params as Record<string, string> | undefined;
  return serverCtx.run(
    {
      headers: buildRequestHeaders(event),
      ...(params?.tenantId ? { tenantId: params.tenantId } : {}),
    },
    () => nitroEventStore.run(event, fn)
  );
}

function buildRequestHeaders(event: H3Event): Headers {
  const headers = new Headers();
  const rawHeaders = getHeaders(event);
  if (!rawHeaders) {
    return headers;
  }
  for (const [key, value] of Object.entries(rawHeaders)) {
    if (value === undefined) {
      continue;
    }
    const lower = key.toLowerCase();
    if (
      lower === 'content-length' ||
      lower === 'transfer-encoding' ||
      lower === HEADER_ORIGIN
    ) {
      continue;
    }
    headers.set(lower, Array.isArray(value) ? value.join(', ') : String(value));
  }
  return headers;
}

function sanitizeResponse(res: Response): Response {
  const headers = new Headers();
  res.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower === 'set-cookie' || STRIP_RESPONSE_HEADERS.has(lower)) {
      return;
    }
    headers.append(key, value);
  });

  const setCookies = res.headers.getSetCookie?.();
  if (setCookies && setCookies.length > 0) {
    for (const cookie of setCookies) {
      headers.append('set-cookie', cookie);
    }
  } else {
    const fallbackCookie = res.headers.get('set-cookie');
    if (fallbackCookie) {
      headers.append('set-cookie', fallbackCookie);
    }
  }

  return new Response(NULL_BODY_STATUSES.has(res.status) ? null : res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

export const nitro: Extension = () => ({
  id: 'nitro',
  withContext: async (ctx: CTX) => {
    const event = nitroEventStore.getStore();
    if (!event) {
      return;
    }
    const headers = buildRequestHeaders(event);
    const params = event.context?.params as Record<string, string> | undefined;
    ctx.set({
      headers,
      ...(params?.tenantId ? { tenantId: params.tenantId } : {}),
    });
  },
  replace: {
    handlers: (baseHandlers) => {
      return async (event: H3Event<EventHandlerRequest>) => {
        try {
          const method = (
            event.method ||
            event.node?.req?.method ||
            'GET'
          ).toUpperCase();
          if (!ALLOWED_METHODS.has(method as AllowedMethod)) {
            return sendWebResponse(
              event,
              new Response('Method Not Allowed', { status: 405 })
            );
          }

          const allowedMethod = method as AllowedMethod;
          const url = getRequestURL(event);
          const headers = buildRequestHeaders(event);

          const requestInit: RequestInit = {
            method: allowedMethod,
            headers,
          };

          if (METHODS_WITH_BODY.has(allowedMethod)) {
            const rawBody = await readRawBody(event, false);
            if (rawBody !== undefined && rawBody.length > 0) {
              requestInit.body = new Uint8Array(rawBody);
            }
          }

          const request = new Request(url, requestInit);

          const res = await withNitroContext(event, () =>
            baseHandlers[allowedMethod](request)
          );

          if (res instanceof Response) {
            return sendWebResponse(event, sanitizeResponse(res));
          }

          return sendWebResponse(event, new Response(null, { status: 404 }));
        } catch (e) {
          const message = e instanceof Error ? e.message : 'The request failed';
          return sendWebResponse(
            event,
            new Response(JSON.stringify({ message }), {
              status: 500,
              headers: { 'content-type': 'application/json' },
            })
          );
        }
      };
    },
  },
});
