'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { LogOut } from 'lucide-react';
import { signOut } from '@niledatabase/client';

import { ComponentFetchProps } from '../../lib/utils';
import { buttonVariants, ButtonProps } from '../../components/ui/button';

type Props = ButtonProps &
  ComponentFetchProps & {
    redirect?: boolean;
    callbackUrl?: string;
    buttonText?: string;
    baseUrl?: string;
    fetchUrl?: string;
    basePath?: string;
  };

const SignOutButton = ({
  callbackUrl,
  redirect,
  className,
  buttonText = 'Sign out',
  variant,
  size,
  baseUrl,
  fetchUrl,
  basePath,
  auth,
  init,
  loading: _loading,
  type = 'button',
  asChild = false,
  onClick,
  children,
  ...props
}: Props): React.ReactElement => {
  void _loading;
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      {...props}
      {...(asChild ? {} : { type })}
      data-slot="signout-button"
      className={buttonVariants({ variant, size, className })}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        signOut({
          callbackUrl,
          redirect,
          baseUrl,
          auth,
          fetchUrl,
          basePath,
          init,
        });
        onClick?.(e);
      }}
    >
      {children ? (
        children
      ) : (
        <div className="flex flex-row gap-2 items-center">
          <LogOut aria-hidden="true" />
          {buttonText}
        </div>
      )}
    </Comp>
  );
};

SignOutButton.displayName = 'SignOutButton';
export default SignOutButton;
