import {
  EnvConfig,
  getPassword,
  getSecureCookies,
  getUsername,
} from './envVars';

describe('env vars', () => {
  const prevURL = process.env.NILEDB_POSTGRES_URL;
  const prevUser = process.env.NILEDB_USER;
  const prevPass = process.env.NILEDB_PASSWORD;
  let config: EnvConfig;
  beforeEach(() => {
    config = {
      config: {
        logger: () => ({
          info: jest.fn,
          warn: jest.fn,
          error: jest.fn,
          debug: jest.fn,
          silly: jest.fn,
        }),
      },
    };
  });
  afterAll(() => {
    process.env.NILEDB_POSTGRES_URL = prevURL;
    process.env.NILEDB_USER = prevUser;
    process.env.NILEDB_PASSWORD = prevPass;
  });
  it('prefers the username/password from the env vars over NILEDB_POSTGRES_URL', () => {
    const password = 'password';
    const username = 'username';
    process.env.NILEDB_POSTGRES_URL = `postgres://${username}:${password}@us-west-2.db.dev.thenile.dev/niledb_cyan_tree`;
    expect(getPassword(config)).toEqual(prevPass);
    expect(getUsername(config)).toEqual(prevUser);
  });
  it('gets a username/password from NILEDB_POSTGRES_URL', () => {
    const password = 'password';
    const username = 'username';
    process.env.NILEDB_PASSWORD = '';
    process.env.NILEDB_USER = '';
    process.env.NILEDB_POSTGRES_URL = `postgres://${username}:${password}@us-west-2.db.dev.thenile.dev/niledb_cyan_tree`;
    expect(getPassword(config)).toEqual(password);
    expect(getUsername(config)).toEqual(username);
  });
  it('leaves username/password alone if it is not in the NILEDB_POSTGRES_URL', () => {
    const password = 'password';
    const username = 'username';
    process.env.NILEDB_USER = 'username';
    process.env.NILEDB_PASSWORD = 'password';
    process.env.NILEDB_POSTGRES_URL =
      'postgres://us-west-2.db.dev.thenile.dev/niledb_cyan_tree';
    expect(getPassword(config)).toEqual(password);
    expect(getUsername(config)).toEqual(username);
  });

  it('parses NILEDB_SECURECOOKIES="false" and "0" as false and "true"/"1" as true (#1060)', () => {
    const prevSecure = process.env.NILEDB_SECURECOOKIES;
    try {
      process.env.NILEDB_SECURECOOKIES = 'false';
      expect(getSecureCookies(config)).toBe(false);
      process.env.NILEDB_SECURECOOKIES = '0';
      expect(getSecureCookies(config)).toBe(false);
      process.env.NILEDB_SECURECOOKIES = 'true';
      expect(getSecureCookies(config)).toBe(true);
      process.env.NILEDB_SECURECOOKIES = '1';
      expect(getSecureCookies(config)).toBe(true);
      delete process.env.NILEDB_SECURECOOKIES;
      expect(getSecureCookies(config)).toBeUndefined();
    } finally {
      if (prevSecure === undefined) {
        delete process.env.NILEDB_SECURECOOKIES;
      } else {
        process.env.NILEDB_SECURECOOKIES = prevSecure;
      }
    }
  });
});
