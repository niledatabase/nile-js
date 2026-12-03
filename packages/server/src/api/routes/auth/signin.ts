/**
 * @swagger
 * /api/auth/signin:
 *   get:
 *     tags:
 *     - authentication
 *     summary: Initiates authentication sign-in
 *     description: Initiates or returns the authentication sign-in flow
 *     operationId: signin
 *     responses:
 *       "200":
 *         description: Sign-in response
 *         content: {}
 *       "302":
 *         description: Redirect to sign-in or callback URL
 *         content: {}
 *       "404":
 *         description: Not found
 *         content: {}
 *       "401":
 *         description: Unauthorized
 *         content: {}
 */

import { Routes } from '../../types';
import { Config } from '../../../utils/Config';
import {
  isValidProviderSlug,
  NileAuthRoutes,
  proxyRoutes,
  urlMatches,
} from '../../utils/routes';
import request from '../../utils/request';
import { ctx } from '../../utils/request-context';

const key = 'SIGNIN';

export default async function route(req: Request, config: Config) {
  let url = proxyRoutes(config.apiUrl)[key];

  const init: RequestInit = {
    method: req.method,
    headers: req.headers,
  };
  if (req.method === 'POST') {
    const [provider] = new URL(req.url).pathname
      .replace(/\/+$/, '')
      .split('/')
      .reverse();
    if (!provider || !isValidProviderSlug(provider)) {
      return new Response('Invalid provider', { status: 400 });
    }

    url = `${proxyRoutes(config.apiUrl)[key]}/${encodeURIComponent(provider)}`;
  }

  const res = await request(url, { ...init, request: req }, config);

  return res;
}
export function matches(configRoutes: Routes, request: Request): boolean {
  return urlMatches(request.url, configRoutes[key]);
}

// this is not for the the credential provider STILL NEED TO FIGURE THIS OUT I THINK? or remove.
export async function fetchSignIn(
  config: Config,
  provider: string,
  body: URLSearchParams
): Promise<Response> {
  const clientUrl = `${config.serverOrigin}${config.routePrefix}${NileAuthRoutes.SIGNIN}/${provider}`;
  const { headers } = ctx.get();
  const req = new Request(clientUrl, {
    method: 'POST',
    body,
    headers,
  });
  return (await config.handlers.POST(req)) as Response;
}
