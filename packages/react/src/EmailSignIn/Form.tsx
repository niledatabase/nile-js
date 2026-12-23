'use client';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { Mail } from 'lucide-react';

import { Email, Form } from '../../components/ui/form';
import { Button } from '../../components/ui/button';
import { QueryClientBoundary } from '../../lib/queryClient';

import { EmailSignInInfo, Props } from './types';
import { useEmailSignInMutation } from './hooks';

export default function EmailSigningIn(props: Props): React.ReactElement {
  const { client } = props ?? {};
  return (
    <QueryClientBoundary client={client}>
      <EmailSignInForm {...props} />
    </QueryClientBoundary>
  );
}
export function EmailSignInForm(props: Props & EmailSignInInfo) {
  const mutation = useEmailSignInMutation(props);
  const form = useForm({ defaultValues: { email: '' } });
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(({ email }) => mutation.mutate({ email }))}
        className="space-y-8"
      >
        <Email />
        {!props.onError && mutation.error ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {mutation.error instanceof Error
              ? mutation.error.message
              : 'Email sign in failed'}
          </p>
        ) : null}
        <Button
          type="submit"
          className="flex flex-row gap-2"
          loading={mutation.isPending}
        >
          <Mail aria-hidden="true" />
          {props.buttonText ?? 'Sign in with email'}
        </Button>
      </form>
    </Form>
  );
}
