import * as React from 'react';

import { MultiFactorVerify } from './MultiFactorVerify';
import { MfaSetup } from './types';

export function ChallengeContent({
  payload,
  message,
  isEnrolled,
  signInHref,
  onSuccess,
}: {
  payload: MfaSetup;
  message?: string;
  isEnrolled?: boolean;
  signInHref?: string;
  onSuccess?: (scope: 'setup' | 'challenge') => void;
}): React.ReactElement {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
      <MultiFactorVerify
        token={payload.token}
        scope={payload.scope}
        method={payload.method}
        remove={isEnrolled}
        signInHref={signInHref}
        onSuccess={onSuccess}
      />
    </div>
  );
}
