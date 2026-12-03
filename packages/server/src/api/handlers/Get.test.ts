import { HEADER_ORIGIN, HEADER_SECURE_COOKIES } from '../../utils/constants';
import { Config } from '../../utils/Config';
import {
  appRoutes,
  DefaultNileAuthRoutes,
  NileAuthRoutes,
} from '../utils/routes';

import GETTER from './GET';

jest.mock('../utils/auth', () => () => 'a session, relax');

const TEST_TENANT_ID = '11111111-1111-4111-8111-111111111111';
const TEST_USER_ID = '22222222-2222-4222-8222-222222222222';

describe('getter', () => {
  const apiGet = GETTER(
    appRoutes(),
    new Config({
      apiUrl: 'http://thenile.dev/v2/databases/testdb',
      tenantId: TEST_TENANT_ID,
    })
  );
  global.fetch = jest.fn();

  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  [...Object.values(NileAuthRoutes), ...Object.values(DefaultNileAuthRoutes)]
    .filter(
      (str: string) =>
        DefaultNileAuthRoutes.SIGNUP !== str &&
        DefaultNileAuthRoutes.TENANT_USER !== str &&
        DefaultNileAuthRoutes.USER_TENANTS !== str &&
        NileAuthRoutes.MULTI_FACTOR !== str
    )
    .forEach((key) => {
      it(`matches ${key} `, async () => {
        const headersArray: { key: string; value: string }[] = [];
        let params: Request = {} as Request;

        const init = {
          method: 'GET',
          headers: new Headers({
            host: 'http://localhost:3000',
          }),
        };
        const resolvedKey = key
          .replace('{tenantId}', TEST_TENANT_ID)
          .replace('{userId}', TEST_USER_ID);
        const url = `http://localhost:3001/api${resolvedKey}`;

        (global.fetch as jest.Mock) = jest.fn((url, p) => {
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
