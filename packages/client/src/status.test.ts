import { getStatus } from './status';
import type { ActiveSession, JWT } from './types';

describe('getStatus', () => {
  it('returns loading whenever load is true, even if a session exists', () => {
    const session: JWT = {
      email: 'user@example.com',
      sub: 'u1',
      id: 'u1',
      iat: 1,
      exp: 2,
      jti: 'j1',
    };
    expect(getStatus(true, null)).toBe('loading');
    expect(getStatus(true, undefined)).toBe('loading');
    expect(getStatus(true, session)).toBe('loading');
  });

  it('returns authenticated when not loading and a session is present', () => {
    const session: ActiveSession = {
      id: 'u1',
      email: 'user@example.com',
      expires: '2030-01-01T00:00:00.000Z',
    };
    expect(getStatus(false, session)).toBe('authenticated');
  });

  it('returns unauthenticated when not loading and session is null or undefined', () => {
    expect(getStatus(false, null)).toBe('unauthenticated');
    expect(getStatus(false, undefined)).toBe('unauthenticated');
  });
});
