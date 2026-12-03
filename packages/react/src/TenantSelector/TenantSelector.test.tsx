import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';

import { getCookie, setCookie, useTenants } from './hooks';

import TenantSelector from './index';

describe('TenantSelector and hooks (#1063)', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('renders Loading... while tenants query is pending instead of flashing empty state', () => {
    global.fetch = jest.fn(
      () => new Promise(() => undefined)
    ) as unknown as typeof fetch;

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(<TenantSelector client={client} emptyText="No orgs found" />);

    expect(screen.getByText('Loading...')).toBeTruthy();
    expect(screen.queryByText('No orgs found')).toBeNull();
  });

  it('respects disableQuery: true even when tenants is empty', () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    function Probe() {
      useTenants({ disableQuery: true, tenants: [], client });
      return null;
    }

    render(<Probe />);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('encodes and decodes cookie values containing "=" cleanly', () => {
    setCookie('nile.tenant-id', 'tenant=abc==123');
    expect(getCookie('nile.tenant-id')).toBe('tenant=abc==123');
  });
});
