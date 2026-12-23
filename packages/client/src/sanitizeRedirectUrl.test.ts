import { sanitizeRedirectUrl } from './sanitizeRedirectUrl';

describe('sanitizeRedirectUrl', () => {
  const baseOrigin = 'https://app.example.com';

  it('allows relative paths on the same origin', () => {
    expect(sanitizeRedirectUrl('/dashboard', { baseOrigin })).toBe(
      '/dashboard'
    );
    expect(
      sanitizeRedirectUrl('/mfa/prompt?method=email#verify', { baseOrigin })
    ).toBe('/mfa/prompt?method=email#verify');
  });

  it('allows same-origin absolute URLs', () => {
    expect(
      sanitizeRedirectUrl('https://app.example.com/settings?tab=security', {
        baseOrigin,
      })
    ).toBe('https://app.example.com/settings?tab=security');
  });

  it('blocks javascript:, data:, and vbscript: URLs', () => {
    expect(sanitizeRedirectUrl('javascript:alert(1)', { baseOrigin })).toBe(
      '/'
    );
    expect(
      sanitizeRedirectUrl('  JaVaScRiPt:alert(document.cookie)', { baseOrigin })
    ).toBe('/');
    expect(sanitizeRedirectUrl('java\tscript:alert(1)', { baseOrigin })).toBe(
      '/'
    );
    expect(
      sanitizeRedirectUrl('data:text/html,<script>alert(1)</script>', {
        baseOrigin,
      })
    ).toBe('/');
    expect(sanitizeRedirectUrl('vbscript:msgbox(1)', { baseOrigin })).toBe('/');
  });

  it('blocks protocol-relative, backslash-smuggled, and external open redirects by default', () => {
    expect(sanitizeRedirectUrl('//evil.example/phish', { baseOrigin })).toBe(
      '/'
    );
    expect(sanitizeRedirectUrl('/\\evil.example/phish', { baseOrigin })).toBe(
      '/'
    );
    expect(sanitizeRedirectUrl('\\\\evil.example/phish', { baseOrigin })).toBe(
      '/'
    );
    expect(
      sanitizeRedirectUrl('https://evil.example/login', { baseOrigin })
    ).toBe('/');
  });

  it('allows explicit allowedOrigins when configured', () => {
    expect(
      sanitizeRedirectUrl('https://partner.example.com/welcome', {
        baseOrigin,
        allowedOrigins: ['https://partner.example.com'],
      })
    ).toBe('https://partner.example.com/welcome');
    expect(
      sanitizeRedirectUrl('https://evil.example/welcome', {
        baseOrigin,
        allowedOrigins: ['https://partner.example.com'],
      })
    ).toBe('/');
  });

  it('allows external http(s) origins when allowExternalOrigin is true (OAuth), while still blocking javascript:', () => {
    expect(
      sanitizeRedirectUrl('https://accounts.google.com/o/oauth2/v2/auth', {
        baseOrigin,
        allowExternalOrigin: true,
      })
    ).toBe('https://accounts.google.com/o/oauth2/v2/auth');
    expect(
      sanitizeRedirectUrl('javascript:alert(1)', {
        baseOrigin,
        allowExternalOrigin: true,
      })
    ).toBe('/');
  });

  it('returns custom fallback for empty, null, or invalid values', () => {
    expect(sanitizeRedirectUrl('', { baseOrigin, fallback: '/login' })).toBe(
      '/login'
    );
    expect(sanitizeRedirectUrl(null, { baseOrigin, fallback: '/login' })).toBe(
      '/login'
    );
    expect(
      sanitizeRedirectUrl(undefined, { baseOrigin, fallback: '/login' })
    ).toBe('/login');
  });

  it('preserves relative paths without leading slash as relative URLs and aligns SSR localhost:3000 default', () => {
    expect(
      sanitizeRedirectUrl('dashboard?tab=1', {
        baseOrigin: 'https://app.example.com/en/login',
      })
    ).toBe('/en/dashboard?tab=1');
    expect(
      sanitizeRedirectUrl('./next#done', {
        baseOrigin: 'https://app.example.com/en/login',
      })
    ).toBe('/en/next#done');
  });
});
