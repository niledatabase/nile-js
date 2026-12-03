/* eslint-disable @typescript-eslint/no-explicit-any */
export function isEqual(
  a: any,
  b: any,
  seen: WeakMap<object, Set<object>> = new WeakMap()
): boolean {
  if (a === b || (Number.isNaN(a) && Number.isNaN(b))) return true;

  if (
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    a === null ||
    b === null
  ) {
    return false;
  }

  if (a instanceof Date || b instanceof Date) {
    return (
      a instanceof Date &&
      b instanceof Date &&
      (a.getTime() === b.getTime() ||
        (Number.isNaN(a.getTime()) && Number.isNaN(b.getTime())))
    );
  }

  if (a instanceof RegExp || b instanceof RegExp) {
    return (
      a instanceof RegExp &&
      b instanceof RegExp &&
      a.source === b.source &&
      a.flags === b.flags
    );
  }

  if (Array.isArray(a) !== Array.isArray(b)) return false;

  let seenForA = seen.get(a);
  if (seenForA?.has(b)) {
    return true;
  }
  if (!seenForA) {
    seenForA = new Set();
    seen.set(a, seenForA);
  }
  seenForA.add(b);

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!keysB.includes(key) || !isEqual(a[key], b[key], seen)) {
      return false;
    }
  }

  return true;
}

import { Listener } from './types';

export function createObservableObject<T = Record<string, unknown>>(
  obj: T,
  listenerKeys = ['loading', 'session'],
  eventName = 'objectChange'
) {
  const eventTarget = new EventTarget();
  const listeners = new Map();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handler: ProxyHandler<any> = {
    set(target, key, value) {
      const prev = target[key];
      target[key] = value;
      if (isEqual(prev, value)) return true;

      // only fire on these two for now
      if (listenerKeys.includes(String(key))) {
        eventTarget.dispatchEvent(
          new CustomEvent(eventName, {
            detail: { key, prev, next: value },
          })
        );
      }
      return true;
    },
  };

  return {
    proxy: new Proxy(obj, handler),
    eventTarget,
    addListener(callback: Listener) {
      if (listeners.has(callback)) {
        return;
      }
      const wrappedCallback = (e: Event) => callback((e as CustomEvent).detail);
      listeners.set(callback, wrappedCallback);

      eventTarget.addEventListener(eventName, wrappedCallback);
    },
    removeListener(callback: Listener) {
      const wrappedCallback = listeners.get(callback);
      if (wrappedCallback) {
        eventTarget.removeEventListener(eventName, wrappedCallback);
        listeners.delete(callback);
      }
    },
  };
}
