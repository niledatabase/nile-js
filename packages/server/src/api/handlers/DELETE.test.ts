import { appRoutes, DefaultNileAuthRoutes } from '../utils/routes';
import { Config } from '../../utils/Config';
import { HEADER_ORIGIN, HEADER_SECURE_COOKIES } from '../../utils/constants';

import DELETER from './DELETE';

jest.mock('../utils/auth', () => () => 'a session, relax');
const TEST_TENANT_ID = '11111111-1111-4111-8111-111111111111';
const TEST_USER_ID = '22222222-2222-4222-8222-222222222222';
const TEST_INVITE_ID = '33333333-3333-4333-8333-333333333333';

describe('DELETER', () => {
  const apiGet = DELETER(
    appRoutes(),
    new Config({ apiUrl: 'http://thenile.dev/v2/databases/testdb' })
  );
  global.fetch = jest.fn();

  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  [
    DefaultNileAuthRoutes.TENANT,
    `${DefaultNileAuthRoutes.TENANT_USER}/link`,
    `${DefaultNileAuthRoutes.INVITE}/{inviteId}`,
    DefaultNileAuthRoutes.ME,
  ].forEach((key) => {
    it(`matches ${key} `, async () => {
      const headersArray: { key: string; value: string }[] = [];
      let params: Request = {} as Request;
      const init = {
        method: 'DELETE',
        headers: new Headers({
          host: 'http://localhost:3000',
        }),
      };
      const resolvedKey = key
        .replace('{tenantId}', TEST_TENANT_ID)
        .replace('{userId}', TEST_USER_ID)
        .replace('{inviteId}', TEST_INVITE_ID);
      const url = `http://localhost:3001/api${resolvedKey}`;

      //@ts-expect-error - fetch
      global.fetch = jest.fn((url, p) => {
        if (p) {
          params = new Request(url, p);
        }
        return Promise.resolve({ status: 200 });
      });
      const fn = await apiGet(new Request(url, init));

      expect(fn).toBeTruthy();
      expect((fn as Response)?.status).toEqual(200);
      params.headers.forEach((value, key) => {
        if (key !== 'content-type') {
          headersArray.push({ key, value });
        }
      });
      expect(headersArray).toEqual([
        { key: 'host', value: 'localhost:3001' },
        { key: HEADER_ORIGIN, value: 'http://localhost:3001' },
        { key: HEADER_SECURE_COOKIES, value: 'false' },
      ]);
    });
  });
});
