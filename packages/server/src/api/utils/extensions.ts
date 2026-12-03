import { Extension, ExtensionState } from '../../types';
import { Config, ExtensionCtx, ExtensionReturns } from '../../utils/Config';
import { TENANT_COOKIE } from '../../utils/constants';
import { Server } from '../../Server';

import { ctx } from './request-context';

const extensionInstanceCache = new WeakMap<
  Server,
  WeakMap<Extension, ReturnType<Extension>>
>();

export function resolveExtension(
  create: Extension,
  instance: Server
): ReturnType<Extension> {
  let perServer = extensionInstanceCache.get(instance);
  if (!perServer) {
    perServer = new WeakMap();
    extensionInstanceCache.set(instance, perServer);
  }
  let ext = perServer.get(create);
  if (!ext) {
    ext = create(instance);
    perServer.set(create, ext);
  }
  return ext;
}

const HOP_BY_HOP_HEADERS = new Set([
  'host',
  'content-length',
  'transfer-encoding',
  'connection',
  'keep-alive',
  'upgrade',
]);

export function getRequestConfig(params: unknown[]): Record<string, string> {
  if (params[1] !== null && typeof params[1] === 'object') {
    return params[1] as Record<string, string>;
  }
  return {};
}

// onHandleRequest -> onRequest -> onResponse
export function bindRunExtensions(instance: Server) {
  return async function runExtensions<T = ExtensionReturns>(
    toRun: ExtensionState,
    config: Config,
    params?: unknown | unknown[],
    _init?: RequestInit & { request: Request }
  ): Promise<T> {
    const { debug, warn } = config.logger('[EXTENSIONS]');
    const extensionConfig = getRequestConfig(
      Array.isArray(params) ? params : [null, params]
    );

    let chainedResponse: unknown = undefined;

    if (config.extensions) {
      for (const create of config.extensions) {
        if (typeof create !== 'function') {
          continue;
        }
        const ext = resolveExtension(create, instance);

        if (extensionConfig.disableExtensions?.includes(ext.id)) {
          continue;
        }

        if (ext.withTenantId && toRun === ExtensionState.withTenantId) {
          ctx.set({
            tenantId: await ext.withTenantId(),
          });
        }

        if (ext.withUserId && toRun === ExtensionState.withUserId) {
          ctx.set({ userId: await ext.withUserId() });
        }

        if (ext.withContext && toRun === ExtensionState.withContext) {
          await ext.withContext(ctx);
        }

        if (ext.onHandleRequest && toRun === ExtensionState.onHandleRequest) {
          const result = await ext.onHandleRequest(
            Array.isArray(params) ? params : [params]
          );
          debug(`${ext.id ?? create.name} ran onHandleRequest`);
          if (result != null) {
            return result as T;
          }
        }

        const [param] = Array.isArray(params) ? params : [params];

        if (ext.onRequest && toRun === ExtensionState.onRequest) {
          const { ...previousContext } = ctx.get();

          if (!_init) {
            continue;
          }

          const previousHeaders = new Headers(previousContext.headers);
          let returnedInit: RequestInit | void = undefined;
          try {
            returnedInit = await ext.onRequest(_init.request, ctx);
          } catch (err) {
            warn(`${ext.id ?? create.name} onRequest failed`, {
              message: err instanceof Error ? err.message : String(err),
            });
          }

          const updatedContext = ctx.get();
          const paramObj =
            param && typeof param === 'object'
              ? (param as RequestInit & { headers?: Headers })
              : undefined;

          if (updatedContext?.headers && paramObj?.headers instanceof Headers) {
            const prevCookie = previousHeaders.get('cookie');
            const nextCookie = updatedContext.headers.get('cookie');
            if (nextCookie && nextCookie !== prevCookie) {
              const updatedCookies = mergeCookies(
                prevCookie,
                paramObj.headers.get('cookie'),
                nextCookie
              );
              if (updatedCookies) {
                paramObj.headers.set('cookie', updatedCookies);
              }
            }

            updatedContext.headers.forEach((value, key) => {
              const lower = key.toLowerCase();
              if (lower === 'cookie' || HOP_BY_HOP_HEADERS.has(lower)) {
                return;
              }
              if (previousHeaders.get(key) !== value) {
                paramObj.headers?.set(key, value);
              }
            });

            if (updatedContext.tenantId) {
              const tenantHeader =
                updatedContext.headers.get(TENANT_COOKIE) ??
                String(updatedContext.tenantId);
              paramObj.headers.set(TENANT_COOKIE, tenantHeader);
            }
          } else if (
            updatedContext?.tenantId &&
            paramObj?.headers instanceof Headers
          ) {
            paramObj.headers.set(
              TENANT_COOKIE,
              String(updatedContext.tenantId)
            );
          }

          if (returnedInit && typeof returnedInit === 'object' && paramObj) {
            const { headers: returnedHeaders, ...restInit } = returnedInit;
            Object.assign(paramObj, restInit);
            if (returnedHeaders && paramObj.headers instanceof Headers) {
              new Headers(returnedHeaders).forEach((value, key) => {
                if (key.toLowerCase() === 'cookie') {
                  const merged = mergeCookies(
                    paramObj.headers?.get('cookie'),
                    value
                  );
                  if (merged) {
                    paramObj.headers?.set('cookie', merged);
                  }
                } else {
                  paramObj.headers?.set(key, value);
                }
              });
            }
          }
          debug(`${ext.id ?? create.name} ran onRequest`);
        }

        if (ext.onResponse && toRun === ExtensionState.onResponse) {
          let responseParam = param;
          if (
            chainedResponse instanceof Response &&
            param &&
            typeof param === 'object'
          ) {
            responseParam = {
              ...(param as Record<string, unknown>),
              response: chainedResponse,
            };
          }
          const result = await ext.onResponse(responseParam, ctx);

          debug(`${ext.id ?? create.name} ran onResponse`);
          if (result != null) {
            chainedResponse = result;
          }
        }
      }
    }
    return chainedResponse as T;
  };
}

export function buildExtensionConfig(instance: Server): ExtensionCtx {
  return {
    runExtensions: bindRunExtensions(instance),
  };
}

function mergeCookies(...cookieStrings: (string | null | undefined)[]) {
  const cookieMap = new Map<string, string>();
  for (const str of cookieStrings) {
    if (!str) continue;
    for (const part of str.split(/;\s*/)) {
      if (!part) continue;
      const eqIdx = part.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = part.slice(0, eqIdx).trim();
      const value = part.slice(eqIdx + 1).trim();
      if (key && value) cookieMap.set(key, value);
    }
  }
  return [...cookieMap.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
}

//just makes typing faster
type ExtensionRunOptions = {
  skipWithContext?: boolean;
  skipTenantUserExtensions?: boolean;
};

export async function runExtensionContext(
  config: Config,
  options?: ExtensionRunOptions
) {
  if (!options?.skipWithContext) {
    await config?.extensionCtx?.runExtensions(
      ExtensionState.withContext,
      config
    );
  }

  if (!options?.skipTenantUserExtensions) {
    await config?.extensionCtx?.runExtensions(
      ExtensionState.withTenantId,
      config
    );
    await config?.extensionCtx?.runExtensions(
      ExtensionState.withUserId,
      config
    );
  }
}
