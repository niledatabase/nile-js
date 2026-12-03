'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '../../components/ui/button';
import { Email, Form, Password } from '../../components/ui/form';
import { QueryClientBoundary } from '../../lib/queryClient';

import { useSignIn } from './hooks';
import { Props } from './types';

export default function SigningIn(props: Props) {
  const { client } = props ?? {};
  return (
    <QueryClientBoundary client={client}>
      <SignInForm {...props} />
    </QueryClientBoundary>
  );
}

export function SignInForm(props: Props) {
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const signIn = useSignIn({
    ...props,
    onSuccess: (...args) => {
      setIsPending(false);
      setErrorMessage(null);
      props.onSuccess?.(...args);
    },
    onError: (error, info) => {
      setIsPending(false);
      setErrorMessage(
        error instanceof Error ? error.message : 'Sign in failed'
      );
      props.onError?.(error, info);
    },
  });
  const form = useForm({ defaultValues: { email: '', password: '' } });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(({ email, password }) => {
          setIsPending(true);
          setErrorMessage(null);
          signIn?.({ provider: 'credentials', email, password });
        })}
        className="space-y-8"
      >
        <Email />
        <Password autoComplete="current-password" />
        {!props.onError && errorMessage ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {errorMessage}
          </p>
        ) : null}
        <Button type="submit" loading={isPending}>
          {props.buttonText ?? 'Sign In'}
        </Button>
      </form>
    </Form>
  );
}
