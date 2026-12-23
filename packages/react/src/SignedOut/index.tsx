'use client';
import * as React from 'react';
import { useMemo } from 'react';

import {
  useSession,
  SessionProvider,
  SessionProviderProps,
} from '../../lib/auth';
import { convertSession } from '../SignedIn';

export default function SignedOut({
  children,
  session: startSession,
  ...props
}: SessionProviderProps & {
  className?: string;
}): React.ReactElement {
  const session = useMemo(() => {
    if (typeof Response !== 'undefined' && startSession instanceof Response) {
      return startSession.ok ? undefined : null;
    }
    return convertSession(startSession);
  }, [startSession]);

  return (
    <SessionProvider {...props} session={session}>
      <SignedOutChecker className={props.className}>
        {children}
      </SignedOutChecker>
    </SessionProvider>
  );
}
function SignedOutChecker({
  className,
  children,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { status } = useSession();
  if (status === 'unauthenticated') {
    if (className) {
      return <div className={className}>{children}</div>;
    }
    return children;
  }
  return null;
}
