import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { auth } from '@niledatabase/client';

import SignedOut from '../../src/SignedOut';

import { SessionProvider, useSession } from './index';

function SessionDisplay() {
  const { data, status, update } = useSession();
  const email = data ? data.email : 'none';

  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="email">{email}</span>
      <button type="button" onClick={() => void update()}>
        refresh
      </button>
    </div>
  );
}

describe('SessionProvider reactivity', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    auth.state.session = undefined;
    auth.state.lastSync = 0;
    auth.state.loading = true;
    auth.status = null;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('re-renders consumers when session loads, updates, and signs out', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => ({
          id: 'user-1',
          email: 'alice@example.com',
          expires: '2099-01-01T00:00:00Z',
          user: { id: 'user-1', email: 'alice@example.com' },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => ({}),
      });
    global.fetch = fetchMock as unknown as typeof fetch;

    render(
      <SessionProvider baseUrl="http://localhost:3000">
        <SessionDisplay />
      </SessionProvider>
    );

    expect(screen.getByTestId('status').textContent).toBe('loading');

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('authenticated');
    });
    expect(screen.getByTestId('email').textContent).toBe('alice@example.com');

    // Server now returns empty object {} (signed out) -> must clear session and re-render
    await act(async () => {
      await auth.refreshSession();
    });

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('unauthenticated');
    });
    expect(screen.getByTestId('email').textContent).toBe('none');
  });

  it('re-renders on cross-tab storage broadcast events', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => ({}),
      })
      .mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => ({
          id: 'user-2',
          email: 'bob@example.com',
          expires: '2099-01-01T00:00:00Z',
          user: { id: 'user-2', email: 'bob@example.com' },
        }),
      });
    global.fetch = fetchMock as unknown as typeof fetch;

    render(
      <SessionProvider baseUrl="http://localhost:3000">
        <SessionDisplay />
      </SessionProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('unauthenticated');
    });

    // Simulate another tab signing in and broadcasting via localStorage storage event
    await act(async () => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'nileauth.message',
          newValue: JSON.stringify({
            event: 'session',
            data: { trigger: 'getSession' },
            timestamp: Date.now(),
          }),
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('authenticated');
    });
    expect(screen.getByTestId('email').textContent).toBe('bob@example.com');
  });

  it('preserves session under React.StrictMode without wiping auth.state on effect cleanup (#1063)', async () => {
    const sessionObj = {
      id: 'user-3',
      email: 'strict@example.com',
      expires: '2099-01-01T00:00:00Z',
      user: {
        id: 'user-3',
        name: 'Strict User',
        image: '',
        email: 'strict@example.com',
        emailVerified: undefined,
      },
    };

    render(
      <React.StrictMode>
        <SessionProvider baseUrl="http://localhost:3000" session={sessionObj}>
          <SessionDisplay />
        </SessionProvider>
      </React.StrictMode>
    );

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('authenticated');
    });
    expect(screen.getByTestId('email').textContent).toBe('strict@example.com');
    expect(auth.state.session).toEqual(sessionObj);
  });

  it('renders SignedOut children when startSession is a 401 Response (#1063)', async () => {
    const OriginalResponse = global.Response;
    class FakeResponse {
      ok: boolean;
      status: number;
      constructor(_body: unknown, init?: { status?: number }) {
        this.status = init?.status ?? 200;
        this.ok = this.status >= 200 && this.status < 300;
      }
    }
    (global as unknown as { Response: unknown }).Response = FakeResponse;

    try {
      const fetchMock = jest.fn().mockResolvedValue({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => ({}),
      });
      global.fetch = fetchMock as unknown as typeof fetch;

      const unauthorized = new FakeResponse(null, {
        status: 401,
      }) as unknown as Response;
      render(
        <SignedOut baseUrl="http://localhost:3000" session={unauthorized}>
          <span>Please sign in</span>
        </SignedOut>
      );

      await waitFor(() => {
        expect(screen.getByText('Please sign in')).toBeTruthy();
      });
    } finally {
      (global as unknown as { Response: unknown }).Response = OriginalResponse;
    }
  });

  it('hydrates SSR HTML cleanly even when client auth.state.baseUrl differs from localhost', async () => {
    const previousBaseUrl = auth.state.baseUrl;
    const previousBasePath = auth.state.basePath;
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      clone: () => ({ ok: true }),
      json: async () => ({}),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    function SnapshotReader() {
      const session = useSession();
      return (
        <pre data-testid="snapshot">
          {JSON.stringify({
            basePath: session.state.basePath,
            baseUrl: session.state.baseUrl,
            loading: session.state.loading,
          })}
        </pre>
      );
    }

    try {
      // Simulate hydrating on a deployed non-localhost domain where browser
      // window.location.origin differs from Node SSR's localhost fallback.
      auth.state.baseUrl = 'https://deployed.example.com';
      auth.state.basePath = '/custom-api';

      const container = document.createElement('div');
      container.innerHTML =
        '<pre data-testid="snapshot">{&quot;basePath&quot;:&quot;/api&quot;,&quot;baseUrl&quot;:&quot;&quot;,&quot;loading&quot;:true}</pre>';
      document.body.appendChild(container);

      try {
        const onRecoverableError = jest.fn();
        render(
          <SessionProvider>
            <SnapshotReader />
          </SessionProvider>,
          { container, hydrate: true, onRecoverableError }
        );

        await waitFor(() => {
          const text = screen.getByTestId('snapshot').textContent;
          expect(text).toContain('"baseUrl":"https://deployed.example.com"');
          expect(text).toContain('"loading":false');
        });
        expect(onRecoverableError).not.toHaveBeenCalled();
        expect(consoleErrorSpy).not.toHaveBeenCalled();
      } finally {
        container.remove();
      }
    } finally {
      auth.state.baseUrl = previousBaseUrl;
      auth.state.basePath = previousBasePath;
    }
  });

  it('does not revert status to loading or unmount children during background visibilitychange refetches', async () => {
    let resolveBackground!: (v: unknown) => void;
    const backgroundPromise = new Promise((r) => {
      resolveBackground = r;
    });

    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => ({
          id: 'user-1',
          email: 'alice@example.com',
          expires: '2099-01-01T00:00:00Z',
          user: { id: 'user-1', email: 'alice@example.com' },
        }),
      })
      .mockImplementationOnce(() => backgroundPromise);
    global.fetch = fetchMock as unknown as typeof fetch;

    const mountCount = jest.fn();
    function ChildInput() {
      React.useEffect(() => {
        mountCount();
      }, []);
      const { status } = useSession();
      return <span data-testid="child-status">{status}</span>;
    }

    render(
      <SessionProvider baseUrl="http://localhost:3000">
        <ChildInput />
      </SessionProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('child-status').textContent).toBe(
        'authenticated'
      );
    });
    expect(mountCount).toHaveBeenCalledTimes(1);

    // Expire the 5s cache and simulate returning to the tab
    auth.state.lastSync = Date.now() - 10_000;
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    });

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    // While background refetch is in flight, status must remain authenticated (never flash loading)
    expect(screen.getByTestId('child-status').textContent).toBe(
      'authenticated'
    );
    expect(mountCount).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveBackground({
        ok: true,
        clone: () => ({ ok: true }),
        json: async () => ({
          id: 'user-1',
          email: 'alice@example.com',
          expires: '2099-01-01T00:00:00Z',
          user: { id: 'user-1', email: 'alice@example.com' },
        }),
      });
      await backgroundPromise;
    });

    expect(screen.getByTestId('child-status').textContent).toBe(
      'authenticated'
    );
    expect(mountCount).toHaveBeenCalledTimes(1);
  });
});
