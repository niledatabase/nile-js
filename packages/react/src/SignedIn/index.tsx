'use client';
import * as React from 'react';
import { useMemo } from 'react';
import { NileSession, NonErrorSession } from '@niledatabase/client';

import {
  useSession,
  SessionProvider,
  SessionProviderProps,
} from '../../lib/auth';

export function convertSession(
  startSession: NileSession
): NonErrorSession | undefined | null {
  if (startSession && 'exp' in startSession) {
    return {
      ...startSession,
      expires: new Date(startSession.exp * 1000).toISOString(),
    };
  }

  // handled previously with `SignedIn`
  return startSession as NonErrorSession;
}

export default function SignedIn({
  children,
  session: startSession,
  ...props
}: SessionProviderProps & {
  className?: string;
}): React.ReactElement | null {
  const isRes =
    typeof Response !== 'undefined' && startSession instanceof Response;
  const session = useMemo(() => {
    if (isRes) {
      return null;
    }
    return convertSession(startSession);
  }, [isRes, startSession]);

  if (isRes) {
    return null;
  }

  return (
    <SessionProvider {...props} session={session}>
      <SignedInChecker className={props.className}>{children}</SignedInChecker>
    </SessionProvider>
  );
}

function SignedInChecker({
  children,
  className,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { status } = useSession();

  if (status === 'authenticated') {
    if (className) {
      return <div className={className}>{children}</div>;
    }
    return children;
  }
  return null;
}
