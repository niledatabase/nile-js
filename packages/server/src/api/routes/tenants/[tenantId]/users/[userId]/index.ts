import { ctx } from '../../../../../utils/request-context';
import { Config } from '../../../../../../utils/Config';
import {
  DefaultNileAuthRoutes,
  matchRoutePattern,
} from '../../../../../utils/routes';
import { Routes } from '../../../../../types';
import auth from '../../../../../utils/auth';

import { DELETE } from './DELETE';
import { PUT } from './PUT';

const key = 'TENANT_USER';

export default async function route(request: Request, config: Config) {
  const { info } = config.logger(`[ROUTES][${key}]`);
  const session = await auth(request, config);

  if (!session) {
    info('401');
    return new Response(null, { status: 401 });
  }
  const yurl = new URL(request.url);
  const segments = yurl.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  const hasLinkSuffix = segments[segments.length - 1] === 'link';
  const userId = hasLinkSuffix
    ? segments[segments.length - 2]
    : segments[segments.length - 1];

  if (!userId) {
    info('No user id found in path');
    return new Response(null, { status: 404 });
  }

  switch (request.method) {
    case 'PUT':
      return await PUT(config, { request });
    case 'DELETE':
      return await DELETE(config, { request });

    default:
      return new Response('method not allowed', { status: 405 });
  }
}

export function matches(configRoutes: Routes, request: Request): boolean {
  return (
    matchRoutePattern(request.url, configRoutes[key]) ||
    matchRoutePattern(request.url, `${configRoutes[key]}/link`)
  );
}

export async function fetchTenantUser(
  config: Config,
  method: 'DELETE' | 'PUT'
) {
  const { headers, tenantId, userId } = ctx.get();
  const action = method === 'PUT' ? 'add' : 'delete';
  if (!tenantId) {
    throw new Error(
      `Unable to ${action} user to the tenant, the tenantId context is missing. Use nile.withContext({ tenantId })`
    );
  }

  if (!userId) {
    throw new Error(
      `Unable to ${action} user to tenant. The userId context is missing. Use nile.withContext({ userId })`
    );
  }

  const clientUrl = `${config.serverOrigin}${
    config.routePrefix
  }${DefaultNileAuthRoutes.TENANT_USER.replace('{tenantId}', tenantId).replace(
    '{userId}',
    userId
  )}/link`;
  const req = new Request(clientUrl, {
    headers,
    method,
  });

  return (await config.handlers[method](req)) as Response;
}
