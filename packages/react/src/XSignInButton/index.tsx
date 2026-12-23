'use client';

import * as React from 'react';

import { ButtonProps } from '../../components/ui/button';
import { SSOButton } from '../SSOButton';
import { SSOButtonProps } from '../types';

const XSignInButton = (
  props: ButtonProps & SSOButtonProps
): React.ReactElement => (
  <SSOButton
    provider="twitter"
    dataSlot="twitter-button"
    defaultButtonText="Continue with X"
    providerClassName="bg-black hover:bg-slate-800 pl-[3px] text-white gap-4 transition-colors shadow-md"
    icon={<Icon />}
    {...props}
  />
);

XSignInButton.displayName = 'XSignInButton';
export default XSignInButton;

const Icon = () => {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="w-5 h-5 ml-3"
      viewBox="0 0 24 24"
      version="1.1"
    >
      <path
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
        fill="#ffffff"
      />
    </svg>
  );
};
