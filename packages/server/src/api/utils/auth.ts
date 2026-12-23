import { Config } from '../../utils/Config';

import request from './request';
import { proxyRoutes } from './routes';

export type ProviderName =
  | 'discord'
  | 'github'
  | 'google'
  | 'hubspot'
  | 'linkedin'
  | 'slack'
  | 'twitter'
  | 'email' // magic link
  | 'credentials' // email + password
  | 'azure';

export type Providers = {
  [providerName in ProviderName]: Provider;
};
export type Provider = {
  id: string;
  name: string;
  type: string;
  signinUrl: string;
  callbackUrl: string;
};

export type JWT = {
  email: string;
  sub: string;
  id: string;
  iat: number;
  exp: number;
  jti: string;
};

export type ActiveSession = {
  id: string;
  email: string;
  expires: string;
  user?: {
    id: string;
    name: string;
    image: string;
    email: string;
    emailVerified: void | Date;
  };
};

function isValidSessionPayload(session: unknown): session is ActiveSession {
  if (!session || typeof session !== 'object' || Array.isArray(session)) {
    return false;
  }
  const record = session as Record<string, unknown>;
  if (Object.keys(record).length === 0) {
    return false;
  }
  const user = record.user as Record<string, unknown> | undefined;
  return Boolean(record.id || record.sub || user?.id);
}

export default async function auth(
  req: Request,
  config: Config
): Promise<null | undefined | ActiveSession> {
  const { info, error } = config.logger('[nileauth]');
  info('checking auth');

  const sessionUrl = proxyRoutes(config.apiUrl).SESSION;
  info(`using session ${sessionUrl}`);

  // Clone headers into a fresh GET Request without mutating incoming req.headers
  // (which may be immutable on Edge/Workers/Next.js) or forwarding caller query params.
  const clonedHeaders = new Headers(req.headers);
  clonedHeaders.delete('content-length');
  clonedHeaders.delete('content-type');

  let sessionRequestUrl = `${config.serverOrigin}${config.routes.SESSION}`;
  try {
    const parsedReqUrl = new URL(req.url);
    sessionRequestUrl = `${parsedReqUrl.origin}${config.routes.SESSION}`;
  } catch {
    // fall back to configured serverOrigin
  }

  const sessionReq = new Request(sessionRequestUrl, {
    method: 'GET',
    headers: clonedHeaders,
  });

  const res = await request(sessionUrl, { request: sessionReq }, config);
  if (!res.ok) {
    info(`session check returned HTTP ${res.status}`);
    return undefined;
  }

  const cloned = res.clone();
  try {
    const session = await res.json();
    if (!isValidSessionPayload(session)) {
      info('no session found');
      return undefined;
    }
    info('session active');
    return session;
  } catch {
    try {
      error(await cloned.text());
    } catch {
      error('Failed to read session response body');
    }
    return undefined;
  }
}
