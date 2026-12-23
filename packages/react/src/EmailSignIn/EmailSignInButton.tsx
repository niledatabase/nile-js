'use client';
import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { Mail } from 'lucide-react';
import { signIn } from '@niledatabase/client';

import { ButtonProps, buttonVariants } from '../../components/ui/button';
import { cn } from '../../lib/utils';
import { SSOButtonProps } from '../types';

type EmailError = void | {
  error: string;
  ok: boolean;
  status: number;
  url: null | string;
};
type AllProps = ButtonProps &
  SSOButtonProps & {
    callbackUrl?: string;
    redirect?: boolean;
    email: string;
    onSent?: () => void;
    onFailure?: (error: EmailError) => void;
    buttonText?: string;
  };

/**
 * This works when the email identity provider is configured in the admin dashboard.
 * @param props callbackUrl: the url to send the user to from their email
 * @param props redirect: redirect to the default (unbranded) 'check your email' page. default is false
 * @param props email:  the email to send to
 * @param props onSent:  called if the email was sent
 * @param props onFailure:  called if there was a reportable
 * @returns a JSX.Element to render
 */

const EmailSignInButton = ({
  callbackUrl,
  className,
  variant,
  size,
  asChild = false,
  redirect = false,
  buttonText = 'Continue with Email',
  email,
  onFailure,
  onSent,
  fetchUrl,
  baseUrl,
  auth,
  init,
  loading: _loading,
  type = 'button',
  onClick,
  children,
  ...props
}: AllProps): React.ReactElement => {
  void _loading;
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      {...props}
      {...(asChild ? {} : { type })}
      className={cn(buttonVariants({ variant, size, className }))}
      data-slot="email-signin-button"
      onClick={async (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        const res = await signIn('email', {
          email,
          callbackUrl,
          redirect,
          fetchUrl,
          baseUrl,
          auth,
          init,
        });

        onClick?.(e, res as unknown as EmailError & never);

        if ((redirect === false && !res) || (res && (!res.ok || res.error))) {
          onFailure?.(res as EmailError);
        } else {
          onSent?.();
        }
      }}
    >
      {children ? (
        children
      ) : (
        <div className="flex flex-row gap-2 items-center">
          <Mail aria-hidden="true" />
          {buttonText}
        </div>
      )}
    </Comp>
  );
};

EmailSignInButton.displayName = 'EmailSignInButton';
export default EmailSignInButton;
