import React from 'react';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';
import * as client from '@niledatabase/client';

import { useMultiFactor } from './hooks';
import { MultiFactorVerify } from './MultiFactorVerify';
import RecoveryCodeForm from './RecoveryCodeForm';
import {
  clearMfaChallenge,
  readMfaChallenge,
  storeMfaChallenge,
} from './storage';

function HookHarness({
  promptPath,
  onRedirect,
}: {
  promptPath?: string;
  onRedirect?: (url: string) => void;
}) {
  const { errorType, errorMessage, startSetup, startDisable } = useMultiFactor({
    method: 'authenticator',
    currentMethod: null,
    promptPath,
    onRedirect,
  });

  return (
    <div>
      <button type="button" onClick={() => void startSetup()}>
        setup
      </button>
      <button type="button" onClick={() => void startDisable()}>
        disable
      </button>
      <span data-testid="errorType">{errorType ?? ''}</span>
      <span data-testid="errorMessage">{errorMessage ?? ''}</span>
    </div>
  );
}

describe('MultiFactor security and flow fixes (#1053)', () => {
  beforeEach(() => {
    sessionStorage.clear();
    jest.restoreAllMocks();
  });

  afterEach(() => {
    clearMfaChallenge();
    jest.useRealTimers();
  });

  it('surfaces API error URLs in state instead of navigating window.location', async () => {
    const onRedirect = jest.fn();
    jest.spyOn(client.auth, 'mfa').mockResolvedValueOnce({
      url: 'http://localhost/api/auth/mfa?error=Unauthorized',
    });

    render(<HookHarness onRedirect={onRedirect} />);

    fireEvent.click(screen.getByText('setup'));

    await waitFor(() => {
      expect(screen.getByTestId('errorType').textContent).toBe('setup');
    });
    expect(screen.getByTestId('errorMessage').textContent).toBe('Unauthorized');
    expect(onRedirect).not.toHaveBeenCalled();
  });

  it('stores challenge token in sessionStorage rather than query params and supports custom promptPath', async () => {
    const onRedirect = jest.fn();
    jest.spyOn(client.auth, 'mfa').mockResolvedValueOnce({
      method: 'authenticator',
      scope: 'challenge',
      token: 'secret-challenge-token',
    });

    render(<HookHarness promptPath="/security/mfa" onRedirect={onRedirect} />);

    fireEvent.click(screen.getByText('setup'));

    await waitFor(() => {
      expect(onRedirect).toHaveBeenCalledTimes(1);
    });

    const redirectedUrl = onRedirect.mock.calls[0][0] as string;
    expect(redirectedUrl).toContain('/security/mfa?');
    expect(redirectedUrl).not.toContain('secret-challenge-token');
    expect(redirectedUrl).not.toContain('token=');
    expect(readMfaChallenge()).toEqual({
      token: 'secret-challenge-token',
      method: 'authenticator',
      scope: 'challenge',
      destination: undefined,
    });
  });

  it('sanitizes untrusted redirect URLs in useMultiFactor navigate', async () => {
    const onRedirect = jest.fn();
    jest.spyOn(client.auth, 'mfa').mockResolvedValueOnce({
      url: 'javascript:alert(1)',
    });

    render(<HookHarness onRedirect={onRedirect} />);

    fireEvent.click(screen.getByText('disable'));

    await waitFor(() => {
      expect(onRedirect).toHaveBeenCalledWith('/');
    });
  });

  it('MultiFactorVerify reads token from sessionStorage, keeps recovery toggle on error, and renders valid anchor', async () => {
    storeMfaChallenge({
      token: 'stored-token-123',
      method: 'authenticator',
      scope: 'challenge',
    });
    const mfaSpy = jest.spyOn(client.auth, 'mfa').mockResolvedValueOnce({
      url: 'http://localhost/api/auth/mfa?error=Invalid%20MFA%20code',
    });

    render(
      <MultiFactorVerify
        token=""
        scope="challenge"
        method="authenticator"
        signInHref="/login"
      />
    );

    const inputs = screen.getAllByRole('textbox');
    inputs.forEach((input, idx) => {
      fireEvent.change(input, { target: { value: String(idx + 1) } });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain(
        'Invalid MFA code'
      );
    });

    expect(mfaSpy).toHaveBeenCalledWith(
      expect.objectContaining({ token: 'stored-token-123', code: '123456' })
    );

    // Recovery-code button remains visible even when error is shown
    expect(
      screen.getByRole('button', { name: 'Use a recovery code' })
    ).toBeTruthy();

    // Link is rendered directly via asChild (not nested inside a <button>)
    const backLink = screen.getByRole('link', { name: 'Back to sign in' });
    expect(backLink.getAttribute('href')).toBe('/login');
    expect(backLink.closest('button')).toBeNull();
  });

  it('RecoveryCodeForm labels input, avoids undefined count text, and disables double-submit during success timeout', async () => {
    jest.useFakeTimers();
    const onSuccess = jest.fn();
    const mfaSpy = jest.spyOn(client.auth, 'mfa').mockResolvedValueOnce({
      ok: true,
      scope: 'challenge',
    });

    render(
      <RecoveryCodeForm
        token="tok-1"
        scope="challenge"
        method="authenticator"
        onSuccess={onSuccess}
        onCancel={jest.fn()}
      />
    );

    const input = screen.getByLabelText('Recovery code');
    fireEvent.change(input, { target: { value: 'RECOVER-1234' } });

    const submitButton = screen.getByRole('button', { name: 'Submit' });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Recovery code verified.'
      );
    });
    expect(screen.getByRole('alert').textContent).not.toContain('undefined');

    // Submit stays disabled during the 2s post-success window
    expect((submitButton as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(submitButton);
    expect(mfaSpy).toHaveBeenCalledTimes(1);

    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(onSuccess).toHaveBeenCalledWith('challenge');
  });
});
