import {
  SignOutButton,
  SignUpForm,
  SignedIn,
  SignedOut,
  TenantSelector,
  UserInfo,
} from '@niledatabase/react';
import { Tenant, User } from '@niledatabase/server';
import { NileSession } from '@niledatabase/client';

import { nile } from '../api/[...nile]/nile';

export default async function SignUpPage() {
  const [rawSession, rawMe, rawTenants] = await Promise.all([
    nile.auth.getSession<NileSession>(),
    nile.users.getSelf<User | Response>(),
    nile.tenants.list<Tenant[] | Response>(),
  ]);
  const session = rawSession instanceof Response ? undefined : rawSession;
  const me = rawMe instanceof Response ? undefined : rawMe;
  const tenants = rawTenants instanceof Response ? [] : rawTenants;
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <SignedIn className="flex flex-col gap-4" session={session}>
        {me ? <UserInfo user={me} /> : null}
        <TenantSelector className="py-6 mb-10" tenants={tenants} />
        <SignOutButton />
      </SignedIn>
      <SignedOut session={session}>
        <SignUpForm createTenant />
      </SignedOut>
    </div>
  );
}
