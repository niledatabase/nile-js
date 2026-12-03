'use client';
import { useForm } from 'react-hook-form';
import React from 'react';

import { Button } from '../../../components/ui/button';
import { Email, Form } from '../../../components/ui/form';
import { QueryClientBoundary } from '../../../lib/queryClient';
import { useResetPasswordMutation } from '../hooks';
import { Props } from '../types';

export default function ResetPasswordForm(props: Props) {
  return (
    <QueryClientBoundary client={props.client}>
      <ResetForm {...props} />
    </QueryClientBoundary>
  );
}

function ResetForm(props: Props) {
  const { defaultValues, buttonText = 'Reset password', ...params } = props;
  const form = useForm({ defaultValues: { email: '', ...defaultValues } });
  const mutation = useResetPasswordMutation({ ...params, redirect: true });
  return (
    <Form {...form}>
      <form
        className="py-2"
        onSubmit={form.handleSubmit(({ email }) => {
          mutation.mutate({ email });
        })}
      >
        <Email />
        {!props.onError && mutation.error ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {mutation.error instanceof Error
              ? mutation.error.message
              : 'Password reset request failed'}
          </p>
        ) : null}
        <Button type="submit" loading={mutation.isPending}>
          {buttonText}
        </Button>
      </form>
    </Form>
  );
}
