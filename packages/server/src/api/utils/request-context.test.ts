import { Config } from '../../utils/Config';
import { ExtensionState } from '../../types';

import { ctx, defaultContext, withNileContext } from './request-context';

describe('withNileContext', () => {
  it('applies extension overrides before running callback', async () => {
    const runExtensionsMock = jest.fn(async (state: ExtensionState) => {
      if (state === ExtensionState.withContext) {
        ctx.set({
          headers: new Headers({ cookie: 'foo=bar' }),
          tenantId: 'ext-tenant',
        });
      }
    });

    const config = {
      context: {
        headers: new Headers(),
        tenantId: undefined,
        userId: undefined,
      },
      extensions: [jest.fn()],
      extensionCtx: { runExtensions: runExtensionsMock },
    } as unknown as Config;

    await ctx.run({ headers: new Headers() }, async () => {
      await withNileContext(config, async () => {
        const active = ctx.get();
        expect(active.headers.get('cookie')).toBe('foo=bar');
        expect(active.tenantId).toBe('ext-tenant');
      });
    });

    const withContextCalls = runExtensionsMock.mock.calls.filter(
      ([state]) => state === ExtensionState.withContext
    );
    expect(withContextCalls).toHaveLength(1);
  });

  it('never shares or mutates defaultContext.headers when ctx.get() is called outside ctx.run()', () => {
    const outside1 = ctx.get();
    outside1.headers.set('cookie', 'poisoned=1');

    const outside2 = ctx.get();
    expect(outside2.headers.get('cookie')).toBeNull();
    expect(defaultContext.headers.get('cookie')).toBeNull();
  });

  it('keeps explicit overrides above extension values and runs extensions once', async () => {
    const runExtensionsMock = jest.fn(async (state: ExtensionState) => {
      if (state === ExtensionState.withContext) {
        ctx.set({
          headers: new Headers({ cookie: 'from-ext=1' }),
          tenantId: 'ext-tenant',
        });
      }
    });

    const config = {
      context: {
        headers: new Headers(),
        tenantId: undefined,
        userId: undefined,
      },
      extensions: [jest.fn()],
      extensionCtx: { runExtensions: runExtensionsMock },
    } as unknown as Config;

    await withNileContext(
      config,
      async () => {
        // Nested SDK call must not re-run extensions or clobber explicit tenantId
        await withNileContext(config, async () => {
          const active = ctx.get();
          expect(active.tenantId).toBe('explicit-tenant');
          expect(active.headers.get('cookie')).toBe('from-ext=1');
        });
      },
      { overrides: { tenantId: 'explicit-tenant' } }
    );

    const withContextCalls = runExtensionsMock.mock.calls.filter(
      ([state]) => state === ExtensionState.withContext
    );
    expect(withContextCalls).toHaveLength(1);
  });

  it('does not leak context via getLastUsed() outside an active ALS run', async () => {
    await ctx.run(
      { tenantId: 'secret-tenant', headers: new Headers({ cookie: 's=1' }) },
      async () => {
        expect(ctx.getLastUsed().tenantId).toBe('secret-tenant');
      }
    );

    expect(ctx.getLastUsed().tenantId).toBeUndefined();
    expect(ctx.getLastUsed().headers.get('cookie')).toBeNull();
  });

  it('preserves intra-call ctx.set mutations across nested withNileContext calls on the same imperative scoped handle', async () => {
    const scopedConfig = {
      isScoped: true,
      skipDefaultExtensions: true,
      context: {
        headers: new Headers(),
        tenantId: 'tenant-1',
        userId: undefined,
      },
    } as unknown as Config;

    const otherScopedConfig = {
      isScoped: true,
      skipDefaultExtensions: true,
      context: {
        headers: new Headers({ cookie: 'other=1' }),
        tenantId: 'tenant-2',
        userId: undefined,
      },
    } as unknown as Config;

    await withNileContext(scopedConfig, async () => {
      // Simulate obtainCsrf setting a CSRF cookie inside signIn()
      ctx.set({ headers: new Headers({ cookie: 'nile.csrf-token=tok123' }) });

      // Nested call on the SAME scoped handle (e.g. signIn -> callback) must see the CSRF cookie
      await withNileContext(scopedConfig, async () => {
        expect(ctx.get().headers.get('cookie')).toBe('nile.csrf-token=tok123');
      });

      // Nested call on a DIFFERENT scoped handle must still use its own bound context
      await withNileContext(otherScopedConfig, async () => {
        expect(ctx.get().tenantId).toBe('tenant-2');
        expect(ctx.get().headers.get('cookie')).toBe('other=1');
      });
    });

    // After outer call completes, mutations sync back to scopedConfig.context
    expect(scopedConfig.context.headers?.get('cookie')).toBe(
      'nile.csrf-token=tok123'
    );
  });
});
