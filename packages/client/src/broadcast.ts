/** Returns the number of milliseconds elapsed since January 1, 1970 00:00:00 UTC. */
export function now() {
  return Date.now();
}

export interface BroadcastMessage {
  event?: 'session';
  data?: { trigger?: 'signout' | 'getSession' };
  clientId: string;
  timestamp: number;
  nonce?: number;
}

function createClientId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Inspired by [Broadcast Channel API](https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API)
 * Only not using it directly, because Safari does not support it.
 *
 * https://caniuse.com/?search=broadcastchannel
 */
const LEGACY_CHANNEL_NAME = 'nextauth.message';

export function BroadcastChannel(name = 'nileauth.message') {
  const clientId = createClientId();
  let nonce = 0;

  return {
    /** Get notified by other tabs/windows. */
    receive(onReceive: (message: BroadcastMessage) => void) {
      if (typeof window === 'undefined') {
        return () => undefined;
      }
      const handler = (event: StorageEvent) => {
        const matchesDefaultLegacy =
          name === 'nileauth.message' && event.key === LEGACY_CHANNEL_NAME;
        if (event.key !== name && !matchesDefaultLegacy) return;
        let message: BroadcastMessage;
        try {
          message = JSON.parse(event.newValue ?? '{}');
        } catch {
          return;
        }
        if (message?.event !== 'session' || !message?.data) return;

        onReceive(message);
      };
      window.addEventListener('storage', handler);
      return () => window.removeEventListener('storage', handler);
    },
    /** Notify other tabs/windows. */
    post(message: Record<string, unknown>) {
      if (typeof window === 'undefined') return;
      try {
        nonce += 1;
        localStorage.setItem(
          name,
          JSON.stringify({
            ...message,
            clientId,
            timestamp: now(),
            nonce,
          })
        );
      } catch {
        /**
         * The localStorage API isn't always available.
         * It won't work in private mode prior to Safari 11 for example.
         * Notifications are simply dropped if an error is encountered.
         */
      }
    },
  };
}

export const broadcast = BroadcastChannel();
