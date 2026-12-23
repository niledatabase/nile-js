'use client';

import * as React from 'react';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { Loader2 } from 'lucide-react';
import { signIn } from '@niledatabase/client';
import type { BuiltInProviderType, LiteralUnion } from '@niledatabase/client';

import { cn } from '../lib/utils';
import { ButtonProps, buttonVariants } from '../components/ui/button';

import { SSOButtonProps } from './types';

export type SharedSSOButtonProps = ButtonProps &
  SSOButtonProps & {
    provider: LiteralUnion<BuiltInProviderType>;
    dataSlot: string;
    defaultButtonText: string;
    providerClassName: string;
    icon: React.ReactNode;
    renderDefaultContent?: (
      buttonText: string,
      icon: React.ReactNode
    ) => React.ReactNode;
  };

export function SSOButton({
  provider,
  dataSlot,
  defaultButtonText,
  providerClassName,
  icon,
  renderDefaultContent,
  callbackUrl,
  className,
  buttonText = defaultButtonText,
  variant,
  size,
  init,
  auth,
  fetchUrl,
  baseUrl,
  onClick,
  asChild = false,
  loading = false,
  disabled,
  type = 'button',
  children,
  ...props
}: SharedSSOButtonProps): React.ReactElement {
  const useSlot = asChild && React.isValidElement(children);

  const handleClick = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    if (loading || disabled) {
      e.preventDefault();
      return;
    }
    const res = await signIn(provider, {
      callbackUrl,
      init,
      auth,
      fetchUrl,
      baseUrl,
    });
    onClick?.(e, res);
  };

  const defaultContent = renderDefaultContent ? (
    renderDefaultContent(buttonText, icon)
  ) : (
    <>
      {icon}
      {buttonText}
    </>
  );

  const renderButtonContent = () => {
    const content = children ?? defaultContent;
    if (loading) {
      return (
        <span className="relative inline-flex items-center justify-center">
          <span className="absolute">
            <Loader2 className="animate-spin" aria-hidden="true" />
          </span>
          <span className="opacity-0 inline-flex items-center gap-4">
            {content}
          </span>
        </span>
      );
    }
    return content;
  };

  if (useSlot) {
    return (
      <Slot
        {...props}
        aria-disabled={loading || disabled || undefined}
        data-slot={dataSlot}
        className={cn(
          buttonVariants({ variant, size, className }),
          providerClassName
        )}
        onClick={handleClick}
      >
        {icon}
        <Slottable>{children}</Slottable>
      </Slot>
    );
  }

  return (
    <button
      {...props}
      type={type}
      disabled={loading || disabled}
      data-slot={dataSlot}
      className={cn(
        buttonVariants({ variant, size, className }),
        providerClassName
      )}
      onClick={handleClick}
    >
      {renderButtonContent()}
    </button>
  );
}
