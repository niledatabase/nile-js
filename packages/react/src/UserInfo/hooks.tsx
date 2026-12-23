'use client';
import { QueryClient, useQuery } from '@tanstack/react-query';
import { ActiveSession } from '@niledatabase/client';

import {
  compactQueryKey,
  componentFetch,
  ComponentFetchProps,
} from '../../lib/utils';
import { useQueryClientOrDefault } from '../../lib/queryClient';
import { useSessionConfig } from '../../lib/sessionConfig';

export interface User {
  id: string;
  email: string;
  name?: string | null;
  familyName?: string | null;
  givenName?: string | null;
  picture?: string | null;
  created: string;
  updated?: string;
  emailVerified?: string | null;
  multiFactor?: string | null;
  tenants: string[];
}

export type HookProps = ComponentFetchProps & {
  user?: User | undefined | null;
  baseUrl?: string;
  client?: QueryClient;
  fetchUrl?: string;
};

export function useMe(props?: HookProps): User | null {
  const sessionConfig = useSessionConfig();
  const {
    baseUrl = sessionConfig?.baseUrl ?? '',
    basePath = sessionConfig?.basePath,
    fetchUrl,
    client,
    user,
    auth,
    init,
  } = props ?? {};
  const queryClient = useQueryClientOrDefault(client);
  const { data, isLoading } = useQuery<User | null>(
    {
      queryKey: compactQueryKey(['me', baseUrl, basePath, fetchUrl]),
      queryFn: async () => {
        const res = await componentFetch(fetchUrl ?? '/me', undefined, {
          auth,
          init,
          baseUrl,
          basePath,
          fetchUrl,
        });
        if (!res.ok) {
          throw new Error(`Failed to fetch user (${res.status})`);
        }
        return (await res.json()) as User;
      },
      enabled: user == null,
    },
    queryClient
  );

  if (user || data) {
    return user ?? data ?? null;
  }
  // we possibly have email, so return that while we wait for `me` to load
  if (auth && !(user && isLoading)) {
    return (
      ((auth.state?.session as ActiveSession)?.user as unknown as User) ??
      data ??
      null
    );
  }
  return null;
}
