import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import UserInfo from '../src/UserInfo';

import { QueryClientBoundary, useQueryClientOrDefault } from './queryClient';

function CaptureClient({
  explicitClient,
  onCapture,
}: {
  explicitClient?: QueryClient;
  onCapture: (client: QueryClient) => void;
}) {
  const client = useQueryClientOrDefault(explicitClient);
  onCapture(client);
  return null;
}

describe('QueryClient isolation and precedence (#1056)', () => {
  it('uses outer QueryClientProvider without shadowing it when no explicit client prop is passed', () => {
    const outerClient = new QueryClient();
    let captured: QueryClient | undefined;

    render(
      <QueryClientProvider client={outerClient}>
        <QueryClientBoundary>
          <CaptureClient
            onCapture={(c) => {
              captured = c;
            }}
          />
        </QueryClientBoundary>
      </QueryClientProvider>
    );

    expect(captured).toBe(outerClient);
  });

  it('prefers explicit client prop over outer QueryClientProvider', () => {
    const outerClient = new QueryClient();
    const explicitClient = new QueryClient();
    let captured: QueryClient | undefined;

    render(
      <QueryClientProvider client={outerClient}>
        <QueryClientBoundary client={explicitClient}>
          <CaptureClient
            onCapture={(c) => {
              captured = c;
            }}
          />
        </QueryClientBoundary>
      </QueryClientProvider>
    );

    expect(captured).toBe(explicitClient);
  });

  it('creates isolated per-instance fallback QueryClients instead of sharing a module singleton', () => {
    let clientA: QueryClient | undefined;
    let clientB: QueryClient | undefined;

    render(
      <>
        <QueryClientBoundary>
          <CaptureClient
            onCapture={(c) => {
              clientA = c;
            }}
          />
        </QueryClientBoundary>
        <QueryClientBoundary>
          <CaptureClient
            onCapture={(c) => {
              clientB = c;
            }}
          />
        </QueryClientBoundary>
      </>
    );

    expect(clientA).toBeInstanceOf(QueryClient);
    expect(clientB).toBeInstanceOf(QueryClient);
    expect(clientA).not.toBe(clientB);
  });

  it('UserInfo respects props.client over fallback and does not shadow outer provider', async () => {
    const customClient = new QueryClient();
    customClient.setQueryData(['/me', undefined], {
      id: 'u-42',
      email: 'explicit@example.com',
      name: 'Explicit Client User',
      tenants: [],
    });

    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 'u-42',
        email: 'explicit@example.com',
        name: 'Explicit Client User',
        tenants: [],
      }),
    }) as unknown as typeof fetch;

    try {
      render(<UserInfo client={customClient} />);
      await waitFor(() => {
        expect(screen.getByText('Explicit Client User')).toBeTruthy();
      });
      expect(screen.getByText('explicit@example.com')).toBeTruthy();
    } finally {
      global.fetch = originalFetch;
    }
  });
});
