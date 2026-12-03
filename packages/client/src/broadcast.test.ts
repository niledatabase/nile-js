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
});
