/* eslint-disable @typescript-eslint/no-explicit-any */

import Authorizer from './Authorizer';

/* eslint-disable no-console */
export class UnknownError extends Error {
  code: string;
  constructor(error: Error | string) {
    // Support passing error or string
    super((error as Error)?.message ?? error);
    this.name = 'UnknownError';
    this.code = (error as any).code;
    if (error instanceof Error) {
      this.stack = error.stack;
    }
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      stack: this.stack,
    };
  }
}

// TODO: better typing
/** Makes sure that error is always serializable without mutating inputs */
function formatError(o: unknown): unknown {
  if (o instanceof UnknownError) {
    return {
      name: o.name,
      message: o.message,
      stack: o.stack,
      code: o.code,
    };
  }
  if (o instanceof Error) {
    return { message: o.message, stack: o.stack, name: o.name };
  }
  if (hasErrorProperty(o)) {
    const formattedInner = formatError(o.error);
    const innerMessage =
      formattedInner &&
      typeof formattedInner === 'object' &&
      'message' in formattedInner
        ? (formattedInner as { message?: unknown }).message
        : undefined;
    return {
      ...o,
      error: formattedInner,
      message: o.message ?? innerMessage,
    };
  }
  return o;
}

function hasErrorProperty(
  x: unknown
): x is { error: Error; [key: string]: unknown } {
  return Boolean(
    x && typeof x === 'object' && 'error' in x && (x as any).error
  );
}

export type WarningCode =
  | 'NEXTAUTH_URL'
  | 'NO_SECRET'
  | 'TWITTER_OAUTH_2_BETA'
  | 'DEBUG_ENABLED';

/**
 * Override any of the methods, and the rest will use the default logger.
 *
 * [Documentation](https://next-auth.js.org/configuration/options#logger)
 */
export interface LoggerInstance extends Record<string, (...args: any) => any> {
  warn: (code: WarningCode) => void;
  error: (
    code: string,
    /**
     * Either an instance of (JSON serializable) Error
     * or an object that contains some debug information.
     * (Error is still available through `metadata.error`)
     */
    metadata: Error | { error: Error; [key: string]: unknown }
  ) => void;
  debug: (code: string, metadata: unknown) => void;
}

const _logger: LoggerInstance = {
  error(code, metadata) {
    const formatted = formatError(metadata);
    const message =
      formatted && typeof formatted === 'object' && 'message' in formatted
        ? (formatted as { message?: unknown }).message
        : undefined;
    console.error(`[nile-auth][error][${code}]`, message, formatted);
  },
  warn(code) {
    console.warn(`[nile-auth][warn][${code}]`);
  },
  debug(code, metadata) {
    console.log(`[next-auth][debug][${code}]`, metadata);
  },
};

/**
 * Override the built-in logger with user's implementation.
 * Any `undefined` level will use the default logger.
 */
export function setLogger(
  newLogger: Partial<LoggerInstance> = {},
  debug?: boolean
) {
  // Turn off debug logging if `debug` isn't set to `true`
  if (!debug) _logger.debug = () => undefined;

  if (newLogger.error) _logger.error = newLogger.error;
  if (newLogger.warn) _logger.warn = newLogger.warn;
  if (newLogger.debug) _logger.debug = newLogger.debug;
}

export default _logger;

/** Serializes client-side log messages and sends them to the server */
export function proxyLogger(
  logger: LoggerInstance = _logger,
  authorizer: Authorizer
): LoggerInstance {
  try {
    if (typeof window === 'undefined') {
      return logger;
    }

    const clientLogger: Record<string, unknown> = {};
    for (const level in logger) {
      clientLogger[level] = (code: string, metadata?: unknown) => {
        try {
          logger[level]?.(code, metadata); // Logs to console

          const formatted =
            level === 'error' ? formatError(metadata) : metadata;
          const payload: Record<string, string> = {
            level,
            code,
            client: 'true',
          };

          if (formatted && typeof formatted === 'object') {
            for (const [key, value] of Object.entries(
              formatted as Record<string, unknown>
            )) {
              if (value === undefined) continue;
              payload[key] =
                typeof value === 'object' && value !== null
                  ? JSON.stringify(value)
                  : String(value);
            }
          } else if (formatted !== undefined) {
            payload.message = String(formatted);
          }

          const url = `${authorizer.apiBaseUrl}/_log`;
          const body = new URLSearchParams(payload);
          if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
            return navigator.sendBeacon(url, body);
          }
          return fetch(url, { method: 'POST', body, keepalive: true }).catch(
            () => undefined
          );
        } catch {
          return undefined;
        }
      };
    }
    return clientLogger as unknown as LoggerInstance;
  } catch {
    return _logger;
  }
}

export const logger = (authorizer: Authorizer) =>
  proxyLogger(_logger, authorizer);
