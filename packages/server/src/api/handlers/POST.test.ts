import {
  appRoutes,
  DefaultNileAuthRoutes,
  NileAuthRoutes,
} from '../utils/routes';
import { Config } from '../../utils/Config';
import { HEADER_ORIGIN, HEADER_SECURE_COOKIES } from '../../utils/constants';

import POSTER from './POST';

jest.mock('../utils/auth', () => () => 'a session, relax');
const TEST_TENANT_ID = '11111111-1111-4111-8111-111111111111';
const TEST_USER_ID = '22222222-2222-4222-8222-222222222222';

describe('poster', () => {
  const apiGet = POSTER(
    appRoutes(),
    new Config({ apiUrl: 'http://thenile.dev/v2/databases/testdb' })
  );
  (global.fetch as jest.Mock) = jest.fn();

  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  [...Object.values(NileAuthRoutes), ...Object.values(DefaultNileAuthRoutes)]
    .filter(
      (str) =>
        str !== DefaultNileAuthRoutes.USER_TENANTS &&
        str !== DefaultNileAuthRoutes.USERS &&
        str !== DefaultNileAuthRoutes.USER &&
        str !== DefaultNileAuthRoutes.ME &&
        str !== DefaultNileAuthRoutes.TENANT_USER &&
        str !== DefaultNileAuthRoutes.INVITES
    )
    .forEach((key) => {
      it(`matches ${key} `, async () => {
        const headersArray: { key: string; value: string }[] = [];
        let params: Request = {} as Request;

        const init = {
          method: 'POST',
          headers: new Headers({
            host: 'http://localhost:3000',
          }),
        };
        const resolvedKey = key
          .replace('{tenantId}', TEST_TENANT_ID)
          .replace('{userId}', TEST_USER_ID);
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

  it('returns 204 no-op on POST /api/_log when debug is disabled', async () => {
    const req = new Request('http://localhost:3001/api/_log', {
      method: 'POST',
      body: JSON.stringify({ message: 'flood' }),
    });
    const res = (await apiGet(req)) as Response;
    expect(res.status).toBe(204);
  });

  it('sanitizes control chars and truncates oversized bodies on POST /api/_log when debug is enabled', async () => {
    const errorMock = jest.fn();
    const debugPoster = POSTER(
      appRoutes(),
      new Config({
        apiUrl: 'http://thenile.dev/v2/databases/testdb',
        debug: true,
        logger: () => ({
          info: jest.fn(),
          warn: jest.fn(),
          debug: jest.fn(),
          error: errorMock,
          silly: jest.fn(),
        }),
      })
    );

    const oversized = new Request('http://localhost:3001/api/_log', {
      method: 'POST',
      body: 'a'.repeat(5000),
    });
    expect(((await debugPoster(oversized)) as Response).status).toBe(200);
    expect(errorMock).toHaveBeenCalledWith(
      expect.stringMatching(/^a{4096}\.\.\.\[truncated\]$/)
    );

    const injected = new Request('http://localhost:3001/api/_log', {
      method: 'POST',
      body: 'hello\r\n\x1b[31mFAKE_LOG\x1b[0m',
    });
    expect(((await debugPoster(injected)) as Response).status).toBe(200);
    expect(errorMock).toHaveBeenCalledWith('hello  FAKE_LOG');
  });
});
