import {
  HEADER_ORIGIN,
  parseCallback,
  parseResetToken,
  parseToken,
  TENANT_COOKIE,
} from '@niledatabase/server';
import type { CTX, CTXHandlerType, Extension } from '@niledatabase/server';

function isNextInternalError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) {
    return false;
  }
  const record = err as {
    digest?: unknown;
    code?: unknown;
    $$typeof?: unknown;
    cause?: unknown;
  };
  if (record.code === 'NEXT_STATIC_GEN_BAILOUT') {
    return true;
  }
  if (typeof record.digest === 'string') {
    if (
      record.digest === 'DYNAMIC_SERVER_USAGE' ||
      record.digest === 'BAILOUT_TO_CLIENT_SIDE_RENDERING' ||
      record.digest === 'HANGING_PROMISE_REJECTION' ||
      record.digest.startsWith('NEXT_')
    ) {
      return true;
    }
  }
  if (record.$$typeof === Symbol.for('react.postpone')) {
    return true;
  }
  if ('cause' in record && record.cause) {
    return isNextInternalError(record.cause);
  }
  return false;
}

function isOutsideNextRequestScopeError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) {
    return false;
  }
  const record = err as { code?: unknown; message?: unknown };
  if (
    record.code === 'MODULE_NOT_FOUND' ||
    record.code === 'ERR_MODULE_NOT_FOUND'
  ) {
    return true;
  }
  if (typeof record.message === 'string') {
    return /outside a request scope|requestAsyncStorage|Cannot find module ['"]next\/headers['"]/i.test(
      record.message
    );
  }
  return false;
}

async function nextJsHeaders({ set }: CTX) {
  try {
    const { cookies, headers } = await import('next/headers');
    const headersHelper = await headers();
    const cooks = await cookies();
    const incomingHeaders = new Headers(headersHelper);
    // Strip untrusted client-supplied nile-origin header before storing into ALS
    incomingHeaders.delete(HEADER_ORIGIN);
    const tenantCookie =
      cooks.get(TENANT_COOKIE) ?? cooks.get(`__Secure-${TENANT_COOKIE}`);
    if (tenantCookie?.value) {
      set({
        headers: incomingHeaders,
        tenantId: tenantCookie.value,
      });
    } else {
      set({
        headers: incomingHeaders,
      });
    }
  } catch (err) {
    // Re-throw Next.js dynamic rendering, static bailout, cache, after(), and
    // generateStaticParams errors; only no-op outside a Next.js request scope
    // (e.g. standalone scripts, cron jobs, or unit tests without next/headers).
    if (isNextInternalError(err) || !isOutsideNextRequestScopeError(err)) {
      throw err;
    }
  }
}

const nextJs: Extension = () => {
  return {
    id: 'next-js-cookies',
    // be sure any server side request gets the headers automatically
    withContext: async (ctx: CTX) => {
      await nextJsHeaders(ctx);
    },
    // after the response, be sure additional calls have the correct cookies
    onResponse: async ({ response }, ctx: CTX) => {
      const resHeaders = response?.headers;
      if (!resHeaders) {
        return;
      }
      // Only propagate response cookies when inside an active request context;
      // direct route handlers return the Response directly to the client.
      if (ctx.get() !== ctx.get()) {
        return;
      }
      const token = parseToken(resHeaders);
      const reset = parseResetToken(resHeaders);
      const callback = parseCallback(resHeaders);
      const cookie = [token, reset, callback].filter(Boolean).join('; ');
      if (cookie.length) {
        ctx.set({
          headers: new Headers({ cookie }),
        });
      }
    },
  };
};

export { nextJs };

export type Handlers<T = Response> = {
  GET: (req: Request) => Promise<T>;
  POST: (req: Request) => Promise<T>;
  DELETE: (req: Request) => Promise<T>;
  PUT: (req: Request) => Promise<T>;
  withContext?: CTXHandlerType;
};
