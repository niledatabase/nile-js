import auth from '../../../../utils/auth';
import fetch from '../../../../utils/request';
import { apiRoutes, isUUID } from '../../../../utils/routes';
import { Config } from '../../../../../utils/Config';

/**
 * @swagger
 * /api/tenants/{tenantId}/users:
 *   post:
 *    tags:
 *    - users
 *    summary: Create a user in a tenant
 *    description: Creates a new user and associates that user with the specified
 *      tenant.
 *    operationId: createTenantUser
 *    parameters:
 *    - name: tenantId
 *      in: path
 *      required: true
 *      schema:
 *        type: string
 *    requestBody:
 *      description: |
 *        The email and password combination the user will use to authenticate.
 *        The `name` is optional; if provided it will be recorded in the `users` table.
 *      content:
 *        application/json:
 *          schema:
 *            $ref: '#/components/schemas/CreateBasicUserRequest'
 *          examples:
 *            Create User Request:
 *              summary: Creates a user with basic credentials
 *              description: Create User Request
 *              value:
 *                email: a.user@somedomain.com
 *                password: somepassword
 *                name: A. User
 *    responses:
 *      "201":
 *        description: User created
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/User'
 */
export async function POST(
  config: Config,
  init: RequestInit & { request: Request }
) {
  const session = await auth(init.request, config);

  if (!session) {
    return new Response(null, { status: 401 });
  }
  const yurl = new URL(init.request.url);
  const [, tenantId] = yurl.pathname.replace(/\/+$/, '').split('/').reverse();
  if (!isUUID(tenantId)) {
    return new Response('Invalid tenantId', { status: 400 });
  }
  let hasIncomingBody = init.body != null;
  if (!hasIncomingBody && init.request.body != null) {
    try {
      const incomingText = await init.request.clone().text();
      hasIncomingBody = incomingText.trim().length > 0;
    } catch {
      hasIncomingBody = true;
    }
  }
  if (!hasIncomingBody) {
    const sessionEmail = session.email ?? session.user?.email;
    init.body = JSON.stringify({ email: sessionEmail });
  }
  init.method = 'POST';
  const url = apiRoutes(config.apiUrl).TENANT_USERS(tenantId);

  return await fetch(url, init, config);
}
