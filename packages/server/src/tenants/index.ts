import { fetchMe } from '../api/routes/me';
import {
  fetchTenant,
  fetchTenants,
  fetchTenantsByUser,
} from '../api/routes/tenants';
import { fetchInvite } from '../api/routes/tenants/[tenantId]/invite';
import { fetchInvites } from '../api/routes/tenants/[tenantId]/invites';
import { fetchTenantUsers } from '../api/routes/tenants/[tenantId]/users';
import { fetchTenantUser } from '../api/routes/tenants/[tenantId]/users/[userId]';
import { ctx, withNileContext } from '../api/utils/request-context';
import { DefaultNileAuthRoutes } from '../api/utils/routes';
import { parseCallback } from '../auth';
import obtainCsrf from '../auth/obtainCsrf';
import { NileRequest } from '../types';
import { User } from '../users/types';
import { Config } from '../utils/Config';
import { fQUrl } from '../utils/qualifyDomain';

import { Invite, Tenant } from './types';

/**
 * Convenience wrapper around the tenant endpoints. These methods call
 * the `fetch*` helpers in `packages/server/src/api/routes/tenants` which
 * in turn hit routes such as `/api/tenants` and `/api/tenants/{tenantId}`.
 * See those files for the Swagger definitions.
 */

type ReqContext = { userId?: string; tenantId?: string };
type JoinTenantRequest = string | ReqContext | { id: string };

export default class Tenants {
  #config: Config;
  constructor(config: Config) {
    this.#config = config;
  }

  create(name: string, rawResponse: true): Promise<Response>;
  create<T = Tenant | Response>(
    name: string,
    rawResponse?: boolean
  ): Promise<T>;
  create<T = Tenant | Response>(
    payload: {
      name: string;
      id?: string;
    },
    rawResponse?: boolean
  ): Promise<T>;
  /**
   * Create a new tenant using `POST /api/tenants`.
   * See `packages/server/src/api/routes/tenants/POST.ts` for the
   * `createTenant` operation definition.
   */
  async create<T = Tenant | Response | undefined>(
    req: { name: string; id?: string } | string,
    rawResponse?: boolean
  ): Promise<T | Response | undefined> {
    return withNileContext(this.#config, async () => {
      let res;
      if (typeof req === 'string') {
        res = await fetchTenants(
          this.#config,
          'POST',
          JSON.stringify({ name: req })
        );
      } else if (
        req != null &&
        typeof req === 'object' &&
        ('name' in req || 'id' in req)
      ) {
        res = await fetchTenants(this.#config, 'POST', JSON.stringify(req));
      }
      if (rawResponse) {
        return res as T;
      }
      try {
        return await res?.clone().json();
      } catch {
        return res;
      }
    });
  }

  /**
   * Delete a tenant using `DELETE /api/tenants/{tenantId}`.
   * The OpenAPI operation is defined in
   * `packages/server/src/api/routes/tenants/[tenantId]/DELETE.ts`.
   */
  delete<T = Response>(id?: string): Promise<T>;
  /**
   * Delete a tenant using `DELETE /api/tenants/{tenantId}`.
   * See `packages/server/src/api/routes/tenants/[tenantId]/DELETE.ts`.
   */
  delete<T = Response>(payload: { id: string }): Promise<T>;
  /**
   * Remove a tenant via `DELETE /api/tenants/{tenantId}`.
   *
   * @param req - The tenant to remove or context containing the id.
   */
  async delete<T = Response>(
    req: NileRequest<void> | { id?: string } | string | Tenant
  ): Promise<T | Response> {
    const tenantId =
      typeof req === 'string'
        ? req
        : req != null && typeof req === 'object' && 'id' in req
          ? req.id
          : undefined;
    const options = tenantId !== undefined ? { overrides: { tenantId } } : {};
    return withNileContext(
      this.#config,
      async () => {
        const res = await fetchTenant(this.#config, 'DELETE');
        return res;
      },
      options
    );
  }

  get<T = Tenant | Response>(): Promise<T>;
  get<T = Tenant | Response>(id: string, rawResponse?: boolean): Promise<T>;
  get(rawResponse: true): Promise<Response>;
  get<T = Tenant | Response>(
    payload: { id: string },
    rawResponse?: boolean
  ): Promise<T>;
  /**
   * Fetch details for a tenant using `GET /api/tenants/{tenantId}`.
   *
   * @param req - Tenant identifier or context.
   * @param [rawResponse] - When true, return the raw {@link Response}.
   */
  async get<T = Tenant | Response>(
    req: boolean | { id: string } | string | void,
    rawResponse?: boolean
  ): Promise<T> {
    const tenantId =
      typeof req === 'string'
        ? req
        : req != null && typeof req === 'object' && 'id' in req
          ? req.id
          : undefined;
    const options = tenantId !== undefined ? { overrides: { tenantId } } : {};
    return withNileContext(
      this.#config,
      async () => {
        const res = await fetchTenant(this.#config, 'GET');
        if (rawResponse === true || req === true) {
          return res as T;
        }

        try {
          return await res?.clone().json();
        } catch {
          return res as T;
        }
      },
      options
    );
  }

  async update(req: Partial<Tenant>, rawResponse: true): Promise<Response>;
  /**
   * Modify a tenant using `PUT /api/tenants/{tenantId}`.
   *
   * @param req - Tenant data to update. Can include an id.
   * @param [rawResponse] - When true, return the raw {@link Response}.
   */
  update<T = Tenant | Response | undefined>(
    req: Partial<Tenant>,
    rawResponse?: boolean
  ): Promise<T>;
  async update<T = Tenant | Response | undefined>(
    req: Partial<Tenant>,
    rawResponse?: boolean
  ): Promise<T> {
    const id =
      req != null && typeof req === 'object' && 'id' in req
        ? req.id
        : undefined;
    const options = id ? { overrides: { tenantId: id } } : {};
    return withNileContext(
      this.#config,
      async () => {
        let res;
        if (
          req != null &&
          typeof req === 'object' &&
          ('name' in req || 'id' in req)
        ) {
          const { id: _id, ...remaining } = req;
          void _id;
          res = await fetchTenant(
            this.#config,
            'PUT',
            JSON.stringify(remaining)
          );
        }
        if (rawResponse) {
          return res as T;
        }
        try {
          return await res?.clone().json();
        } catch {
          return res as T;
        }
      },
      options
    );
  }

  list<T = Tenant[] | Response>(): Promise<T>;
  list(rawResponse: true): Promise<Response>;
  /**
   * List tenants for the current user via `GET /api/tenants`.
   * See `packages/server/src/api/routes/tenants/GET.ts` for details.
   */
  async list<T = Tenant[] | Response>(
    req: boolean | NileRequest<void> | Headers
  ): Promise<T | Response | undefined> {
    return withNileContext(
      this.#config,
      async () => {
        const res = await fetchTenantsByUser(this.#config);
        if (req === true) {
          return res;
        }

        try {
          return await res?.clone().json();
        } catch {
          return res;
        }
      },
      'listTenants'
    );
  }
  /**
   * Leave the current tenant using `DELETE /api/tenants/{tenantId}/users/{userId}`.
   *
   * @param [req] - Optionally specify the tenant id to leave.
   */
  async leaveTenant<T = Response>(
    req?: string | { tenantId: string }
  ): Promise<T> {
    return withNileContext(this.#config, async () => {
      const me = await fetchMe(this.#config);
      if (me && 'ok' in me && !me.ok) {
        return me as T;
      }
      const overrides: ReqContext = {};
      try {
        const json = await me.json();
        if (json && typeof json === 'object' && 'id' in json) {
          overrides.userId = json.id;
        }
      } catch {
        // maybe there's already a context, let `fetchTenantUser` deal with it
      }
      if (typeof req === 'string') {
        overrides.tenantId = req;
      } else {
        Object.assign(overrides, this.#extractContextOverrides(req));
      }
      return (await withNileContext(
        this.#config,
        async () => fetchTenantUser(this.#config, 'DELETE'),
        Object.keys(overrides).length > 0 ? { overrides } : {}
      )) as T;
    });
  }

  addMember(req: JoinTenantRequest, rawResponse: true): Promise<Response>;
  /**
   * Add a user to a tenant via `PUT /api/tenants/{tenantId}/users/{userId}`.
   *
   * @param req - User and tenant identifiers or context.
   * @param [rawResponse] - When true, return the raw {@link Response}.
   */
  addMember<T = User | Response>(
    req: JoinTenantRequest,
    rawResponse?: boolean
  ): Promise<T>;
  async addMember<T = User | Response>(
    req: JoinTenantRequest,
    rawResponse?: boolean
  ): Promise<T> {
    const overrides: ReqContext =
      typeof req === 'string'
        ? { userId: req }
        : this.#extractContextOverrides(req);
    const options = Object.keys(overrides).length > 0 ? { overrides } : {};
    return withNileContext(
      this.#config,
      async () => {
        const res = await fetchTenantUser(this.#config, 'PUT');
        return responseHandler(res, rawResponse);
      },
      options
    );
  }

  /**
   * Remove a user from a tenant with `DELETE /api/tenants/{tenantId}/users/{userId}`.
   *
   * @param req - User and tenant identifiers or context.
   * @param [rawResponse] - When true, return the raw {@link Response}.
   */
  async removeMember(
    req: JoinTenantRequest,
    rawResponse?: boolean
  ): Promise<Response> {
    const overrides: ReqContext =
      typeof req === 'string'
        ? { userId: req }
        : this.#extractContextOverrides(req);
    const options = Object.keys(overrides).length > 0 ? { overrides } : {};
    return withNileContext(
      this.#config,
      async () => {
        const res = await fetchTenantUser(this.#config, 'DELETE');
        return responseHandler(res, rawResponse);
      },
      options
    );
  }
  /**
   * List users for a tenant via `GET /api/tenants/{tenantId}/users`.
   *
   * @param [req] - Tenant identifier or context.
   * @param [rawResponse] - When true, return the raw {@link Response}.
   */
  users<T = User[] | Response>(
    req?: boolean | { tenantId?: string },
    rawResponse?: boolean
  ): Promise<T>;
  users(req: true): Promise<Response>;
  async users<T>(
    req?: boolean | { tenantId?: string },
    rawResponse?: boolean
  ): Promise<T> {
    const overrides = this.#extractContextOverrides(req);
    const options =
      Object.keys(overrides).length > 0
        ? { name: 'users', overrides }
        : 'users';
    return withNileContext(
      this.#config,
      async () => {
        const res = await fetchTenantUsers(this.#config, 'GET');
        return responseHandler(
          res,
          rawResponse || (typeof req === 'boolean' && req)
        ) as T;
      },
      options
    );
  }

  /**
   * List invites for the current tenant via `GET /api/tenants/{tenantId}/invites`.
   */
  async invites<T = Invite[] | Response>(): Promise<T> {
    return withNileContext(
      this.#config,
      async () => {
        const res = await fetchInvites(this.#config);

        return responseHandler(res);
      },
      'invites'
    );
  }

  /**
   * Send an invitation via `POST /api/tenants/{tenantId}/invite`.
   *
   * @param req - Email and optional callback/redirect URLs.
   * @param [rawResponse] - When true, return the raw {@link Response}.
   */
  async invite<T = Response | Invite>(
    req: string | { email: string; callbackUrl?: string; redirectUrl?: string },
    rawResponse?: boolean
  ): Promise<T>;
  async invite(
    req: string | { email: string; callbackUrl?: string; redirectUrl?: string },
    rawResponse: true
  ): Promise<Response>;
  async invite<T = Response | Invite>(
    req: string | { email: string; callbackUrl?: string; redirectUrl?: string },
    rawResponse?: boolean
  ): Promise<T> {
    // if we are going to call this, as *soon* as we do, we need to execute extensions
    return withNileContext(
      this.#config,
      async () => {
        const csrfRes = await obtainCsrf<Response | { csrfToken?: string }>(
          this.#config
        );
        const csrfToken =
          csrfRes && typeof csrfRes === 'object' && 'csrfToken' in csrfRes
            ? csrfRes.csrfToken
            : undefined;
        if (!csrfToken) {
          throw new Error('Unable to obtain CSRF token. Invite failed.');
        }

        const defaults = defaultCallbackUrl(this.#config);
        const fallbackOrigin = this.#config.origin ?? this.#config.serverOrigin;
        let identifier = typeof req === 'string' ? req : '';
        let callbackUrl = defaults.callbackUrl;
        let redirectUrl = defaults.redirectUrl;

        if (req != null && typeof req === 'object') {
          if ('email' in req) {
            identifier = req.email;
          }

          if ('callbackUrl' in req) {
            callbackUrl = fQUrl(
              defaults.callbackUrl,
              req.callbackUrl ?? '/',
              fallbackOrigin
            );
          }
          if ('redirectUrl' in req) {
            redirectUrl = fQUrl(
              defaults.callbackUrl,
              req.redirectUrl ?? '/',
              fallbackOrigin
            );
          }
        }

        const formParams = new URLSearchParams({
          identifier,
          csrfToken,
        });
        if (callbackUrl) {
          formParams.set('callbackUrl', callbackUrl);
        }
        if (redirectUrl) {
          formParams.set('redirectUrl', redirectUrl);
        }
        const res = await withNileContext(
          this.#config,
          async () => fetchInvite(this.#config, 'POST', formParams.toString()),
          {
            overrides: {
              headers: new Headers({
                'Content-Type': 'application/x-www-form-urlencoded',
              }),
            },
          }
        );
        return responseHandler(res, rawResponse);
      },
      'invites'
    );
  }

  /**
   * Accept an invite using `PUT /api/tenants/{tenantId}/invite`.
   *
   * @param req - Identifier and token from the invite email.
   * @param [rawResponse] - When true, return the raw {@link Response}.
   */
  async acceptInvite<T = Response>(
    req?: { identifier: string; token: string; callbackUrl?: string },
    rawResponse?: boolean
  ): Promise<T> {
    return withNileContext(this.#config, async () => {
      if (!req) {
        throw new Error('The identifier and token are required.');
      }
      const { identifier, token } = req;
      const { callbackUrl: cbUrl } = defaultCallbackUrl(this.#config);
      const fallbackOrigin = this.#config.origin ?? this.#config.serverOrigin;
      const callbackUrl = fQUrl(cbUrl, req?.callbackUrl ?? '/', fallbackOrigin);

      const res = await fetchInvite(
        this.#config,
        'PUT',
        new URLSearchParams({
          identifier,
          token,
          callbackUrl,
        }).toString()
      );
      return responseHandler(res, rawResponse);
    });
  }

  /**
   * Delete a pending invite using `DELETE /api/tenants/{tenantId}/invite/{inviteId}`.
   *
   * @param req - Identifier of the invite to remove.
   */
  async deleteInvite<T = Response>(req: string | { id: string }): Promise<T> {
    return withNileContext(this.#config, async () => {
      let id = '';
      if (req != null && typeof req === 'object') {
        id = req.id;
      } else if (typeof req === 'string') {
        id = req;
      }

      if (!id) {
        throw new Error('An invite id is required.');
      }

      const res = await fetchInvite(this.#config, 'DELETE', id);
      return responseHandler(res, true);
    });
  }

  #extractContextOverrides(
    req: JoinTenantRequest | boolean | undefined
  ): ReqContext {
    const overrides: ReqContext = {};
    if (req != null && typeof req === 'object') {
      if ('tenantId' in req) {
        overrides.tenantId = req.tenantId;
      }
      if ('userId' in req) {
        overrides.userId = req.userId;
      } else if ('id' in req) {
        overrides.userId = req.id;
      }
    }
    return overrides;
  }
}

/**
 * Handle the fetch response, optionally parsing JSON.
 *
 * @param res - Response from fetch.
 * @param [rawResponse] - When true, return the response untouched.
 */
async function responseHandler(res: Response, rawResponse?: boolean) {
  if (rawResponse) {
    return res;
  }
  try {
    return await res?.clone().json();
  } catch {
    return res;
  }
}

/**
 * Parse the `nile.callback-url` cookie to determine a callback and redirect.
 *
 * @param config - Configuration whose headers may contain the cookie.
 * @returns Parsed callback and redirect URLs.
 */
export function defaultCallbackUrl(config: Config) {
  let cb: string | null = null;
  let redirect: string | null = null;
  const { headers, tenantId } = ctx.get();
  const fallbackCb = parseCallback(headers);
  if (fallbackCb) {
    const eqIdx = fallbackCb.indexOf('=');
    const value = eqIdx >= 0 ? fallbackCb.slice(eqIdx + 1) : '';
    if (value) {
      try {
        cb = decodeURIComponent(value);
        redirect = `${new URL(cb).origin}${
          config.routePrefix
        }${DefaultNileAuthRoutes.INVITE.replace(
          '{tenantId}',
          String(tenantId)
        )}`;
      } catch {
        cb = null;
        redirect = null;
      }
    }
  }
  return { callbackUrl: cb, redirectUrl: redirect };
}
