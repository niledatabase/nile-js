const SENSITIVE_KEY_PATTERN =
  /cookie|authorization|password|secret|token|csrf|api[_-]?key|credential/i;

export function redactSensitiveData(
  value: unknown,
  seen = new WeakSet<object>()
): unknown {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }

  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: value.stack,
    };
  }

  if (value instanceof Headers) {
    const out: Record<string, string> = {};
    value.forEach((v, k) => {
      out[k] = SENSITIVE_KEY_PATTERN.test(k) ? '[REDACTED]' : v;
    });
    return out;
  }

  if (seen.has(value)) {
    return '[Circular]';
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item, seen));
  }

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEY_PATTERN.test(k)) {
      out[k] = '[REDACTED]';
    } else {
      out[k] = redactSensitiveData(v, seen);
    }
  }
  return out;
}

export function safeSerializeMeta(meta?: Record<string, unknown>): string {
  if (!meta) {
    return '';
  }
  try {
    return JSON.stringify(redactSensitiveData(meta));
  } catch {
    return '[Unserializable]';
  }
}
