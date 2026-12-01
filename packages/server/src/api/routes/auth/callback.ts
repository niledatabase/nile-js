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
    const passThroughUrl = new URL(req.url);
    const params = new URLSearchParams(passThroughUrl.search);
    const url = `${proxyRoutes(config.apiUrl)[key]}/${encodeURIComponent(
      provider
    )}${params.toString() !== '' ? `?${params.toString()}` : ''}`;

    const res = await request(
      url,
      {
        request: req,
        method: req.method,
      },
      config
    ).catch((e) => {
      error('an error as occurred', e);
    });
    const location = res?.headers?.get('location');
    if (location) {
      return new Response(res?.body, {
        status: 302,
        headers: res?.headers,
      });
    }

    return new Response(res?.body, {
      status: res?.status,
      headers: res?.headers,
    });
  } catch (e) {
    error(e);
  }
  return new Response('An unexpected error has occurred.', { status: 400 });
}
export function matches(configRoutes: Routes, request: Request): boolean {
  return urlMatches(request.url, configRoutes.CALLBACK);
}

// this is for the the credential provider, among other things
export async function fetchCallback(
  config: Config,
  provider: ProviderName,
  body?: string,
  request?: Request,
  method: 'POST' | 'GET' = 'POST'
): Promise<Response> {
  const { headers } = ctx.get();
  const clientUrl = `${config.serverOrigin}${config.routePrefix}${
    NileAuthRoutes.CALLBACK
  }/${provider}${request ? `?${new URL(request.url).searchParams}` : ''}`;
  const req = new Request(clientUrl, {
    method,
    headers,
    body,
  });

  return (await config.handlers.POST(req)) as Response;
}
