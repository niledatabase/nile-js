import * as React from 'react';

import { cn } from '../../lib/utils';

import { Props } from './types';
import SignUpForm from './Form';

export default function SigningUp({
  className,
  ...props
}: Props): React.ReactElement {
  return (
    <div className={cn(className, 'flex flex-col gap-4')}>
      <h2 className="font-sans text-3xl">Sign up</h2>
      <SignUpForm {...props} />
    </div>
  );
}
