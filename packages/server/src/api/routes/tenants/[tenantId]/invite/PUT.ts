import { apiRoutes, isUUID } from '../../../../utils/routes';
import { Config } from '../../../../../utils/Config';
import request from '../../../../utils/request';

/**
 * @swagger
 * /api/tenants/{tenantId}/invite:
 *   put:
 *    tags:
 *    - tenants
 *    summary: Accepts a tenant invite.
 *    description: Accepts a pending invitation for the authenticated user to join a tenant.
 *    operationId: acceptInvite
 *    parameters:
 *    - name: tenantId
 *      in: path
 *      required: true
 *      schema:
 *        type: string
 *    responses:
 *      "200":
 *        description: Tenant invite accepted
 *        content: {}
 *      "302":
 *        description: Redirect after accepting tenant invite
 *        content: {}
 *      "401":
 *        description: Unauthorized
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/APIError'
 *      "404":
 *        description: Tenant or invite not found
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/APIError'
 */
export async function PUT(
  config: Config,
  init: RequestInit & { request: Request }
) {
  const yurl = new URL(init.request.url);
  const [, tenantId] = yurl.pathname.replace(/\/+$/, '').split('/').reverse();
  if (!tenantId) {
    return new Response(null, { status: 404 });
  }
  if (!isUUID(tenantId)) {
    return new Response('Invalid tenantId', { status: 400 });
  }
  // convert query params to body on GET requests or bodyless PUT requests
  let hasIncomingBody = init.body != null;
  if (
    !hasIncomingBody &&
    init.request.method !== 'GET' &&
    init.request.body != null
  ) {
    try {
      hasIncomingBody = (await init.request.clone().text()).trim().length > 0;
    } catch {
      hasIncomingBody = true;
    }
  }
  if (
    (init.request.method === 'GET' || !hasIncomingBody) &&
    yurl.searchParams.size > 0
  ) {
    init.body = new URLSearchParams(yurl.searchParams).toString();
  }
  init.method = 'PUT';
  const url = `${apiRoutes(config.apiUrl).INVITE(tenantId)}`;

  const res = await request(url, init, config);
  const location = res?.headers?.get('location');
  if (location) {
    return new Response(res?.body, {
      status: 302,
      headers: res?.headers,
    });
  }
  return res;
}
