import * as React from 'react';
import { useCallback, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { compactQueryKey, componentFetch } from '../../lib/utils';
import { useQueryClientOrDefault } from '../../lib/queryClient';
import { useSessionConfig } from '../../lib/sessionConfig';

import { HookProps, Tenant } from './types';

const TENANT_COOKIE = 'nile.tenant-id';

export function useTenants(params: HookProps & { disableQuery?: boolean }) {
  const sessionConfig = useSessionConfig();
  const {
    disableQuery,
    tenants,
    baseUrl = sessionConfig?.baseUrl ?? '',
    basePath = sessionConfig?.basePath,
    auth,
    init,
  } = params;
  const queryClient = useQueryClientOrDefault(params.client);

  // Using useQuery to fetch tenants data
  const query = useQuery<Tenant[]>(
    {
      queryKey: compactQueryKey([
        'tenants',
        baseUrl,
        basePath,
        params.fetchUrl,
      ]),
      queryFn: async () => {
        const response = await componentFetch(
          params.fetchUrl ?? '/tenants',
          {
            headers: {
              'content-type': 'application/json',
            },
          },
          { auth, init, baseUrl, basePath, fetchUrl: params.fetchUrl }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch tenants');
        }

        return response.json();
      },
      enabled: disableQuery !== true,
      initialData: tenants,
    },
    queryClient
  );

  return query;
}

export function useTenantId(
  params?: HookProps & { tenant?: Tenant; disableQuery?: boolean }
): [string | undefined, (tenant: string) => void] {
  const useCookie = params?.useCookie !== false;
  const [tenant, setTenant] = React.useState<string | undefined>(
    params?.activeTenant ?? params?.tenant?.id
  );
  const { refetch } = useTenants({ ...params, disableQuery: true });

  useEffect(() => {
    if (params?.activeTenant) {
      setTenant(params.activeTenant);
      if (useCookie) {
        setCookie(TENANT_COOKIE, params.activeTenant);
      }
    }
  }, [params?.activeTenant, useCookie]);

  useEffect(() => {
    if (!tenant) {
      const tenantId = useCookie ? getCookie(TENANT_COOKIE) : null;
      if (tenantId) {
        setTenant(tenantId);
      } else if (!params?.disableQuery && !params?.tenants?.length) {
        // if there's nothing in the cookie, ask for tenants
        refetch();
      }
    }
  }, [
    refetch,
    tenant,
    useCookie,
    params?.disableQuery,
    params?.tenants?.length,
  ]);
  const { onTenantChange } = params ?? {};

  const handleTenantSet = useCallback(
    (nextTenant: string) => {
      setTenant(nextTenant);
      if (useCookie) {
        setCookie(TENANT_COOKIE, nextTenant);
      }
      onTenantChange?.(nextTenant);
    },
    [onTenantChange, useCookie]
  );
  return [tenant, handleTenantSet];
}

export const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') {
    return null;
  }
  const cookieArr = document.cookie.split(';');
  for (const raw of cookieArr) {
    const cookie = raw.trim();
    const eqIdx = cookie.indexOf('=');
    if (eqIdx === -1) {
      continue;
    }
    const cookieName = cookie.slice(0, eqIdx).trim();
    if (cookieName === name) {
      const rawValue = cookie.slice(eqIdx + 1);
      try {
        return decodeURIComponent(rawValue);
      } catch {
        return rawValue;
      }
    }
  }
  return null;
};

export const setCookie = (name: string, value: string) => {
  if (typeof document === 'undefined') {
    return;
  }
  const secure =
    typeof window !== 'undefined' && window.location?.protocol === 'https:'
      ? '; Secure'
      : '';
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(
    value
  )}; path=/; SameSite=Lax${secure}`;
};
