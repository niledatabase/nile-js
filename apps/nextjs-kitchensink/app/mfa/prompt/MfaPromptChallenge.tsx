'use client';

import { useRouter } from 'next/navigation';
import { MultiFactorChallenge, MfaSetup } from '@niledatabase/react';

export default function MfaPromptChallenge({ payload }: { payload: MfaSetup }) {
  const router = useRouter();

  return (
    <MultiFactorChallenge
      payload={payload}
      onSuccess={() => {
        router.push('/mfa');
      }}
    />
  );
}
