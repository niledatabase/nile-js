'use client';
import { BadgeCheck, CalendarCheck, CircleUserRound, Mail } from 'lucide-react';
import * as React from 'react';
import { useMemo } from 'react';

import { cn } from '../../lib/utils';
import { QueryClientBoundary } from '../../lib/queryClient';

import { HookProps, useMe } from './hooks';

export { useMe } from './hooks';

type Props = HookProps & {
  profilePicturePlaceholder?: React.ReactElement;
  className?: string;
};

export default function UserInfo(props: Props): React.ReactElement {
  return (
    <QueryClientBoundary client={props.client}>
      <UserInfoC {...props} />
    </QueryClientBoundary>
  );
}
function formatCreatedUtc(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(date);
}

function UserInfoC(props: Props) {
  const user = useMe(props);
  const picture = React.useMemo(() => {
    if (user && typeof user === 'object' && 'picture' in user && user.picture) {
      return (
        <img
          src={user.picture}
          alt={`${user.name ?? user.email} profile picture`}
          referrerPolicy="no-referrer"
        />
      );
    }

    if (props.profilePicturePlaceholder) {
      return props.profilePicturePlaceholder;
    }
    return (
      <div
        className="drop-shadow-md"
        style={{
          background: 'linear-gradient(90deg, #F4C587, #D6D3E9, #99D2EC)',
        }}
      >
        <CircleUserRound
          size={100}
          className="opacity-70 stroke-black"
          style={{ strokeWidth: '.5px' }}
        />
      </div>
    );
  }, [user, props.profilePicturePlaceholder]);

  const name = useMemo(() => {
    if (user?.name) {
      return user?.name;
    }
    let out = '';
    if (user?.givenName) {
      out = user?.givenName;
    }
    if (user?.familyName) {
      out = `${out} ${user?.familyName}`;
    }
    return out;
  }, [user?.familyName, user?.givenName, user?.name]);

  if (!user) {
    return 'Loading...';
  }
  return (
    <div className={cn(props.className, 'flex flex-col gap-2 items-center')}>
      <div className="flex flex-col gap-5 pb-2 items-center">
        <div className="flex flex-col gap-2 items-center w-36 mx-auto">
          <div className="rounded-full border border-background overflow-hidden shadow-md">
            {picture}
          </div>
        </div>
        <div className="font-bold flex flex-row gap-1 capitalize">{name}</div>
      </div>
      <div className="flex flex-row gap-5 justify-between w-full">
        <div className="flex flex-row gap-2 text-sm items-center w-36">
          <Mail size={14} />
          Email:
        </div>
        <div className="flex flex-row gap-1 items-center">
          {user.emailVerified ? (
            <BadgeCheck className="stroke-white fill-green-700" size={14} />
          ) : (
            <BadgeCheck className="opacity-40" size={14} />
          )}
          {user.email}{' '}
        </div>
      </div>
      {user.created ? (
        <div className="flex flex-row gap-5 justify-between w-full">
          <div className="flex flex-row gap-2 text-sm items-center w-36">
            <CalendarCheck size={14} />
            Created:
          </div>
          {formatCreatedUtc(user.created)}
        </div>
      ) : null}
    </div>
  );
}
