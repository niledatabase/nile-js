import { useMutation } from '@tanstack/react-query';
import { signIn } from '@niledatabase/client';

import { useQueryClientOrDefault } from '../../lib/queryClient';

import { Props } from './types';

export function useEmailSignInMutation(params?: Props) {
  const {
    onSuccess,
    onError,
    beforeMutate,
    callbackUrl,
    redirect = false,
    init,
    client,
  } = params ?? {};
  const queryClient = useQueryClientOrDefault(client);
  return useMutation(
    {
      mutationFn: async (_data) => {
        const d = { ..._data, callbackUrl, redirect };
        const possibleData = beforeMutate && beforeMutate(d);
        const data = possibleData ?? d;
        const res = await signIn('email', { init, ...data });
        if ((redirect === false && !res) || (res && (!res.ok || res.error))) {
          throw new Error(res?.error ?? 'Email sign in failed');
        }
        return res as unknown as Response;
      },
      onSuccess,
      onError,
    },
    queryClient
  );
}

export function useEmailSignIn(params?: Props) {
  return useEmailSignInMutation(params).mutate;
}
