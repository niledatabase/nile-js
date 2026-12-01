import { AsyncLocalStorage } from 'node:async_hooks';
import { IncomingHttpHeaders } from 'http';

import {
  ctx as serverCtx,
  CTX,
  ExtensionState,
  Server,
  Extension,
  PartialContext,
} from '@niledatabase/server';
import type {
  Request as ExpressRequest,
  Response as ExpressResponse,
  NextFunction,
  Express,
} from 'express';

export function cleaner(val: string) {
  return val.replaceAll(/\{([^}]+)\}/g, ':$1');
}

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'content-length',
]);

const RESPONSE_STRIP_HEADERS = new Set([
  'content-encoding',
  'content-length',
  'transfer-encoding',
]);

const METHODS_WITH_BODY = new Set(['POST', 'PUT', 'DELETE']);
const NULL_BODY_STATUSES = new Set([204, 205, 304]);

const contextStore = new AsyncLocalStorage<Map<string, PartialContext>>();

const express = (
  app: Express
): Extension<[ExpressRequest, ExpressResponse, NextFunction]> => {
  let instance: Server;

  return () => ({
    id: 'express',

    withContext: async (ctx: CTX) => {
      const stored = contextStore.getStore()?.get('context');
      if (stored) {
        ctx.set({
          headers: stored.headers ? new Headers(stored.headers) : new Headers(),
          tenantId: stored.tenantId,
          userId: stored.userId,
        });
      }
    },

    onConfigure: (server: Server) => {
      instance = server;
      const { debug } = instance.logger('[EXTENSION][express]');
      const { paths: rawPaths } = instance;
      const paths = {
        get: rawPaths.get.map(cleaner),
        post: rawPaths.post.map(cleaner),
        put: rawPaths.put.map(cleaner),
        delete: rawPaths.delete.map(cleaner),
      };
      debug(`paths configured ${JSON.stringify(paths)}`);
      instance.paths = paths;

      if (app) {
        debug('initializing express extension with middleware');

        app.use(
          (req: ExpressRequest, _res: ExpressResponse, next: NextFunction) => {
            const headers = new Headers(normalizeHeaders(req.headers));
            const store = new Map<string, PartialContext>();
            store.set('context', {
              tenantId: undefined,
              userId: undefined,
              headers,
            });
            serverCtx.run(
              {
                headers: new Headers(headers),
                tenantId: undefined,
                userId: undefined,
              },
              () => contextStore.run(store, () => next())
            );
          }
        );

        app.param(
          'tenantId',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (req: any, _res: any, next: any, tenantId: string) => {
            debug(`tenantId param set: ${tenantId}`);
            const headers = new Headers(normalizeHeaders(req.headers));
            const store = contextStore.getStore();
            if (store) {
              const prev = store.get('context');
              store.set('context', {
                ...prev,
                tenantId,
                headers,
              });
            }
            serverCtx.set({
              tenantId,
              headers: new Headers(headers),
            });
            next();
          }
        );

        debug('routes configured');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const handlers = instance.handlers as any;
        app.get(paths.get, handlers.GET);
        app.post(paths.post, handlers.POST);
        app.put(paths.put, handlers.PUT);
        app.delete(paths.delete, handlers.DELETE);
      }
    },

    onHandleRequest: async (
      params?: [ExpressRequest, ExpressResponse, NextFunction]
    ) => {
      if (!instance || !params) {
        return;
      }
      const [req, res, next] = params;

      // Internal server SDK calls pass a Fetch Request directly — bypass Express translation
      if (req instanceof Request) {
        return;
      }

      const { error, debug } = instance.logger('[EXTENSION][express]');
      debug('handling response');

      let reqUrl = '';
      const method = (req.method || 'GET').toUpperCase();
      try {
        reqUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
      } catch {
        // handled below
      }

      try {
        new URL(reqUrl);
      } catch {
        throw new Error('Invalid URL — are you running Express?');
      }

      const normalizedHeaders = normalizeHeaders(req.headers, true);
      const requestHeaders = new Headers(normalizedHeaders);
      const init: RequestInit = { method, headers: requestHeaders };

      if (METHODS_WITH_BODY.has(method)) {
        const body = await extractRequestBody(req, requestHeaders);
        if (body !== undefined) {
          init.body = body;
        }
      }

      const proxyRequest = new Request(reqUrl, init);
      debug(`[${method}] proxy: ${reqUrl}`);

      let response: Response;
      const context: PartialContext = {
        headers: new Headers(normalizeHeaders(req.headers)),
        tenantId: req.params?.tenantId || undefined,
      };
      try {
        response = await instance.withContext(context, async (ctx) => {
          return (await ctx.handlers[
            method as 'GET' | 'POST' | 'PUT' | 'DELETE'
          ](proxyRequest, { disableExtensions: ['express'] })) as Response;
        });
      } catch (e) {
        error(e);
        if (typeof next === 'function') {
          return next(e);
        }
        throw e;
      }

      if (!res) {
        return response;
      }

      const newHeaders: Record<string, string | string[]> = {};
      response.headers.forEach((value, key) => {
        const lower = key.toLowerCase();
        if (lower === 'set-cookie' || RESPONSE_STRIP_HEADERS.has(lower)) {
          return;
        }
        if (newHeaders[key]) {
          const prev = newHeaders[key];
          newHeaders[key] = Array.isArray(prev)
            ? [...prev, value]
            : [prev, value];
        } else {
          newHeaders[key] = value;
        }
      });

      const setCookies = response.headers.getSetCookie?.();
      if (setCookies && setCookies.length > 0) {
        newHeaders['set-cookie'] = setCookies;
      } else {
        const fallbackCookie = response.headers.get('set-cookie');
        if (fallbackCookie) {
          newHeaders['set-cookie'] = fallbackCookie;
        }
      }

      if (!res.headersSent) {
        debug('sending response');
        res.status(response.status).set(newHeaders);
        if (NULL_BODY_STATUSES.has(response.status)) {
          if (typeof res.end === 'function') {
            res.end();
          } else {
            res.send('');
          }
        } else {
          let body: unknown;
          try {
            body = await response.clone().json();
          } catch {
            body = await response.text();
          }
          typeof body === 'string' ? res.send(body) : res.json(body ?? {});
        }
      }

      return ExtensionState.onHandleRequest;
    },
  });
};
export { express };

async function extractRequestBody(
  req: ExpressRequest,
  headers: Headers
): Promise<BodyInit | undefined> {
  const { body } = req;

  if (typeof body === 'string') {
    return body;
  }
  if (Buffer.isBuffer(body)) {
    return new Uint8Array(body);
  }
  if (body instanceof Uint8Array) {
    return body;
  }

  // Express 4's express.json() initializes `req.body = {}` even when it skips
  // non-JSON content types (like application/x-www-form-urlencoded), leaving
  // the raw HTTP stream unconsumed and `req._body` falsy. Read the stream first
  // in that case instead of serializing `{}`.
  const isUnparsedStream =
    typeof req.on === 'function' &&
    typeof req[Symbol.asyncIterator] === 'function' &&
    req.readable &&
    !req.readableEnded &&
    !(req as { _body?: boolean })._body;

  const isEmptyPlainObject =
    body !== null &&
    typeof body === 'object' &&
    !Array.isArray(body) &&
    Object.keys(body).length === 0;

  if (isUnparsedStream && (body === undefined || isEmptyPlainObject)) {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    if (chunks.length > 0) {
      return new Uint8Array(Buffer.concat(chunks));
    }
  }

  if (body !== undefined && body !== null) {
    const contentType = headers.get('content-type')?.toLowerCase() ?? '';
    if (
      contentType.includes('application/x-www-form-urlencoded') &&
      typeof body === 'object'
    ) {
      const params = new URLSearchParams();
      for (const [k, v] of Object.entries(body as Record<string, unknown>)) {
        if (v !== undefined && v !== null) {
          params.append(k, String(v));
        }
      }
      return params.toString();
    }
    return JSON.stringify(body);
  }

  return undefined;
}

function normalizeHeaders(
  headers?: IncomingHttpHeaders,
  excludeHopByHop = false
): Record<string, string> {
  const normalized: Record<string, string> = {};
  if (!headers) {
    return normalized;
  }
  for (const [key, value] of Object.entries(headers)) {
    if (value === undefined) {
      continue;
    }
    if (excludeHopByHop && HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
      continue;
    }
    if (typeof value === 'string') {
      normalized[key] = value;
    } else if (Array.isArray(value)) {
      normalized[key] = value.join(', ');
    }
  }
  return normalized;
}
