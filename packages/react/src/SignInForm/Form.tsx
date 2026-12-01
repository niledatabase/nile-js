'use client';
import React from 'react';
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
  const signIn = useSignIn(props);
  const form = useForm({ defaultValues: { email: '', password: '' } });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(
          ({ email, password }) =>
            signIn && signIn({ provider: 'credentials', email, password })
        )}
        className="space-y-8"
      >
        <Email />
        <Password />
        <Button type="submit">Sign In</Button>
      </form>
    </Form>
  );
}
