/** @jest-environment node */
import React from 'react';
import { renderToString } from 'react-dom/server';
import { auth } from '@niledatabase/client';

import { SessionProvider, useSession } from './index';

describe('SessionProvider SSR snapshot', () => {
  it('renders an environment-independent snapshot across origins', () => {
    const previousBaseUrl = auth.state.baseUrl;
    const previousBasePath = auth.state.basePath;

    function SnapshotReader() {
      const session = useSession();
      return (
        <pre>
          {JSON.stringify({
            basePath: session.state.basePath,
            baseUrl: session.state.baseUrl,
            loading: session.state.loading,
          })}
        </pre>
      );
    }

    try {
      auth.state.baseUrl = 'https://deployed.example.com';
      auth.state.basePath = '/custom-api';
      const deployedHtml = renderToString(
        <SessionProvider>
          <SnapshotReader />
        </SessionProvider>
      );

      auth.state.baseUrl = 'http://localhost:3000';
      auth.state.basePath = '/api';
      const localhostHtml = renderToString(
        <SessionProvider>
          <SnapshotReader />
        </SessionProvider>
      );

      expect(deployedHtml).toBe(localhostHtml);
      expect(deployedHtml).toContain('&quot;baseUrl&quot;:&quot;&quot;');
      expect(deployedHtml).toContain('&quot;basePath&quot;:&quot;/api&quot;');
    } finally {
      auth.state.baseUrl = previousBaseUrl;
      auth.state.basePath = previousBasePath;
    }
  });
});
