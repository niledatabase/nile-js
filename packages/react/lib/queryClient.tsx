import React, { useContext, useRef, useState } from 'react';
import {
  QueryClient,
  QueryClientContext,
  QueryClientProvider,
} from '@tanstack/react-query';

/**
 * Resolves a TanStack `QueryClient` in priority order:
 * 1. Explicit `client` prop
 * 2. Surrounding `<QueryClientProvider>` context
 * 3. A lazily created, per-component-instance `QueryClient` (never a module-level singleton)
 */
export function useQueryClientOrDefault(client?: QueryClient): QueryClient {
  const contextClient = useContext(QueryClientContext);
  const [initialFallback] = useState<QueryClient | null>(() =>
    client || contextClient ? null : new QueryClient()
  );
  const lateFallbackRef = useRef<QueryClient | null>(null);

  if (client) {
    return client;
  }
  if (contextClient) {
    return contextClient;
  }
  if (initialFallback) {
    return initialFallback;
  }
  if (!lateFallbackRef.current) {
    lateFallbackRef.current = new QueryClient();
  }
  return lateFallbackRef.current;
}

/**
 * Provides a `QueryClientProvider` only when an explicit `client` prop is passed
 * or when no surrounding `QueryClientProvider` exists in React context.
 * Avoids shadowing host application providers and avoids SSR singleton cache leaks.
 */
export function QueryClientBoundary({
  client,
  children,
}: {
  client?: QueryClient;
  children: React.ReactNode;
}) {
  const contextClient = useContext(QueryClientContext);
  const resolvedClient = useQueryClientOrDefault(client);

  if (!client && contextClient) {
    return <>{children}</>;
  }

  return (
    <QueryClientProvider client={resolvedClient}>
      {children}
    </QueryClientProvider>
  );
}
