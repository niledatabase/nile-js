import { BroadcastChannel } from './broadcast';

describe('BroadcastChannel (#1062)', () => {
  it('ignores malformed JSON in storage events without throwing', () => {
    const channel = BroadcastChannel('test.channel');
    const onReceive = jest.fn();
    const unsubscribe = channel.receive(onReceive);

    const malformedEvent = new StorageEvent('storage', {
      key: 'test.channel',
      newValue: '{not-valid-json',
    });

    expect(() => window.dispatchEvent(malformedEvent)).not.toThrow();
    expect(onReceive).not.toHaveBeenCalled();

    const validEvent = new StorageEvent('storage', {
      key: 'test.channel',
      newValue: JSON.stringify({
        event: 'session',
        data: { trigger: 'getSession' },
      }),
    });
    window.dispatchEvent(validEvent);
    expect(onReceive).toHaveBeenCalledTimes(1);

    unsubscribe();
  });

  it('uses nileauth.message key, populates clientId, and produces distinct rapid payloads (#1067)', () => {
    localStorage.clear();
    const channel = BroadcastChannel();
    channel.post({ event: 'session', data: { trigger: 'getSession' } });
    const first = localStorage.getItem('nileauth.message');
    expect(first).toBeTruthy();
    const parsedFirst = JSON.parse(first as string);
    expect(typeof parsedFirst.clientId).toBe('string');
    expect(parsedFirst.clientId.length).toBeGreaterThan(0);
    expect(parsedFirst.timestamp).toBeGreaterThan(1_000_000_000_000);
    expect(parsedFirst.nonce).toBe(1);

    channel.post({ event: 'session', data: { trigger: 'getSession' } });
    const second = localStorage.getItem('nileauth.message');
    expect(second).not.toBe(first);
    expect(JSON.parse(second as string).nonce).toBe(2);
  });
});
