import Authorizer from './Authorizer';
import { proxyLogger } from './logger';

describe('proxyLogger (#1062)', () => {
  const originalSendBeacon = navigator.sendBeacon;
  const originalFetch = global.fetch;

  afterEach(() => {
    Object.defineProperty(navigator, 'sendBeacon', {
      configurable: true,
      writable: true,
      value: originalSendBeacon,
    });
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('does not throw on Error, undefined metadata, or frozen objects, and posts to apiBaseUrl/_log', () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const consoleWarn = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);
    const sendBeacon = jest.fn<boolean, [string, (BodyInit | null)?]>(
      () => true
    );
    Object.defineProperty(navigator, 'sendBeacon', {
      configurable: true,
      writable: true,
      value: sendBeacon,
    });

    const authorizer = new Authorizer({
      baseUrl: 'https://auth.example.com',
      basePath: '/custom/api',
    });
    const log = proxyLogger(undefined, authorizer);

    const err = new Error('boom');
    expect(() => log.error('CLIENT_SESSION_ERROR', err)).not.toThrow();
    expect(sendBeacon).toHaveBeenCalledWith(
      'https://auth.example.com/custom/api/_log',
      expect.any(URLSearchParams)
    );
    const firstBody = sendBeacon.mock.calls[0][1] as URLSearchParams;
    expect(firstBody.get('client')).toBe('true');
    expect(firstBody.get('message')).toBe('boom');

    // Warn with no metadata must not throw
    expect(() => log.warn('DEBUG_ENABLED')).not.toThrow();

    // Frozen metadata object with nested Error must not be mutated or throw
    const frozenMeta = Object.freeze({
      error: new Error('nested'),
      url: '/api/session',
    });
    expect(() => log.error('CLIENT_FETCH_ERROR', frozenMeta)).not.toThrow();
    expect(frozenMeta.error).toBeInstanceOf(Error);

    consoleError.mockRestore();
    consoleWarn.mockRestore();
  });
});
