/* eslint-disable @typescript-eslint/no-explicit-any */

// Note about signIn() and signOut() methods:
//
// On signIn() and signOut() we pass 'json: true' to request a response in JSON
// instead of HTTP as redirect URLs on other domains are not returned to
// requests made using the fetch API in the browser, and we need to ask the API
// to return the response as a JSON object (the end point still defaults to
// returning an HTTP response with a redirect for non-JavaScript clients).
//
// We use HTTP POST requests with CSRF Tokens to protect against CSRF attacks.

import * as React from 'react';
import {
  auth,
  getStatus,
  broadcast,
  Listener,
  NileSession,
  NonErrorSession,
  AuthState,
} from '@niledatabase/client';

import { SessionConfigContext } from '../sessionConfig';
import { QueryClientBoundary } from '../queryClient';

export interface SessionProviderProps {
  children: React.ReactNode;
  session?: NileSession;
  baseUrl?: string;
  basePath?: string;
  allowedOrigins?: string[];
  /**
   * A time interval (in seconds) after which the session will be re-fetched.
   * If set to `0` (default), the session is not polled.
   */
  refetchInterval?: number;
  /**
   * `SessionProvider` automatically refetches the session when the user switches between windows.
   * This option activates this behaviour if set to `true` (default).
   */
  refetchOnWindowFocus?: boolean;
  /**
   * Set to `false` to stop polling when the device has no internet access offline (determined by `navigator.onLine`)
   *
   * [`navigator.onLine` documentation](https://developer.mozilla.org/en-US/docs/Web/API/NavigatorOnLine/onLine)
   */
  refetchWhenOffline?: false;
}
function useOnline() {
  const [isOnline, setIsOnline] = React.useState(true);

  React.useEffect(() => {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.onLine === 'boolean'
    ) {
      setIsOnline(navigator.onLine);
    }

    const setOnline = () => setIsOnline(true);
    const setOffline = () => setIsOnline(false);

    window.addEventListener('online', setOnline);
    window.addEventListener('offline', setOffline);

    return () => {
      window.removeEventListener('online', setOnline);
      window.removeEventListener('offline', setOffline);
    };
  }, []);

  return isOnline;
}

const createAuthorizerSnapshot = (): AuthState => ({
  basePath: auth.state.basePath,
  baseUrl: auth.state.baseUrl,
  lastSync: auth.state.lastSync,
  getSession: auth.state.getSession,
  session: auth.state.session,
  loading: auth.state.loading,
});

const serverAuthorizerSnapshot: AuthState = Object.freeze({
  basePath: '/api',
  baseUrl: '',
  lastSync: 0,
  getSession: () => undefined,
  session: undefined,
  loading: true,
});

let cachedAuthorizerSnapshot: AuthState = createAuthorizerSnapshot();

const subscribeToAuthorizer = (onStoreChange: () => void) => {
  const handler: Listener = () => {
    cachedAuthorizerSnapshot = createAuthorizerSnapshot();
    onStoreChange();
  };
  auth.addListener(handler);
  return () => auth.removeListener(handler);
};

const getAuthorizerSnapshot = (): AuthState => {
  const current = auth.state;
  if (
    cachedAuthorizerSnapshot.session !== current.session ||
    cachedAuthorizerSnapshot.loading !== current.loading ||
    cachedAuthorizerSnapshot.basePath !== current.basePath ||
    cachedAuthorizerSnapshot.baseUrl !== current.baseUrl ||
    cachedAuthorizerSnapshot.lastSync !== current.lastSync ||
    cachedAuthorizerSnapshot.getSession !== current.getSession
  ) {
    cachedAuthorizerSnapshot = createAuthorizerSnapshot();
  }
  return cachedAuthorizerSnapshot;
};

const getAuthorizerServerSnapshot = (): AuthState => serverAuthorizerSnapshot;

function useAuthorizerState() {
  return React.useSyncExternalStore(
    subscribeToAuthorizer,
    getAuthorizerSnapshot,
    getAuthorizerServerSnapshot
  );
}

type UpdateSession = (
  data?: any
) => Promise<NonErrorSession | null | undefined>;

type SessionContextBase = {
  update: UpdateSession;
  state: AuthState;
};

type SessionContextRequired =
  | (SessionContextBase & {
      data: NonErrorSession;
      status: 'authenticated';
    })
  | (SessionContextBase & {
      data: null | undefined;
      status: 'loading';
    });

type SessionContextOptional =
  | (SessionContextBase & {
      data: NonErrorSession;
      status: 'authenticated';
    })
  | (SessionContextBase & {
      data: null | undefined;
      status: 'unauthenticated' | 'loading';
    });

export type SessionContextValue<R extends boolean = false> = R extends true
  ? SessionContextRequired
  : SessionContextOptional;

export const SessionContext = React.createContext?.<
  SessionContextValue | undefined
>(undefined);

export interface UseSessionOptions<R extends boolean> {
  required: R;
  /** Defaults to `signIn` */
  onUnauthenticated?: () => void;
}
/**
 * React Hook that gives you access
 * to the logged in user's session data.
 *
 * [Documentation](https://next-auth.js.org/getting-started/client#usesession)
 */
export function useSession<R extends boolean>(
  options?: UseSessionOptions<R>
): SessionContextValue<R> {
  if (!SessionContext) {
    throw new Error('React Context is unavailable in Server Components');
  }

  const value = React.useContext(SessionContext) as
    SessionContextValue<R> | undefined;

  if (!value) {
    throw new Error('useSession must be wrapped in a <SessionProvider />');
  }

  const { required, onUnauthenticated } = options ?? {};
  const sessionConfig = React.useContext(SessionConfigContext);

  const requiredAndNotLoading = required && value.status === 'unauthenticated';
  const basePath =
    sessionConfig?.basePath ||
    value.state?.basePath ||
    auth.state.basePath ||
    '/api';

  React.useEffect(() => {
    if (requiredAndNotLoading && typeof window !== 'undefined') {
      const url = `${basePath}/auth/signin?${new URLSearchParams({
        error: 'SessionRequired',
        callbackUrl: window.location.href,
      })}`;
      if (onUnauthenticated) onUnauthenticated();
      else window.location.href = url;
    }
  }, [requiredAndNotLoading, onUnauthenticated, basePath]);

  if (requiredAndNotLoading) {
    return {
      data: value.data,
      update: value.update,
      status: 'loading',
      state: value.state,
    };
  }

  return value;
}

/**
 * Signs the user out, by removing the session cookie.
 * Automatically adds the CSRF token to the request.
 *
 * [Documentation](https://next-auth.js.org/getting-started/client#signout)
 */

/**
 * Provider to wrap the app in to make session data available globally.
 * Can also be used to throttle the number of requests to the endpoint
 * `/api/auth/session`.
 *
 * [Documentation](https://next-auth.js.org/getting-started/client#sessionprovider)
 */
function isResponse(value: unknown): value is Response {
  return typeof Response !== 'undefined' && value instanceof Response;
}

export function SessionProvider(
  props: SessionProviderProps
): React.ReactElement {
  if (!SessionContext) {
    throw new Error('React Context is unavailable in Server Components');
  }
  const {
    children,
    refetchWhenOffline,
    refetchInterval,
    refetchOnWindowFocus = true,
  } = props;
  const state = useAuthorizerState();

  const providedSession =
    props.session !== undefined && !isResponse(props.session)
      ? props.session
      : undefined;

  const session =
    state.session === undefined
      ? (providedSession ?? null)
      : (state.session ?? null);

  React.useEffect(() => {
    if (props.basePath || props.baseUrl || props.allowedOrigins) {
      auth.configure({
        basePath: props.basePath,
        baseUrl: props.baseUrl,
        allowedOrigins: props.allowedOrigins,
      });
    }
    if (props.session !== undefined && !isResponse(props.session)) {
      auth.initialize({ baseUrl: props.baseUrl, session: props.session });
    } else {
      if (!auth.status) {
        auth.getSession();
      }
    }
  }, [props.basePath, props.baseUrl, props.allowedOrigins, props.session]);

  const isOnline = useOnline();
  const shouldRefetch = refetchWhenOffline !== false || isOnline;

  const visibilityHandler = React.useCallback(() => {
    if (document.visibilityState === 'visible') {
      auth.sync('visibilitychange');
    }
  }, []);

  React.useEffect(() => {
    if (refetchInterval && shouldRefetch) {
      const refetchIntervalTimer = setInterval(() => {
        if (auth.state.session) {
          auth.getSession({ event: 'poll' });
        }
      }, refetchInterval * 1000);
      return () => clearInterval(refetchIntervalTimer);
    }
  }, [refetchInterval, shouldRefetch]);

  React.useEffect(() => {
    if (refetchOnWindowFocus) {
      document.addEventListener('visibilitychange', visibilityHandler, false);
    } else {
      document.removeEventListener('visibilitychange', visibilityHandler);
    }

    const unsubscribe = broadcast.receive(() => auth.sync('storage'));

    return () => {
      unsubscribe();
      document.removeEventListener(
        'visibilitychange',
        visibilityHandler,
        false
      );
    };
  }, [refetchOnWindowFocus, visibilityHandler]);

  const sessionConfigValue = React.useMemo(
    () => ({
      baseUrl: props.baseUrl,
      basePath: props.basePath,
      allowedOrigins: props.allowedOrigins,
    }),
    [props.baseUrl, props.basePath, props.allowedOrigins]
  );

  const isLoading =
    state.session === undefined && providedSession !== undefined
      ? false
      : state.loading;
  const status = getStatus(isLoading, session);
  const value = React.useMemo(() => {
    return {
      data: session ?? null,
      status,
      state,
      async update() {
        return await auth.refreshSession();
      },
    };
  }, [session, state, status]);
  return (
    <SessionConfigContext.Provider value={sessionConfigValue}>
      <QueryClientBoundary>
        <SessionContext.Provider value={value as any}>
          {children}
        </SessionContext.Provider>
      </QueryClientBoundary>
    </SessionConfigContext.Provider>
  );
}
