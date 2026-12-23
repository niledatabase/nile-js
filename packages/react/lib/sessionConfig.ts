import * as React from 'react';

export interface SessionConfigValue {
  baseUrl?: string;
  basePath?: string;
  allowedOrigins?: string[];
}

export const SessionConfigContext = React.createContext<
  SessionConfigValue | undefined
>(undefined);

export function useSessionConfig(): SessionConfigValue | undefined {
  return React.useContext(SessionConfigContext);
}
