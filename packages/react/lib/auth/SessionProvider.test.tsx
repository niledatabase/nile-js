import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { auth } from '@niledatabase/client';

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
          key: 'nextauth.message',
          newValue: JSON.stringify({
            event: 'session',
            data: { trigger: 'getSession' },
            timestamp: Math.floor(Date.now() / 1000),
          }),
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId('status').textContent).toBe('authenticated');
    });
    expect(screen.getByTestId('email').textContent).toBe('bob@example.com');
  });
});
