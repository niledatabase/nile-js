import { Elysia, Context } from 'elysia';
import { HEADER_ORIGIN, type Server } from '@niledatabase/server';

const cleaner = (val: string) => val.replaceAll(/\{([^}]+)\}/g, ':$1');

const instanceSeeds = new WeakMap<object, string>();
let seedCounter = 0;

function getPluginSeed(nile: object): string {
  let seed = instanceSeeds.get(nile);
  if (!seed) {
    seedCounter += 1;
    seed = `nile-${seedCounter}`;
    instanceSeeds.set(nile, seed);
  }
  return seed;
}

function sanitizeIncomingHeaders(headers: Headers): Headers {
  const sanitized = new Headers(headers);
  sanitized.delete(HEADER_ORIGIN);
  return sanitized;
}

function reconstructRequestIfConsumed(
  request: Request,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  parsedBody: unknown
): Request {
  if (!request.bodyUsed || method === 'GET') {
    return request;
  }

  const headers = new Headers(request.headers);
  headers.delete('content-length');
  let body: BodyInit | undefined;

  if (parsedBody !== undefined && parsedBody !== null) {
    if (
      typeof parsedBody === 'string' ||
      parsedBody instanceof Uint8Array ||
      parsedBody instanceof ArrayBuffer
    ) {
      body = parsedBody as BodyInit;
    } else {
      const contentType = headers.get('content-type')?.toLowerCase() ?? '';
      if (
        contentType.includes('application/x-www-form-urlencoded') &&
        typeof parsedBody === 'object'
      ) {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(
          parsedBody as Record<string, unknown>
        )) {
          if (Array.isArray(v)) {
            for (const item of v) {
              if (item !== undefined && item !== null) {
                params.append(k, String(item));
              }
            }
          } else if (v !== undefined && v !== null) {
            params.append(k, String(v));
          }
        }
        body = params.toString();
      } else {
        body = JSON.stringify(parsedBody);
      }
    }
  }

  return new Request(request.url, {
    method,
    headers,
    body,
  });
}

// Keep the exported return type to Elysia's stable 2-parameter generic form so
// consumers on Elysia 1.0–1.4+ do not hit version-specific internal type errors.
export type NileElysiaPlugin<S extends Server> = Elysia<
  '',
  {
    decorator: { nile: S };
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    store: {};
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    derive: {};
    resolve: { readonly nile: S };
  }
>;

export const nilePlugin = <S extends Server>(nile: S): NileElysiaPlugin<S> => {
  if (!nile) {
    throw new Error('Nile instance is required. usage: nile(myNile)');
  }

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  if (typeof Bun !== 'undefined') {
    nile.skipHostHeader = true;
  }

  const app = new Elysia({
    name: 'nile',
    seed: getPluginSeed(nile),
  })
    .decorate('nile', nile)
    .resolve({ as: 'global' }, async ({ request, params }) => {
      const pathParams = params as Record<string, string> | undefined;
      const context = {
        headers: sanitizeIncomingHeaders(request.headers),
        ...(pathParams?.tenantId ? { tenantId: pathParams.tenantId } : {}),
      };
      const scoped = await nile.withContext(context);
      return { nile: (scoped ?? nile) as S };
    });

  const paths = {
    GET: nile.paths.get.map(cleaner),
    POST: nile.paths.post.map(cleaner),
    PUT: nile.paths.put.map(cleaner),
    DELETE: nile.paths.delete.map(cleaner),
  };

  const createHandler =
    (method: 'GET' | 'POST' | 'PUT' | 'DELETE') => async (ctx: Context) => {
      const { request, params: pathParams, body } = ctx;
      const tenantId = pathParams?.tenantId;
      const headers = sanitizeIncomingHeaders(request.headers);
      const forwardRequest = reconstructRequestIfConsumed(
        request,
        method,
        body
      );

      const context = {
        headers,
        ...(tenantId ? { tenantId } : {}),
      };

      const response = await nile.withContext(context, async (nileCtx) => {
        return (await nileCtx.handlers[method](forwardRequest)) as Response;
      });

      return response;
    };

  paths.GET.forEach((path) => app.get(path, createHandler('GET')));
  paths.POST.forEach((path) =>
    app.post(path, createHandler('POST'), { parse: 'none' })
  );
  paths.PUT.forEach((path) =>
    app.put(path, createHandler('PUT'), { parse: 'none' })
  );
  paths.DELETE.forEach((path) =>
    app.delete(path, createHandler('DELETE'), { parse: 'none' })
  );

  return app as unknown as NileElysiaPlugin<S>;
};
