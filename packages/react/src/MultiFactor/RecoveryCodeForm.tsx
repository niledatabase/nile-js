import React, { useEffect } from 'react';
import { mfa } from '@niledatabase/client';

import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

import { clearMfaChallenge } from './storage';

type RecoveryCodeFormProps = {
  token: string;
  scope: 'setup' | 'challenge';
  method: 'email' | 'authenticator';
  remove?: boolean;
  onSuccess?: (resultScope: 'setup' | 'challenge') => void;
  onCancel: () => void;
};

export default function RecoveryCodeForm({
  token,
  scope,
  method,
  remove,
  onSuccess,
  onCancel,
}: RecoveryCodeFormProps) {
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isCompleted, setIsCompleted] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const inputId = React.useId();
  const errorId = React.useId();
  const timer = React.useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setCode('');
    setError(null);
    setIsCompleted(false);
    setIsSubmitting(false);
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
    };
  }, [token]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting || isCompleted) {
      return;
    }

    if (!token) {
      setError('Missing MFA challenge token. Please restart the sign-in flow.');
      return;
    }

    const trimmed = code.trim();
    if (!trimmed.length) {
      setError('Enter your recovery code to continue.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    let succeeded = false;

    try {
      const result = await mfa({
        token,
        code: trimmed,
        scope,
        method,
        remove,
      });

      if (result?.ok) {
        succeeded = true;
        setIsCompleted(true);
        clearMfaChallenge();
        const remaining =
          typeof result.recoveryCodesRemaining === 'number'
            ? result.recoveryCodesRemaining
            : null;
        if (remaining !== null) {
          const plural = remaining === 1 ? 'code' : 'codes';
          setMessage(`You have ${remaining} recovery ${plural} remaining.`);
        } else {
          setMessage('Recovery code verified.');
        }
        timer.current = setTimeout(() => {
          onSuccess?.(result.scope ?? scope);
        }, 2000);
        return;
      }

      if (result && typeof result === 'object' && 'url' in result) {
        const base =
          typeof window !== 'undefined' && window.location?.origin
            ? window.location.origin
            : 'http://localhost';
        const url = new URL(String(result.url), base);
        setError(
          url.searchParams.get('error') ??
            "We couldn't verify that recovery code. Please try again."
        );
        return;
      }

      setError("We couldn't verify that recovery code. Please try again.");
    } catch (cause) {
      setError('We ran into a problem verifying the code. Please try again.');
    } finally {
      if (!succeeded) {
        setIsSubmitting(false);
      }
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCode(event.target.value);
    if (error) {
      setError(null);
    }
  };

  const isDisabled = isSubmitting || isCompleted;

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <fieldset className="flex flex-col gap-6" disabled={isDisabled}>
        <label htmlFor={inputId} className="sr-only">
          Recovery code
        </label>
        <Input
          id={inputId}
          ref={inputRef}
          className="h-14"
          type="text"
          autoComplete="one-time-code"
          aria-label="Recovery code"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          placeholder="Enter a recovery code"
          value={code}
          onChange={handleChange}
        />
        <Button
          className="w-full"
          type="submit"
          size="lg"
          disabled={isDisabled}
        >
          {isSubmitting ? 'Verifying...' : 'Submit'}
        </Button>
      </fieldset>
      <div className="flex justify-center">
        <Button
          type="button"
          variant="link"
          className="p-0 text-sm"
          onClick={onCancel}
          disabled={isDisabled}
        >
          Use verification code instead
        </Button>
      </div>
      {error ? (
        <p
          className="text-sm font-medium text-destructive"
          id={errorId}
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="text-sm font-medium text-orange-600" role="alert">
          {message}
        </p>
      ) : null}
    </form>
  );
}
