'use client';
import { useForm } from 'react-hook-form';
import React, { useEffect, useState } from 'react';

import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Password,
} from '../../../components/ui/form';
import { QueryClientBoundary } from '../../../lib/queryClient';
import { useForgotPasswordMutation, useResetPasswordMutation } from '../hooks';
import { Props } from '../types';

export default function ResetPasswordForm(props: Props) {
  return (
    <QueryClientBoundary client={props.client}>
      <ResetForm {...props} />
    </QueryClientBoundary>
  );
}

function ResetForm(props: Props) {
  const {
    defaultValues,
    mode,
    buttonText = 'Update password',
    ...params
  } = props;
  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      ...defaultValues,
    },
  });
  const forgotMutation = useForgotPasswordMutation(params);
  const resetMutation = useResetPasswordMutation(params);
  const password = form.watch('password');
  const confirmPassword = form.watch('confirmPassword');
  const [disabled, setDisabled] = useState(true);
  const isPending = forgotMutation.isPending || resetMutation.isPending;
  const mutationError = forgotMutation.error || resetMutation.error;

  useEffect(() => {
    form.clearErrors();
    if (!password || !confirmPassword) {
      setDisabled(true);
    } else if (password !== confirmPassword) {
      form.setError('confirmPassword', {
        message: 'Passwords must match.',
      });
      setDisabled(true);
    } else {
      setDisabled(false);
    }
  }, [password, confirmPassword, form]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(({ email, password }) => {
          if (mode === 'forgot' || (!mode && !email)) {
            forgotMutation.mutate({ password });
          } else {
            resetMutation.mutate({ email, password });
          }
        })}
        className="py-2"
      >
        {defaultValues?.email ? (
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email address</FormLabel>
                <FormControl>
                  <Input {...field} disabled />
                </FormControl>
              </FormItem>
            )}
          />
        ) : null}
        <Password autoComplete="new-password" />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Confirm password</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Password"
                    {...field}
                    type="password"
                    autoComplete="new-password"
                  />
                </FormControl>
                <FormDescription>Confirm your new password</FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        {!props.onError && mutationError ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {mutationError instanceof Error
              ? mutationError.message
              : 'Password update failed'}
          </p>
        ) : null}
        <Button
          type="submit"
          loading={isPending}
          disabled={Object.keys(form.formState.errors).length > 0 || disabled}
        >
          {buttonText}
        </Button>
      </form>
    </Form>
  );
}
