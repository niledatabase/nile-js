import * as React from 'react';
import { useContext, useRef, useState } from 'react';
import {
  QueryClient,
  QueryClientContext,
  QueryClientProvider,
} from '@tanstack/react-query';

let browserFallbackQueryClient: QueryClient | null = null;

function getBrowserFallbackQueryClient(): QueryClient {
  if (!browserFallbackQueryClient) {
    browserFallbackQueryClient = new QueryClient();
  }
  return browserFallbackQueryClient;
}

/**
 * Resolves a TanStack `QueryClient` in priority order:
 * 1. Explicit `client` prop
 * 2. Surrounding `<QueryClientProvider>` context
 * 3. In the browser: a shared browser-only fallback `QueryClient` so standalone
 *    hooks (`useTenants` + `useTenantId`, `useMe`) share cache without requiring
 *    a top-level `<QueryClientProvider>`. On SSR (`typeof window === 'undefined'`),
 *    creates a per-component-instance `QueryClient` to prevent cross-request leaks.
 */
export function useQueryClientOrDefault(client?: QueryClient): QueryClient {
  const contextClient = useContext(QueryClientContext);
  const [ssrFallback] = useState<QueryClient | null>(() =>
    client || contextClient || typeof window !== 'undefined'
      ? null
      : new QueryClient()
  );
  const lateFallbackRef = useRef<QueryClient | null>(null);

  if (client) {
    return client;
  }
  if (contextClient) {
    return contextClient;
  }
  if (typeof window !== 'undefined') {
    return getBrowserFallbackQueryClient();
  }
  if (ssrFallback) {
    return ssrFallback;
  }
  if (!lateFallbackRef.current) {
    lateFallbackRef.current = new QueryClient();
  }
  return lateFallbackRef.current;
}

/**
 * Provides a `QueryClientProvider` only when an explicit `client` prop is passed
 * or when no surrounding `QueryClientProvider` exists in React context.
 * Creates an isolated per-boundary `QueryClient` so separate component trees /
 * SSR requests never leak cache.
 */
export function QueryClientBoundary({
  client,
  children,
}: {
  client?: QueryClient;
  children: React.ReactNode;
}): React.ReactElement {
  const contextClient = useContext(QueryClientContext);
  const [boundaryClient] = useState<QueryClient | null>(() =>
    client || contextClient ? null : new QueryClient()
  );

  if (!client && contextClient) {
    return <>{children}</>;
  }

  const resolvedClient = client ?? boundaryClient ?? new QueryClient();

  return (
    <QueryClientProvider client={resolvedClient}>
      {children}
    </QueryClientProvider>
  );
}
