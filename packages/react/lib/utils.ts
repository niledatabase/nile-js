import { QueryClient, useQuery } from '@tanstack/react-query';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
  auth as authorizer,
  PartialAuthorizer,
  Authorizer,
} from '@niledatabase/client';

import { useQueryClientOrDefault } from './queryClient';
import { useSessionConfig } from './sessionConfig';

export function compactQueryKey(
  parts: ReadonlyArray<string | undefined>
): Array<string | undefined> {
  const result = [...parts];
  while (result.length > 2 && result[result.length - 1] === undefined) {
    result.pop();
  }
  return result;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export type ComponentFetchProps = {
  auth?: Authorizer | PartialAuthorizer;
  init?: RequestInit;
  baseUrl?: string;
  basePath?: string;
  fetchUrl?: string;
};

function mergeHeaders(...sources: Array<HeadersInit | undefined>): Headers {
  const merged = new Headers();
  for (const source of sources) {
    if (!source) continue;
    new Headers(source).forEach((value, key) => {
      merged.set(key, value);
    });
  }
  return merged;
}

export function componentFetch(
  fetchUrl: string,
  opts: RequestInit | ComponentFetchProps = {},
  props?: ComponentFetchProps
) {
  let optsInit: RequestInit | undefined;
  let optsAuth: Authorizer | PartialAuthorizer | undefined;
  const requestRest: RequestInit = {};

  if (opts && typeof opts === 'object') {
    const record = opts as Record<string, unknown>;
    if ('init' in record && record.init && typeof record.init === 'object') {
      optsInit = record.init as RequestInit;
    }
    if ('auth' in record && record.auth && typeof record.auth === 'object') {
      optsAuth = record.auth as Authorizer | PartialAuthorizer;
    }
    const nonRequestKeys = new Set([
      'init',
      'auth',
      'baseUrl',
      'basePath',
      'fetchUrl',
      'client',
      'user',
      'tenants',
      'disableQuery',
      'onError',
      'onSuccess',
      'beforeMutate',
      'onTenantChange',
      'activeTenant',
      'useCookie',
      'className',
      'emptyText',
      'buttonText',
      'profilePicturePlaceholder',
    ]);
    for (const [key, value] of Object.entries(record)) {
      if (!nonRequestKeys.has(key) && value !== undefined) {
        (requestRest as Record<string, unknown>)[key] = value;
      }
    }
  }

  const newOpts: RequestInit = {
    ...(props?.auth?.requestInit ?? {}),
    ...(props?.init ?? {}),
    ...(optsAuth?.requestInit ?? {}),
    ...(optsInit ?? {}),
    ...requestRest,
    headers: mergeHeaders(
      { 'content-type': 'application/json; charset=UTF-8' },
      props?.auth?.requestInit?.headers,
      props?.init?.headers,
      optsAuth?.requestInit?.headers,
      optsInit?.headers,
      requestRest.headers
    ),
  };

  // maybe a single `auth` object was passed, so prefer that over props
  // if we don't have a FQDN
  let url = fetchUrl;
  const hasExplicitFetchUrl =
    Boolean(props?.fetchUrl) ||
    Boolean(
      opts &&
      typeof opts === 'object' &&
      'fetchUrl' in opts &&
      (opts as { fetchUrl?: string }).fetchUrl
    );
  if (!hasExplicitFetchUrl && fetchUrl.startsWith('/')) {
    const auth: Authorizer | PartialAuthorizer | undefined =
      optsAuth ?? props?.auth;
    const basePath = getBasePath(props, opts, auth);
    const baseUrl = getBaseUrl(props, opts, auth);
    url = `${baseUrl}${basePath}${fetchUrl}`;
  }
  return fetch(url, newOpts);
}
const getBaseUrl = (
  props: ComponentFetchProps | undefined,
  opts: RequestInit | ComponentFetchProps = {},
  auth: Authorizer | PartialAuthorizer | undefined
): string => {
  if (props?.baseUrl) {
    return props.baseUrl;
  }

  if ('baseUrl' in opts && opts.baseUrl) {
    return opts.baseUrl;
  }

  if (auth?.state?.baseUrl) {
    return auth.state.baseUrl;
  }
  if (authorizer.state.baseUrl) {
    return authorizer.state.baseUrl;
  }
  return '';
};
const getBasePath = (
  props: ComponentFetchProps | undefined,
  opts: RequestInit | ComponentFetchProps = {},
  auth: Authorizer | PartialAuthorizer | undefined
): string => {
  if (props?.basePath) {
    return props.basePath;
  }

  if ('basePath' in opts && opts.basePath) {
    return opts.basePath;
  }

  if (auth?.state?.basePath) {
    return auth.state.basePath;
  }
  if (authorizer.state.basePath) {
    return authorizer.state.basePath;
  }
  return '';
};

export type PrefetchParams = {
  baseUrl?: string;
  basePath?: string;
  disableQuery?: boolean;
  init?: RequestInit;
  client?: QueryClient;
  fetchUrl?: string;
  providersUrl?: string;
  csrfUrl?: string;
};
export function usePrefetch(params?: PrefetchParams) {
  const sessionConfig = useSessionConfig();
  const {
    baseUrl = sessionConfig?.baseUrl ?? '',
    basePath = sessionConfig?.basePath ?? '/api',
    disableQuery,
    init,
    client,
    providersUrl,
    csrfUrl,
  } = params ?? {};
  const queryClient = useQueryClientOrDefault(client);
  useQuery(
    {
      queryKey: compactQueryKey([
        'providers',
        baseUrl,
        basePath !== '/api' ? basePath : undefined,
        providersUrl,
      ]),
      queryFn: async () => {
        const res = await fetch(
          providersUrl ?? `${baseUrl}${basePath}/auth/providers`,
          init
        );
        if (!res.ok) {
          throw new Error(`Failed to fetch providers (${res.status})`);
        }
        return await res.json();
      },
      enabled: disableQuery !== true,
    },
    queryClient
  );
  useCsrf({
    baseUrl,
    basePath,
    disableQuery,
    init,
    client: queryClient,
    csrfUrl,
  });
}
export function useCsrf(params?: PrefetchParams) {
  const sessionConfig = useSessionConfig();
  const {
    baseUrl = sessionConfig?.baseUrl ?? '',
    basePath = sessionConfig?.basePath ?? '/api',
    disableQuery,
    init,
    client,
    csrfUrl,
  } = params ?? {};
  const queryClient = useQueryClientOrDefault(client);
  useQuery(
    {
      queryKey: compactQueryKey([
        'csrf',
        baseUrl,
        basePath !== '/api' ? basePath : undefined,
        csrfUrl,
      ]),
      queryFn: async () => {
        const res = await fetch(
          csrfUrl ?? `${baseUrl}${basePath}/auth/csrf`,
          init
        );
        if (!res.ok) {
          throw new Error(`Failed to fetch CSRF token (${res.status})`);
        }
        return await res.json();
      },
      enabled: disableQuery !== true,
    },
    queryClient
  );
}
