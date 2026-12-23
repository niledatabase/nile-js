import { ChallengeRedirect } from './types';

export const MFA_CHALLENGE_STORAGE_KEY = 'nile.mfa.challenge';

export function storeMfaChallenge(params: ChallengeRedirect): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    window.sessionStorage.setItem(
      MFA_CHALLENGE_STORAGE_KEY,
      JSON.stringify(params)
    );
    return true;
  } catch {
    // Storage unavailable (e.g. private browsing / disabled storage)
    return false;
  }
}

export function readMfaChallenge(): ChallengeRedirect | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(MFA_CHALLENGE_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.token === 'string' &&
      (parsed.method === 'email' || parsed.method === 'authenticator') &&
      (parsed.scope === 'setup' || parsed.scope === 'challenge')
    ) {
      return {
        token: parsed.token,
        method: parsed.method,
        scope: parsed.scope,
        destination:
          typeof parsed.destination === 'string'
            ? parsed.destination
            : undefined,
      };
    }
  } catch {
    // Ignore malformed storage data
  }
  return null;
}

export function clearMfaChallenge(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.removeItem(MFA_CHALLENGE_STORAGE_KEY);
  } catch {
    // Ignore storage failures
  }
}
