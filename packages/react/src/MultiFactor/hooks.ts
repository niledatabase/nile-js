import { mfa, sanitizeRedirectUrl } from '@niledatabase/client';
import { useState, useEffect, useCallback } from 'react';

import {
  MfaSetup,
  UseMfaEnrollmentOptions,
  UseMfaEnrollmentResult,
  ChallengeRedirect,
  EnrollmentError,
} from './types';
import {
  isRecord,
  parseAuthenticatorResponse,
  parseEmailResponse,
} from './utils';
import { storeMfaChallenge } from './storage';

const DEFAULT_MFA_PROMPT_PATH = '/mfa/prompt';

export const useMultiFactor = ({
  method,
  currentMethod,
  promptPath = DEFAULT_MFA_PROMPT_PATH,
  onRedirect,
  onChallengeRedirect,
  passTokenInUrl = false,
}: UseMfaEnrollmentOptions): UseMfaEnrollmentResult<MfaSetup> => {
  const [setup, setSetup] = useState<MfaSetup | null>(null);
  const [errorType, setErrorType] = useState<EnrollmentError>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isStartingSetup, setIsStartingSetup] = useState(false);
  const [isRequestingDisable, setIsRequestingDisable] = useState(false);
  const parseResponse =
    method === 'authenticator'
      ? parseAuthenticatorResponse
      : parseEmailResponse;
  const navigate = useCallback(
    (url: string) => {
      const safeUrl = sanitizeRedirectUrl(url);
      if (onRedirect) {
        onRedirect(safeUrl);
        return;
      }
      if (typeof window !== 'undefined') {
        window.location.assign(safeUrl);
      }
    },
    [onRedirect]
  );

  const redirectToPrompt = useCallback(
    (params: ChallengeRedirect) => {
      if (onChallengeRedirect) {
        onChallengeRedirect(params);
        return;
      }

      // Store challenge token in sessionStorage; include in query params only
      // when explicitly requested or when sessionStorage is unavailable.
      const stored = storeMfaChallenge(params);

      const searchParams = new URLSearchParams({
        method: params.method,
        scope: params.scope,
      });

      if ((passTokenInUrl || !stored) && params.token) {
        searchParams.set('token', params.token);
      }

      if (params.destination) {
        searchParams.set('destination', params.destination);
      }

      const safePromptPath = sanitizeRedirectUrl(promptPath, {
        fallback: DEFAULT_MFA_PROMPT_PATH,
      });
      const separator = safePromptPath.includes('?') ? '&' : '?';
      navigate(`${safePromptPath}${separator}${searchParams.toString()}`);
    },
    [navigate, onChallengeRedirect, passTokenInUrl, promptPath]
  );

  const startSetup = useCallback(async () => {
    setIsStartingSetup(true);
    setErrorType(null);
    setErrorMessage(null);
    try {
      const response = await mfa({ scope: 'setup', method });

      const responseError = getResponseError(response);
      if (responseError) {
        setSetup(null);
        setErrorType('setup');
        setErrorMessage(responseError);
        return;
      }

      const redirectUrl = getRedirectUrl(response);
      if (redirectUrl) {
        navigate(redirectUrl);
        return;
      }

      const parsed = parseResponse(response);
      if (!parsed) {
        setSetup(null);
        setErrorType('parseSetup');
        return;
      }

      if (parsed.scope === 'challenge') {
        redirectToPrompt({
          token: parsed.token,
          method: parsed.method,
          scope: parsed.scope,
          destination: 'maskedEmail' in parsed ? parsed.maskedEmail : undefined,
        });
        return;
      }

      setSetup(parsed);
    } catch {
      setErrorType('setup');
      setSetup(null);
    } finally {
      setIsStartingSetup(false);
    }
  }, [method, navigate, parseResponse, redirectToPrompt]);

  const startDisable = useCallback(async () => {
    setIsRequestingDisable(true);
    setErrorType(null);
    setErrorMessage(null);
    try {
      const response = await mfa({ method });

      const responseError = getResponseError(response);
      if (responseError) {
        setErrorType('disable');
        setErrorMessage(responseError);
        return;
      }

      const redirectUrl = getRedirectUrl(response);
      if (redirectUrl) {
        navigate(redirectUrl);
        return;
      }

      const parsed = parseResponse(response);
      if (!parsed) {
        setErrorType('parseDisable');
        return;
      }

      setSetup(parsed);
    } catch {
      setErrorType('disable');
    } finally {
      setIsRequestingDisable(false);
    }
  }, [method, navigate, parseResponse]);

  useEffect(() => {
    setErrorType(null);
    setErrorMessage(null);
    setSetup(null);
    return () => {
      setSetup(null);
    };
  }, [currentMethod]);

  return {
    setup,
    loading: isStartingSetup || isRequestingDisable,
    errorType,
    errorMessage,
    startSetup,
    startDisable,
  };
};

const getRedirectUrl = (value: unknown): string | null => {
  if (isRecord(value) && typeof value.url === 'string') {
    return value.url;
  }

  if (
    typeof Response !== 'undefined' &&
    value instanceof Response &&
    typeof value.url === 'string'
  ) {
    return value.url;
  }

  return null;
};

const getResponseError = (value: unknown): string | null => {
  const url = getRedirectUrl(value);
  if (!url) {
    return null;
  }
  try {
    const base =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'http://localhost';
    const parsed = new URL(url, base);
    const error = parsed.searchParams.get('error');
    if (error) {
      return error;
    }
  } catch {
    return null;
  }
  return null;
};
