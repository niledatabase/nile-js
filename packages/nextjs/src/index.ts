import {
  parseCallback,
  parseResetToken,
  parseToken,
  TENANT_COOKIE,
} from '@niledatabase/server';
import type { CTX, CTXHandlerType, Extension } from '@niledatabase/server';

async function nextJsHeaders({ set }: CTX) {
  try {
    const { cookies, headers } = await import('next/headers');
    const headersHelper = await headers();
    const cooks = await cookies();
    const tenantCookie = cooks.get(TENANT_COOKIE);
    set({
      headers: new Headers(headersHelper),
      tenantId: tenantCookie?.value || undefined,
    });
  } catch {
    // Gracefully no-op outside a Next.js request scope (e.g., SSG, builds, scripts, or tests).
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
  withContext: CTXHandlerType;
};
