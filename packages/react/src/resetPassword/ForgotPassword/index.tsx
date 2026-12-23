'use client';
import * as React from 'react';

import { Props } from '../types';
import { cn } from '../../../lib/utils';
import { QueryClientBoundary } from '../../../lib/queryClient';

import PasswordResetForm from './Form';

export default function ResetPasswordForm(params: Props): React.ReactElement {
  return (
    <QueryClientBoundary client={params.client}>
      <ResetForm {...params} />
    </QueryClientBoundary>
  );
}

function ResetForm({ className, ...props }: Props) {
  return (
    <div className={cn(className, 'flex flex-col gap-4')}>
      <h2 className="font-sans text-3xl">Reset password</h2>
      <PasswordResetForm {...props} />
    </div>
  );
}
