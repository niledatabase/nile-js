import { QueryClient, useMutation } from '@tanstack/react-query';
import { signUp } from '@niledatabase/client';

import { usePrefetch } from '../../lib/utils';
import { useQueryClientOrDefault } from '../../lib/queryClient';

import { Props, SignUpInfo } from './types';

export function useSignUpMutation<T extends SignUpInfo>(
  params: Props = {},
  client?: QueryClient
) {
  const {
    onSuccess,
    onError,
    beforeMutate,
    client: paramsClient,
    ...remaining
  } = params ?? {};
  const queryClient = useQueryClientOrDefault(client ?? paramsClient);

  const mutation = useMutation(
    {
      mutationFn: async (_data: T) => {
        const possibleData = beforeMutate && beforeMutate(_data);
        const payload: T = { ..._data, ...possibleData };
        const res = await signUp({
          ...remaining,
          ...payload,
        });
        if (!res) {
          return undefined;
        }
        const { data, error } = res;
        if (error) {
          throw new Error(error);
        }
        return data;
      },

      onSuccess,
      onError,
    },
    queryClient
  );

  usePrefetch({ ...params, client: queryClient });

  return mutation;
}

export function useSignUp<T extends SignUpInfo>(
  params: Props = {},
  client?: QueryClient
) {
  return useSignUpMutation<T>(params, client).mutate;
}
