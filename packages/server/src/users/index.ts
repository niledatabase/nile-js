import { fetchMe } from '../api/routes/me';
import { Config } from '../utils/Config';
import { fetchVerifyEmail } from '../api/routes/auth/verify-email';
import getCsrf from '../auth/obtainCsrf';
import { Loggable } from '../utils/Logger';
import { parseCallback } from '../auth';
import { ctx, withNileContext } from '../api/utils/request-context';
import { fQUrl } from '../utils/qualifyDomain';

import { User } from './types';

/**
 * Convenience wrapper around the user endpoints.
 *
 * Requests are issued via {@link fetchMe} against `/api/me`. The Swagger
 * definitions for these APIs live in
 * `packages/server/src/api/routes/me/index.ts`.
 */
export default class Users {
  #config: Config;
  #logger: Loggable;
  /**
   * Create a new Users helper.
   * @param config - The configuration used for requests.
   */
  constructor(config: Config) {
    this.#config = config;
    this.#logger = config.logger('[me]');
  }

  /**
   * Update the current user via `PUT /api/me`.
   *
   * The OpenAPI description for this endpoint can be found in
   * `packages/server/src/api/routes/me/index.ts` under `updateSelf`.
   *
   * @param req - Partial user fields to send.
   * @param [rawResponse] - When `true`, return the raw {@link Response}.
   */
  async updateSelf<T = User[] | Response>(
    req: Partial<
      Omit<
        User,
        'email' | 'tenants' | 'created' | 'updated' | 'emailVerified'
      > & { emailVerified: boolean }
    >,
    rawResponse?: boolean
  ): Promise<T> {
    return withNileContext(this.#config, async () => {
      const res = await fetchMe(this.#config, 'PUT', JSON.stringify(req));
      if (rawResponse) {
        return res as T;
      }
      try {
        return await res?.clone().json();
      } catch {
        return res as T;
      }
    });
  }

  /**
   * Remove the current user using `DELETE /api/me`.
   *
   * After the request the authentication headers are cleared with
   * {@link updateHeaders}. The OpenAPI docs for this route are in
   * `packages/server/src/api/routes/me/index.ts` under `removeSelf`.
   */
  async removeSelf(): Promise<Response> {
    return withNileContext(this.#config, async () => {
      const me = await this.getSelf();
      const userId =
        me && typeof me === 'object' && 'id' in me
          ? (me as unknown as User).id
          : undefined;
      const res = await withNileContext(
        this.#config,
        async () => fetchMe(this.#config, 'DELETE'),
        userId ? { overrides: { userId } } : {}
      );
      const currentHeaders = new Headers(ctx.get().headers);
      currentHeaders.delete('cookie');
      ctx.set({ headers: null });
      ctx.set({ headers: currentHeaders });
      return res;
    });
  }

  /**
   * Retrieve the current user with `GET /api/me`.
   *
   * OpenAPI for this endpoint resides in
   * `packages/server/src/api/routes/me/index.ts` (`getSelf`).
   *
   * @param [rawResponse] - When `true` return the raw {@link Response}.
   */
  async getSelf<T = User | Response>(rawResponse?: false): Promise<T>;
  async getSelf(rawResponse: true): Promise<Response>;
  async getSelf<T = User | Response>(rawResponse?: boolean): Promise<T> {
    return withNileContext(
      this.#config,
      async () => {
        const res = await fetchMe(this.#config);

        if (rawResponse) {
          return res as T;
        }
        try {
          return await res?.clone().json();
        } catch {
          return res as T;
        }
      },
      'getSelf'
    );
  }

  /**
   * Initiate an email verification flow.
   *
   * The current user is fetched and then `/auth/verify-email` is called.
   * In development or when `bypassEmail` is set, the user's
   * `emailVerified` field is updated instead of sending an email.
   * See `packages/server/src/api/routes/auth/verify-email.ts` for the
   * underlying request.
   *
   * @param [options] - Flags controlling bypass behaviour and callback URL.
   * @param [rawResponse] - When `true` return the raw {@link Response}.
   */
  async verifySelf<T = void>(): Promise<T>;
  async verifySelf(rawResponse: true): Promise<Response>;
  async verifySelf<T = Response | User>(
    options: {
      bypassEmail?: boolean;
      callbackUrl?: string;
    },
    rawResponse?: true
  ): Promise<T>;
  async verifySelf<T = void | Response>(
    options?: true | { bypassEmail?: boolean; callbackUrl?: string },
    rawResponse = false
  ): Promise<T> {
    return withNileContext(this.#config, async () => {
      const isRaw = rawResponse || options === true;
      const bypassEmail =
        options !== null &&
        typeof options === 'object' &&
        options.bypassEmail === true;

      const requestedPath =
        options !== null &&
        typeof options === 'object' &&
        typeof options.callbackUrl === 'string'
          ? options.callbackUrl
          : '/';

      const fallbackOrigin = this.#config.origin ?? this.#config.serverOrigin;

      let res;

      try {
        const me = await this.getSelf();
        if (me instanceof Response) {
          return me as T;
        }
        const callbackUrl = fQUrl(
          defaultCallbackUrl().callbackUrl,
          requestedPath,
          fallbackOrigin
        );
        res = await verifyEmailAddress(this.#config, me, callbackUrl);
        return res as T;
      } catch (e) {
        if (!bypassEmail) {
          let message = 'Unable to verify email.';
          if (e instanceof Error) {
            message = e.message;
          }
          this.#logger?.error(
            `${message} you can bypass this message by setting bypassEmail: true when calling 'verifySelf'`
          );
          res = new Response(message, { status: 400 });
        }
      }

      if (bypassEmail) {
        this.#logger?.info(
          'bypassing email requirements for email verification'
        );
        res = await this.updateSelf({ emailVerified: true }, isRaw);
      }

      return res as T;
    });
  }
}

/**
 * Issue a POST to `/auth/verify-email` for the supplied user.
 *
 * @internal This helper is shared by {@link verifySelf}.
 * @param config - Active configuration.
 * @param user - The user to verify.
 * @param callback - Callback URL to include in the request body.
 */
async function verifyEmailAddress(
  config: Config,
  user: User,
  callback: string
) {
  const { csrfToken } = await getCsrf<{ csrfToken: string }>(config);
  const defaults = defaultCallbackUrl();
  const callbackUrl = callback ?? String(defaults.callbackUrl);
  const res = await withNileContext(
    config,
    async () =>
      fetchVerifyEmail(
        config,
        'POST',
        new URLSearchParams({
          csrfToken,
          email: user.email,
          callbackUrl,
        }).toString()
      ),
    {
      overrides: {
        headers: new Headers({
          'content-type': 'application/x-www-form-urlencoded',
        }),
      },
    }
  );
  if (res.status > 299) {
    throw new Error(await res.text());
  }
  return res;
}

/**
 * Derive the `callbackUrl` from the `nile.callback-url` cookie if present.
 *
 * @param config - Configuration whose headers may contain the cookie.
 * @returns An object with the parsed `callbackUrl` or `null`.
 */
export function defaultCallbackUrl() {
  let cb: string | null = null;
  const { headers } = ctx.get();
  const fallbackCb = parseCallback(headers);
  if (fallbackCb) {
    const eqIdx = fallbackCb.indexOf('=');
    const value = eqIdx >= 0 ? fallbackCb.slice(eqIdx + 1) : '';
    if (value) {
      try {
        cb = decodeURIComponent(value);
      } catch {
        cb = value;
      }
    }
  }
  return { callbackUrl: cb };
}
