import { apiRoutes, isUUID } from '../../../../../utils/routes';
import fetch from '../../../../../utils/request';
import { Config } from '../../../../../../utils/Config';

/**
 * @swagger
 * /api/tenants/{tenantId}/users/{userId}/link:
 *   delete:
 *    tags:
 *    - tenants
 *    summary: removes a user from a tenant
 *    description: removes an associated user from a specified
 *      tenant.
 *    operationId: leaveTenant 
 *    parameters:
 *    - name: tenantId
 *      in: path
 *      required: true
 *      schema:
 *        type: string
 *    - name: userId 
 *      in: path
 *      required: true
 *      schema:
 *        type: string
 *    - name: email 
 *      in: path
 *      required: true
 *      schema:
 *        type: string
 
 *    responses:
 *      "204":
 *        description: User removed
 */

export async function DELETE(
  config: Config,
  init: RequestInit & { request: Request }
) {
  const yurl = new URL(init.request.url);
  const segments = yurl.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  const hasLinkSuffix = segments[segments.length - 1] === 'link';
  const userId = hasLinkSuffix
    ? segments[segments.length - 2]
    : segments[segments.length - 1];
  const tenantId = hasLinkSuffix
    ? segments[segments.length - 4]
    : segments[segments.length - 3];

  if (!isUUID(tenantId) || !isUUID(userId)) {
    return new Response('Invalid tenantId or userId', { status: 400 });
  }

  init.method = 'DELETE';
  const url = `${apiRoutes(config.apiUrl).TENANT_USER(tenantId, userId)}/link`;

  return await fetch(url, init, config);
}
