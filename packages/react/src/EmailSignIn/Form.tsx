'use client';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Mail } from 'lucide-react';

import { Email, Form } from '../../components/ui/form';
import { Button } from '../../components/ui/button';
import { QueryClientBoundary } from '../../lib/queryClient';

import { EmailSignInInfo, Props } from './types';
import { useEmailSignIn } from './hooks';

export default function EmailSigningIn(props: Props) {
  const { client } = props ?? {};
  return (
    <QueryClientBoundary client={client}>
      <EmailSignInForm {...props} />
    </QueryClientBoundary>
  );
}
export function EmailSignInForm(props: Props & EmailSignInInfo) {
  const signIn = useEmailSignIn(props);
  const form = useForm({ defaultValues: { email: '' } });
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(({ email }) => signIn && signIn({ email }))}
        className="space-y-8"
      >
        <Email />
        <Button type="submit" className="flex flex-row gap-2">
          <Mail />
          Sign in with email
        </Button>
      </form>
    </Form>
  );
}
