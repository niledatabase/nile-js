import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';

import { componentFetch, usePrefetch } from './utils';

describe('componentFetch and usePrefetch (#1063)', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('merges headers from auth, props.init, opts.init, and opts.headers without undefined URL segments', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock as unknown as typeof fetch;

    await componentFetch(
      '/me',
      {
        baseUrl: undefined,
        basePath: undefined,
        headers: new Headers({ 'X-Opts': '1' }),
      },
      {
        baseUrl: 'https://app.example.com',
        basePath: '/api',
        init: { headers: { 'X-Props-Init': '2' } },
        auth: {
          requestInit: {
            credentials: 'include',
            headers: { 'X-Auth': '3' },
          },
          state: { baseUrl: 'https://ignored.example.com' },
        },
      }
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://app.example.com/api/me');
    expect(init.credentials).toBe('include');
    const headers = init.headers as Headers;
    expect(headers.get('x-opts')).toBe('1');
    expect(headers.get('x-props-init')).toBe('2');
    expect(headers.get('x-auth')).toBe('3');
    expect(headers.get('content-type')).toContain('application/json');
  });

  it('does not send mutation fetchUrl to providers or csrf GET endpoints in usePrefetch', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ csrfToken: 'tok' }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    function Probe() {
      usePrefetch({
        baseUrl: 'https://app.example.com',
        fetchUrl: 'https://app.example.com/api/custom-signup',
        client: queryClient,
      });
      return null;
    }

    render(<Probe />);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
    const urls = fetchMock.mock.calls.map((c) => c[0]);
    expect(urls).toContain('https://app.example.com/api/auth/providers');
    expect(urls).toContain('https://app.example.com/api/auth/csrf');
    expect(urls).not.toContain('https://app.example.com/api/custom-signup');
  });

  it('does not double-prefix custom relative fetchUrl passed via props', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock as unknown as typeof fetch;

    await componentFetch('/custom/api/me', undefined, {
      baseUrl: 'https://app.example.com',
      basePath: '/api',
      fetchUrl: '/custom/api/me',
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/custom/api/me',
      expect.any(Object)
    );
  });
});
