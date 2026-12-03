import { apiRoutes, isUUID } from '../../../../../utils/routes';
import fetch from '../../../../../utils/request';
import { Config } from '../../../../../../utils/Config';
/**
 * @swagger
 * /api/tenants/{tenantId}/users/{userId}/link:
 *   put:
 *    tags:
 *    - tenants
 *    summary: associates an existing user with the tenant
 *    operationId: linkUser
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
 
 *    requestBody:
 *      description: |
 *        The email of the user you want to add to a tenant.
 *      content:
 *        application/json:
 *          schema:
 *            $ref: '#/components/schemas/AssociateUserRequest'
 *    responses:
 *      "201":
 *        description: add user to tenant
 */

export async function PUT(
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

  init.method = 'PUT';
  const url = `${apiRoutes(config.apiUrl).TENANT_USER(tenantId, userId)}/link`;

  return await fetch(url, init, config);
}
