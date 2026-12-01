import { SessionProvider } from '@niledatabase/react';
import Link from 'next/link';

import { nile } from '../api/[...nile]/nile';

import { Button } from '@/components/ui/button';

export default async function Providers() {
  const rawSession = await nile.auth.getSession();
  const session = rawSession instanceof Response ? undefined : rawSession;

  return (
    <SessionProvider session={session}>
      <div className="mx-auto container flex flex-row items-center justify-center h-screen">
        <Button variant="link" asChild>
          <Link href="/react/standalone-hooks">stand alone hooks</Link>
        </Button>
        <Button variant="link" asChild>
          <Link href="/react/client-side">client side only</Link>
        </Button>
      </div>
    </SessionProvider>
  );
}
