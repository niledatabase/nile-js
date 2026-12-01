import {
  isValidProviderSlug,
  NileAuthRoutes,
  proxyRoutes,
  urlMatches,
} from '../../utils/routes';
import request from '../../utils/request';
import { Routes } from '../../types';
import { Config } from '../../../utils/Config';
import { ProviderName } from '../../utils/auth';
import { ctx } from '../../utils/request-context';

const key = 'CALLBACK';

export default async function route(req: Request, config: Config) {
  const { error } = config.logger(`[ROUTES][${key}]`);
  const [provider] = new URL(req.url).pathname
    .replace(/\/+$/, '')
    .split('/')
    .reverse();
  if (!provider || !isValidProviderSlug(provider)) {
    return new Response('Invalid provider', { status: 400 });
  }
  try {
    const url = `${proxyRoutes(config.apiUrl)[key]}/${encodeURIComponent(
      provider
    )}`;

    const res = await request(
      url,
      {
        request: req,
        method: req.method,
      },
      config
    );
    if (!res) {
      return new Response('Authentication callback failed.', { status: 502 });
    }
    const location = res.headers?.get('location');
    if (location) {
      return new Response(res.body, {
        status: 302,
        headers: res.headers,
      });
    }

    return new Response(res.body, {
      status: res.status ?? 502,
      headers: res.headers,
    });
  } catch (e) {
    error('an error has occurred', {
      message: e instanceof Error ? e.message : String(e),
    });
    return new Response('An unexpected error has occurred.', { status: 502 });
  }
}
export function matches(configRoutes: Routes, request: Request): boolean {
  return urlMatches(request.url, configRoutes.CALLBACK);
}

// this is for the credential provider, among other things
export async function fetchCallback(
  config: Config,
  provider: ProviderName,
  body?: string,
  incomingRequest?: Request,
  method: 'POST' | 'GET' = 'POST'
): Promise<Response> {
  const { headers } = ctx.get();
  const query = incomingRequest
    ? new URL(incomingRequest.url).searchParams.toString()
    : '';
  const clientUrl = `${config.serverOrigin}${config.routePrefix}${
    NileAuthRoutes.CALLBACK
  }/${encodeURIComponent(provider)}${query ? `?${query}` : ''}`;
  const init: RequestInit = {
    method,
    headers,
  };
  if (method !== 'GET' && body !== undefined) {
    init.body = body;
  }
  const req = new Request(clientUrl, init);

  return (await config.handlers[method](req)) as Response;
}
