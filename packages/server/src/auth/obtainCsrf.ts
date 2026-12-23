import { fetchCsrf } from '../api/routes/auth/csrf';
import { Config } from '../utils/Config';
import { ctx } from '../api/utils/request-context';

import { parseCSRF } from '.';

function extractCookiePairs(headers: Headers): Map<string, string> {
  const map = new Map<string, string>();
  const cookieHeader = headers.get('cookie');
  if (cookieHeader) {
    for (const part of cookieHeader.split(/;\s*/)) {
      if (!part) continue;
      const eqIdx = part.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = part.slice(0, eqIdx).trim();
      const val = part.slice(eqIdx + 1).trim();
      if (key) {
        map.set(key, val);
      }
    }
  }
  return map;
}

function splitSetCookieValues(values: string[]): string[] {
  const result: string[] = [];
  for (const entry of values) {
    for (const part of entry.split(/,\s*(?=[^;,\s]+=)/)) {
      const trimmed = part.trim();
      if (trimmed) {
        result.push(trimmed);
      }
    }
  }
  return result;
}

function extractSetCookies(headers: Headers): string[] {
  if (typeof headers.getSetCookie === 'function') {
    const list = headers.getSetCookie();
    if (list.length > 0) {
      return splitSetCookieValues(list);
    }
  }
  const single = headers.get('set-cookie');
  return single ? splitSetCookieValues([single]) : [];
}

export default async function obtainCsrf<T = Response | { csrfToken: string }>(
  config: Config,
  rawResponse = false
) {
  const { headers } = ctx.get();
  const res = await fetchCsrf(config);
  const csrfCook = parseCSRF(res.headers);

  // Merge new response cookies into existing request cookies without dropping
  // nile.tenant-id, nile.reset, session tokens, or app cookies.
  const mergedCookies = extractCookiePairs(headers);
  for (const setCookie of extractSetCookies(res.headers)) {
    const pair = setCookie.split(';')[0];
    const eqIdx = pair.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = pair.slice(0, eqIdx).trim();
    const val = pair.slice(eqIdx + 1).trim();
    if (key) {
      mergedCookies.set(key, val);
    }
  }

  if (mergedCookies.size > 0) {
    const serialized = Array.from(mergedCookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
    const cookieUpdate = new Headers({ cookie: serialized });
    ctx.set({ headers: cookieUpdate });
  }

  if (csrfCook && !rawResponse) {
    const eqIdx = csrfCook.indexOf('=');
    const value = eqIdx >= 0 ? csrfCook.slice(eqIdx + 1) : '';
    const [token] = decodeURIComponent(value).split('|');
    return { csrfToken: token } as T;
  }

  if (rawResponse) {
    return res as T;
  }
  try {
    return (await res.clone().json()) as T;
  } catch {
    return res as T;
  }
}
