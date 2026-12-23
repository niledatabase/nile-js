'use client';
import * as React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { QueryClient, useMutation } from '@tanstack/react-query';
import { ArrowLeftRight, ChevronDown, Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';

import { Input } from '../../components/ui/input';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../components/ui/form';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { cn, componentFetch, ComponentFetchProps } from '../../lib/utils';
import {
  QueryClientBoundary,
  useQueryClientOrDefault,
} from '../../lib/queryClient';

import { useTenantId, useTenants } from './hooks';
import { ComponentProps, Tenant } from './types';

export { useTenantId, useTenants } from './hooks';

export default function TenantSelector(
  props: ComponentProps
): React.ReactElement {
  const { client } = props ?? {};
  return (
    <QueryClientBoundary client={client}>
      <SelectTenant {...props} />
    </QueryClientBoundary>
  );
}

function SelectTenant(props: ComponentProps) {
  const {
    data: tenants = props.tenants ?? [],
    isLoading,
    isFetching,
    refetch,
  } = useTenants(props);
  const {
    buttonText = 'Create an organization',
    emptyText = 'You are not part of an organization.',
  } = props;

  const [tenantId, setActiveTenant] = useTenantId(props);
  const [open, setOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const tenant = tenants.find((t) => t.id === tenantId);

  useEffect(() => {
    // Set the first tenant if no tenant is selected, but wait until any
    // in-flight refetch settles so stale cache does not clobber a newly created activeTenant.
    if (
      !isFetching &&
      !props.tenants?.length &&
      tenants?.length > 0 &&
      !tenant
    ) {
      setActiveTenant(tenants[0].id);
    }
    // only react to `useTenants`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFetching, props.tenants?.length, tenants]);

  if (!isLoading && tenants.length === 0) {
    // the user isn't part of any tenants, so ask them to add one
    return (
      <div className={cn('flex flex-col items-center gap-2', props.className)}>
        <p>{emptyText}</p>
        <CreateTenant
          {...props}
          onSuccess={(d) => {
            setActiveTenant(d.id);
            setOpen(false);
            refetch();
          }}
          trigger={
            <Button type="button">
              <Plus size={18} /> {buttonText}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <div className={cn(props.className)}>
        <div className="text-sm pb-1.5 opacity-70 flex flex-row gap-1 items-center">
          <ArrowLeftRight size={14} />
          Switch organization
        </div>
        <div className="flex flex-row w-full flex-1 items-center gap-1">
          <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger
              className="group w-80 font-medium text-sm"
              disabled={!tenant?.name}
              onClick={() => {
                setOpen(true);
              }}
            >
              {tenant?.name ?? 'Loading...'}
              <ChevronDown className="transition-transform duration-200 ease-in-out group-data-[state=open]:rotate-180" />
            </DropdownMenuTrigger>

            <DropdownMenuContent className="flex flex-col gap-0.5 max-h-96 overflow-auto custom-scrollbar w-80">
              {tenants?.map((t) => (
                <DropdownMenuItem
                  key={t.id}
                  onClick={() => setActiveTenant(t.id)}
                  active={t.id === tenant?.id}
                >
                  {t.name}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  setCreateDialogOpen(true);
                }}
              >
                <span className="flex items-center gap-1 mx-auto">
                  <Plus size={18} /> Create new organization
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <CreateTenant
            {...props}
            open={createDialogOpen}
            onOpenChange={setCreateDialogOpen}
            onSuccess={(d) => {
              setOpen(false);
              setCreateDialogOpen(false);
              setActiveTenant(d.id);
              refetch();
            }}
          />
        </div>
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AllowedAny = any;
type CreateTenantProps = ComponentFetchProps & {
  trigger?: React.ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  fetchUrl?: string;
  beforeMutate?: (data: AllowedAny) => AllowedAny;
  onSuccess?: (res: Tenant) => void;
  onError?: (error: Error, data: AllowedAny) => void;
  baseUrl?: string;
  client?: QueryClient;
};
type FormValues = { name: string };
function CreateTenant(props: CreateTenantProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = props.open !== undefined;
  const open = isControlled ? props.open : internalOpen;
  const {
    trigger,
    beforeMutate,
    onSuccess,
    onError,
    auth,
    init,
    baseUrl,
    basePath,
  } = props;
  const queryClient = useQueryClientOrDefault(props.client);
  const form = useForm<FormValues>({ defaultValues: { name: '' } });

  const mutation = useMutation(
    {
      mutationFn: async (_data: FormValues) => {
        const trimmed = { ..._data, name: _data.name.trim() };
        const possibleData = beforeMutate && beforeMutate(trimmed);
        const data = possibleData ?? trimmed;

        const response = await componentFetch(
          props?.fetchUrl ?? '/tenants',
          {
            method: 'POST',
            body: JSON.stringify(data),
          },
          { auth, init, baseUrl, basePath, fetchUrl: props.fetchUrl }
        );
        if (!response.ok) {
          const message = await response.text().catch(() => '');
          throw new Error(message || 'Failed to create organization');
        }

        return response.json();
      },
      onSuccess: async (data: AllowedAny) => {
        form.reset({ name: '' });
        if (!isControlled) {
          setInternalOpen(false);
        }
        props.onOpenChange?.(false);

        onSuccess?.(data);
      },
      onError,
    },
    queryClient
  );

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setInternalOpen(nextOpen);
      }
      props.onOpenChange?.(nextOpen);
      if (!nextOpen) {
        form.reset({ name: '' });
        mutation.reset();
      }
    },
    [form, isControlled, mutation, props]
  );
  const onSubmit = useCallback(
    (data: FormValues) => {
      mutation.mutate(data);
    },
    [mutation]
  );
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create an organization</DialogTitle>
          <DialogDescription>
            An organization is a group of users.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="name"
              rules={{
                validate: (value) =>
                  value.trim().length > 0 || 'Organization name is required.',
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Organization name"
                      {...field}
                      autoFocus
                    />
                  </FormControl>
                  <FormDescription>
                    This is the name of your organization.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            {mutation.error ? (
              <p role="alert" className="text-sm text-destructive py-1">
                {mutation.error instanceof Error
                  ? mutation.error.message
                  : 'Failed to create organization'}
              </p>
            ) : null}
            <Button type="submit" className="py-2" loading={mutation.isPending}>
              Submit
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
