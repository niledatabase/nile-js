export interface SanitizeRedirectUrlOptions {
  /**
   * Allow redirecting to external http(s) origins (for example, OAuth provider
   * authorization URLs). Defaults to `false`.
   */
  allowExternalOrigin?: boolean;
  /**
   * Explicit list of external origins allowed when `allowExternalOrigin` is `false`.
   */
  allowedOrigins?: string[];
  /**
   * Base origin used to resolve relative URLs. Defaults to `window.location.origin`.
   */
  baseOrigin?: string;
  /**
   * Safe fallback URL returned when the candidate is invalid or disallowed.
   * Defaults to `'/'`.
   */
  fallback?: string;
}

const DEFAULT_BASE_ORIGIN = 'http://localhost:3000';

function resolveBaseUrl(explicit?: string): {
  baseOrigin: string;
  baseHref: string;
} {
  if (explicit) {
    try {
      const parsed = new URL(explicit);
      return { baseOrigin: parsed.origin, baseHref: parsed.toString() };
    } catch {
      return {
        baseOrigin: DEFAULT_BASE_ORIGIN,
        baseHref: `${DEFAULT_BASE_ORIGIN}/`,
      };
    }
  }
  if (
    typeof window !== 'undefined' &&
    window.location?.origin &&
    window.location.origin !== 'null'
  ) {
    try {
      const origin = new URL(window.location.origin).origin;
      const href = window.location.href || `${origin}/`;
      return { baseOrigin: origin, baseHref: href };
    } catch {
      // fall through
    }
  }
  return {
    baseOrigin: DEFAULT_BASE_ORIGIN,
    baseHref: `${DEFAULT_BASE_ORIGIN}/`,
  };
}

/**
 * Validates and normalizes a redirect target URL, blocking non-http(s) schemes
 * (such as `javascript:`, `data:`, `vbscript:`), protocol-relative open redirects
 * (`//evil.com`), backslash smuggling (`/\evil.com`), and untrusted external origins.
 */
export function sanitizeRedirectUrl(
  url: string | null | undefined,
  options: SanitizeRedirectUrlOptions = {}
): string {
  const {
    allowExternalOrigin = false,
    allowedOrigins = [],
    fallback = '/',
  } = options;

  if (typeof url !== 'string') {
    return fallback;
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return fallback;
  }

  // Reject ASCII control chars that browsers strip while parsing URLs
  // (e.g. `java\tscript:alert(1)` or CRLF smuggling).
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) {
    return fallback;
  }

  // Reject leading backslashes or `/\` which browsers normalize to `//`
  if (/^[\\/]*\\/.test(trimmed)) {
    return fallback;
  }

  // Explicitly block protocol-relative URLs unless external origins are allowed
  if (trimmed.startsWith('//') && !allowExternalOrigin) {
    return fallback;
  }

  const { baseOrigin, baseHref } = resolveBaseUrl(options.baseOrigin);
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  const isRelativePath = !hasScheme && !trimmed.startsWith('//');

  let parsed: URL;
  try {
    parsed = new URL(trimmed, isRelativePath ? baseHref : baseOrigin);
  } catch {
    return fallback;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return fallback;
  }

  if (allowExternalOrigin) {
    return isRelativePath
      ? `${parsed.pathname}${parsed.search}${parsed.hash}`
      : parsed.toString();
  }

  const normalizedAllowedOrigins = new Set<string>([baseOrigin]);
  for (const origin of allowedOrigins) {
    try {
      normalizedAllowedOrigins.add(new URL(origin).origin);
    } catch {
      // ignore invalid allowlist entries
    }
  }

  if (!normalizedAllowedOrigins.has(parsed.origin)) {
    return fallback;
  }

  return isRelativePath
    ? `${parsed.pathname}${parsed.search}${parsed.hash}`
    : parsed.toString();
}
