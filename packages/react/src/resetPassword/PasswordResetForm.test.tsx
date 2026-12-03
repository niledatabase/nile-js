import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import * as client from '@niledatabase/client';

import PasswordResetForm from './ForgotPassword/Form';

describe('PasswordResetForm (#1063)', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('calls forgotPassword when mode="forgot" even when defaultValues.email is provided', async () => {
    const forgotSpy = jest
      .spyOn(client.auth, 'forgotPassword')
      .mockResolvedValue({ ok: true, status: 200 } as unknown as Response);
    const resetSpy = jest
      .spyOn(client.auth, 'resetPassword')
      .mockResolvedValue({ ok: true, status: 200 } as unknown as Response);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <PasswordResetForm
        mode="forgot"
        disableQuery
        client={queryClient}
        defaultValues={{ email: 'alice@example.com' }}
      />
    );

    const passwordInput = screen.getByLabelText('password');
    const confirmInput = screen.getByLabelText('Confirm password');
    fireEvent.change(passwordInput, { target: { value: 'secret123' } });
    fireEvent.change(confirmInput, { target: { value: 'secret123' } });

    const submit = screen.getByRole('button', {
      name: 'Update password',
    }) as HTMLButtonElement;
    await waitFor(() => {
      expect(submit.disabled).toBe(false);
    });
    fireEvent.click(submit);

    await waitFor(() => {
      expect(forgotSpy).toHaveBeenCalledTimes(1);
    });
    expect(resetSpy).not.toHaveBeenCalled();
  });
});
