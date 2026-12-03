'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Email, Form, Password } from '../../components/ui/form';
import { Button } from '../../components/ui/button';
import { QueryClientBoundary } from '../../lib/queryClient';

import { Props } from './types';
import { useSignUp } from './hooks';

export default function SignUpForm(props: Props) {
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
  const signUp = useSignUp({
    ...props,
    onSuccess: (response, formValues) => {
      setIsPending(false);
      setErrorMessage(null);
      props.onSuccess?.(response, formValues);
    },
    onError: (error, info) => {
      setIsPending(false);
      setErrorMessage(
        error instanceof Error ? error.message : 'Sign up failed'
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
          signUp?.({ email, password });
        })}
        className="space-y-8"
      >
        <Email />
        <Password autoComplete="new-password" />
        {!props.onError && errorMessage ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {errorMessage}
          </p>
        ) : null}
        <Button type="submit" loading={isPending}>
          {props.buttonText ?? 'Sign up'}
        </Button>
      </form>
    </Form>
  );
}
