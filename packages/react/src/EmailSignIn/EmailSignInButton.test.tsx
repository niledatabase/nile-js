import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import * as client from '@niledatabase/client';

import EmailSignInButton from './EmailSignInButton';

describe('EmailSignInButton (#1063)', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('calls onSent on { error: null, ok: true }, passes init, and composes onClick', async () => {
    const signInSpy = jest.spyOn(client.auth, 'signIn').mockResolvedValue({
      error: null,
      status: 200,
      ok: true,
      url: '/check-email',
    });
    const onSent = jest.fn();
    const onFailure = jest.fn();
    const onClick = jest.fn();

    render(
      <EmailSignInButton
        email="alice@example.com"
        init={{ credentials: 'include' }}
        onSent={onSent}
        onFailure={onFailure}
        onClick={onClick}
      />
    );

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(onSent).toHaveBeenCalledTimes(1);
    });
    expect(onFailure).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(signInSpy).toHaveBeenCalledWith(
      'email',
      expect.objectContaining({
        email: 'alice@example.com',
        init: { credentials: 'include' },
      }),
      undefined
    );
  });

  it('calls onFailure when signIn returns ok: false or an error string', async () => {
    jest.spyOn(client.auth, 'signIn').mockResolvedValue({
      error: null,
      status: 500,
      ok: false,
      url: null,
    });
    const onSent = jest.fn();
    const onFailure = jest.fn();

    render(
      <EmailSignInButton
        email="alice@example.com"
        onSent={onSent}
        onFailure={onFailure}
      />
    );

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(onFailure).toHaveBeenCalledTimes(1);
    });
    expect(onSent).not.toHaveBeenCalled();
  });
});
