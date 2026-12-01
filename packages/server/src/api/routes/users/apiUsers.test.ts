import { TENANT_COOKIE } from '../../../utils/constants';
import fetch from '../../utils/request';
import { Config } from '../../../utils/Config';

import route from '.';

const utilRequest = fetch as jest.Mock;
const TENANT_A = '11111111-1111-4111-8111-111111111111';
const TENANT_B = '22222222-2222-4222-8222-222222222222';

jest.mock('../../utils/request', () => jest.fn());
jest.mock('../../utils/auth', () => () => 'a session, relax');

describe('users route', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should 404 on GET users without a tenant id', async () => {
    const _res = new Request('http://thenile.dev', { method: 'GET' });
    const res = await route(
      _res,
      new Config({
        apiUrl: 'http://thenile.dev/v2/databases/testdb',
      })
    );
    expect(res?.status).toEqual(404);
    expect(utilRequest).not.toHaveBeenCalled();
  });

  it('rejects path traversal in tenantId query param and cookie with 400', async () => {
    const traversalReq = new Request(
      'http://thenile.dev/api/users?tenantId=../../admin%23',
      { method: 'GET' }
    );
    const res1 = await route(
      traversalReq,
      new Config({ apiUrl: 'http://thenile.dev/v2/databases/testdb' })
    );
    expect(res1?.status).toEqual(400);
    expect(utilRequest).not.toHaveBeenCalled();

    const cookieTraversalReq = new Request('http://thenile.dev/api/users', {
      method: 'GET',
      headers: { cookie: `${TENANT_COOKIE}=../../secret` },
    });
    const res2 = await route(
      cookieTraversalReq,
      new Config({ apiUrl: 'http://thenile.dev/v2/databases/testdb' })
    );
    expect(res2?.status).toEqual(400);
    expect(utilRequest).not.toHaveBeenCalled();
  });

  it('should post to v2 users', async () => {
    const _res = new Request('http://thenile.dev', { method: 'POST' });
    await route(
      _res,
      new Config({
        apiUrl: 'http://thenile.dev/v2/databases/testdb',
      })
    );
    expect(utilRequest).toHaveBeenCalledWith(
      'http://thenile.dev/v2/databases/testdb/users',
      expect.objectContaining({ method: 'POST' }),
      expect.objectContaining({})
    );
  });

  it('should post to v2 users with tenantId and newTenantName', async () => {
    const _res = new Request(
      `http://thenile.dev?tenantId=${TENANT_A}&newTenantName=456`,
      { method: 'POST' }
    );
    await route(
      _res,
      new Config({
        apiUrl: 'http://thenile.dev/v2/databases/testdb',
      })
    );
    expect(utilRequest).toHaveBeenCalledWith(
      `http://thenile.dev/v2/databases/testdb/users?tenantId=${TENANT_A}&newTenantName=456`,
      expect.objectContaining({ method: 'POST' }),
      expect.objectContaining({})
    );
  });

  it('should GET to v2 tenant users with params', async () => {
    const _res = new Request(`http://localhost:3000?tenantId=${TENANT_A}`, {});
    await route(
      _res,
      new Config({
        apiUrl: 'http://thenile.dev/v2/databases/testdb',
      })
    );
    expect(utilRequest).toHaveBeenCalledWith(
      `http://thenile.dev/v2/databases/testdb/tenants/${TENANT_A}/users`,
      expect.objectContaining({ method: 'GET' }),
      expect.objectContaining({})
    );
  });

  it('should GET to v2 tenant users with cookies', async () => {
    const _res = new Request('http://localhost:3000', {
      headers: new Headers({
        cookie: `token=abunchofgarbage; ${TENANT_COOKIE}=${TENANT_B}`,
      }),
    });
    await route(
      _res,
      new Config({
        apiUrl: 'http://thenile.dev/v2/databases/testdb',
      })
    );
    expect(utilRequest).toHaveBeenCalledWith(
      `http://thenile.dev/v2/databases/testdb/tenants/${TENANT_B}/users`,
      expect.objectContaining({ method: 'GET' }),
      expect.objectContaining({})
    );
  });
});
