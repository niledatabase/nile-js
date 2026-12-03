import { createObservableObject, isEqual } from './observable';

describe('observable isEqual (#1067)', () => {
  it('compares Date objects by timestamp instead of Object.keys', () => {
    expect(isEqual(new Date(1000), new Date(2000))).toBe(false);
    expect(isEqual(new Date(1000), new Date(1000))).toBe(true);
    expect(isEqual(new Date(NaN), new Date(NaN))).toBe(true);
    expect(isEqual(new Date(1000), {})).toBe(false);
  });

  it('handles circular object references without infinite recursion', () => {
    const a: Record<string, unknown> = { name: 'node' };
    a.self = a;

    const b: Record<string, unknown> = { name: 'node' };
    b.self = b;

    const c: Record<string, unknown> = { name: 'other' };
    c.self = c;

    expect(isEqual(a, b)).toBe(true);
    expect(isEqual(a, c)).toBe(false);
  });

  it('notifies listeners when a Date property changes', () => {
    const { proxy, addListener } = createObservableObject<{
      session: { expires: Date } | null;
    }>({ session: { expires: new Date(1000) } }, ['session']);
    const listener = jest.fn();
    addListener(listener);

    proxy.session = { expires: new Date(2000) };
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
