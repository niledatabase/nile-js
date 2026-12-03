export function fQUrl(
  callbackUrl: null | string,
  path: string,
  fallbackOrigin?: string | null
) {
  if (path.startsWith('/')) {
    const base = callbackUrl || fallbackOrigin;
    if (base) {
      try {
        const { origin } = new URL(base);
        return `${origin}${path}`;
      } catch {
        // fall through to validation error
      }
    }
  }
  try {
    new URL(path);
  } catch {
    throw new Error('An invalid URL has been passed.');
  }
  return path;
}
