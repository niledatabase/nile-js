import { useMutation } from '@tanstack/react-query';
import { signIn } from '@niledatabase/client';

import { useQueryClientOrDefault } from '../../lib/queryClient';

import { Props, LoginInfo } from './types';

export function useSignInMutation(params?: Props) {
  const {
    onSuccess,
    onError,
    beforeMutate,
    callbackUrl,
    init,
    baseUrl,
    fetchUrl,
    resetUrl,
    auth,
    redirect,
    client,
  } = params ?? {};
  const queryClient = useQueryClientOrDefault(client);
  return useMutation(
    {
      mutationFn: async (_data: LoginInfo) => {
        const d = { ..._data, callbackUrl };
        const possibleData = beforeMutate && beforeMutate(d);
        const data = possibleData ?? d;
        const res = await signIn(data.provider, {
          init,
          auth,
          baseUrl,
          fetchUrl,
          redirect,
          resetUrl,
          ...data,
        });
        if (redirect === false && !res) {
          throw new Error('Sign in failed');
        }
        const isMfaChallenge =
          res?.status === 401 &&
          !res.error &&
          res.data != null &&
          typeof res.data === 'object' &&
          'scope' in res.data;
        if (res && !isMfaChallenge && (!res.ok || res.error)) {
          throw new Error(res.error ?? 'Sign in failed');
        }
        return res;
      },
      onSuccess,
      onError,
    },
    queryClient
  );
}

export function useSignIn(params?: Props) {
  return useSignInMutation(params).mutate;
}
