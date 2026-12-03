import { QueryClient } from '@tanstack/react-query';

import { ComponentFetchProps } from '../../lib/utils';

export type Tenant = {
  id: string;
  name: string;
};

export type HookProps = ComponentFetchProps & {
  client?: QueryClient;
  fetchUrl?: string;
  tenants?: Tenant[];
  onError?: (e: Error) => void;
  onTenantChange?: (tenant: string) => void;
  activeTenant?: string | null | undefined;
  useCookie?: boolean;
};

export type ComponentProps = HookProps & {
  className?: string;
  emptyText?: string;
  buttonText?: string;
};
