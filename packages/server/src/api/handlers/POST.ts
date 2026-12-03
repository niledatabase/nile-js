import { matchesLog } from '../../utils/Logger';
import tenants, { matches as matchesTenants } from '../routes/tenants';
import users, { matches as matchesUsers } from '../routes/users';
import signup, { matches as matchesSignup } from '../routes/signup';
import tenantUsers, {
  matches as matchesTenantUsers,
} from '../routes/tenants/[tenantId]/users';
import inviteUsers, {
  matches as matchesInviteUsers,
} from '../routes/tenants/[tenantId]/invite';
import { Routes } from '../types';
import { ExtensionState } from '../../types';
import { Config } from '../../utils/Config';
import * as authRoutes from '../routes/auth';

export default function POSTER(configRoutes: Routes, config: Config) {
  const { info, warn, error } = config.logger('[POST MATCHER]');
  return async function POST(...params: unknown[]) {
    // convert whatever `req` we are getting to something that will work with express.
    const handledRequest = await config.extensionCtx?.runExtensions(
      ExtensionState.onHandleRequest,
      config,
      params
    );
    // if this has been overridden, we don't do anything else.
    // for express, when you do this, make a new internal instance that does not have
    // `onHandleRequest`
    if (handledRequest) {
      return handledRequest;
    }
    // the default
    const req = params[0] instanceof Request ? params[0] : null;
    if (!req) {
      error('Proxy requests failed, a Request object was not passed.');
      return new Response('Invalid request', { status: 400 });
    }
    // special case for logging client errors (debug-only, size-capped, sanitized)
    if (matchesLog(configRoutes, req)) {
      if (!config.debug) {
        return new Response(null, { status: 404 });
      }
      const MAX_LOG_BYTES = 4096;
      const contentLength = Number(req.headers.get('content-length') ?? 0);
      if (Number.isFinite(contentLength) && contentLength > MAX_LOG_BYTES) {
        return new Response('Log payload too large', { status: 413 });
      }
      try {
        const rawText = await readBoundedText(req, MAX_LOG_BYTES);
        if (rawText === null) {
          return new Response('Log payload too large', { status: 413 });
        }
        const sanitized = sanitizeLogString(rawText);
        if (sanitized) {
          error(sanitized);
        }
      } catch {
        // ignore unreadable/disturbed request bodies
      }
      return new Response(null, { status: 200 });
    }
    // order matters for tenantUsers
    if (matchesTenantUsers(configRoutes, req)) {
      info('matches tenant users');
      return tenantUsers(req, config);
    }
    // order matters for tenantInvites
    if (matchesInviteUsers(configRoutes, req)) {
      info('matches tenant invite');
      return inviteUsers(req, config);
    }

    if (matchesSignup(configRoutes, req)) {
      info('matches signup');
      return signup(req, config);
    }

    if (matchesTenants(configRoutes, req)) {
      info('matches tenants');
      return tenants(req, config);
    }

    if (matchesUsers(configRoutes, req)) {
      info('matches users');
      return users(req, config);
    }

    if (authRoutes.matchSession(configRoutes, req)) {
      info('matches session');
      return authRoutes.handleSession(req, config);
    }

    if (authRoutes.matchSignIn(configRoutes, req)) {
      info('matches signin');
      return authRoutes.handleSignIn(req, config);
    }
    if (authRoutes.matchesMfa(configRoutes, req)) {
      info('matches mfa');
      return authRoutes.handleMfa(req, config);
    }
    if (authRoutes.matchesPasswordReset(configRoutes, req)) {
      info('matches password reset');
      return authRoutes.handlePasswordReset(req, config);
    }

    if (authRoutes.matchProviders(configRoutes, req)) {
      info('matches providers');
      return authRoutes.handleProviders(req, config);
    }

    if (authRoutes.matchCsrf(configRoutes, req)) {
      info('matches csrf');
      return authRoutes.handleCsrf(req, config);
    }

    if (authRoutes.matchCallback(configRoutes, req)) {
      info('matches callback');
      return authRoutes.handleCallback(req, config);
    }
    if (authRoutes.matchSignOut(configRoutes, req)) {
      info('matches signout');
      return authRoutes.handleSignOut(req, config);
    }
    if (authRoutes.matchesVerifyEmail(configRoutes, req)) {
      info('matches verify-email');
      return authRoutes.handleVerifyEmail(req, config);
    }

    warn(`No POST routes matched ${req.url}`);
    return new Response(null, { status: 404 });
  };
}

async function readBoundedText(
  req: Request,
  maxBytes: number
): Promise<string | null> {
  if (req.bodyUsed || !req.body) {
    return '';
  }
  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let totalBytes = 0;
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => undefined);
          return null;
        }
        text += decoder.decode(value, { stream: true });
      }
    }
    text += decoder.decode();
    return text;
  } finally {
    reader.releaseLock();
  }
}

function sanitizeLogString(input: string): string {
  // Strip ANSI CSI/OSC escape sequences and ASCII control characters (including CR/LF)
  return (
    input
      // eslint-disable-next-line no-control-regex
      .replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '')
      // eslint-disable-next-line no-control-regex
      .replace(/[\r\n\x00-\x1f\x7f]/g, ' ')
      .trim()
  );
}
