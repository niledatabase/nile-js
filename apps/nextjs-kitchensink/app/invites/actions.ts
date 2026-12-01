'use server';

import { cookies } from 'next/headers';
import { Invite, User } from '@niledatabase/server';
import { revalidatePath } from 'next/cache';

import { nile } from '../api/[...nile]/nile';

type ServerResponse = {
  ok: boolean;
  message?: string;
  data?: Invite;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireTenantMembership(tenantId?: string | null) {
  const me = await nile.users.getSelf();
  if (!me || me instanceof Response) {
    throw new Error('Unauthorized');
  }
  if (!tenantId || !UUID_REGEX.test(tenantId)) {
    throw new Error('Invalid or missing tenant ID');
  }
  if (!Array.isArray(me.tenants) || !me.tenants.includes(tenantId)) {
    throw new Error('Forbidden');
  }
  return { me, tenantId };
}

export async function resend(invite: Invite) {
  const cookieTenantId = (await cookies()).get('nile.tenant-id')?.value;
  const { tenantId } = await requireTenantMembership(
    invite.tenant_id ?? cookieTenantId
  );
  const email = invite.identifier;
  if (!email) {
    throw new Error('Invite email is required');
  }

  await nile.withContext({ tenantId }, async (ctxNile) => {
    await ctxNile.tenants.invite({
      email,
      callbackUrl: `/invites/handle-invite?email=${encodeURIComponent(email)}`,
    });
  });
  revalidatePath('/invites');
}

export async function deleteInvite(invite: Invite) {
  const { tenantId } = await requireTenantMembership(invite.tenant_id);
  await nile.withContext({ tenantId }, async (ctxNile) => {
    await ctxNile.tenants.deleteInvite(invite.id);
  });

  revalidatePath('/invites');
}

export async function removeUser(user: User) {
  const cookieTenantId = (await cookies()).get('nile.tenant-id')?.value;
  const { tenantId } = await requireTenantMembership(cookieTenantId);
  if (!user?.id || !UUID_REGEX.test(user.id)) {
    throw new Error('Invalid user ID');
  }

  await nile.withContext({ tenantId }, async ({ db }) => {
    await db.query(
      'DELETE FROM users.tenant_users WHERE user_id = $1 AND tenant_id = $2',
      [user.id, tenantId]
    );
  });
  revalidatePath('/invites');
}

export async function inviteUser(
  _: unknown,
  formData: FormData
): Promise<ServerResponse> {
  'use server';

  const me = await nile.users.getSelf();
  if (!me || me instanceof Response) {
    return { ok: false, message: 'Unauthorized' };
  }

  const email = formData.get('email');
  if (typeof email !== 'string' || !email.trim()) {
    return { ok: false, message: 'Email is required' };
  }

  const cookieTenantId = (await cookies()).get('nile.tenant-id')?.value;
  const tenantId =
    cookieTenantId && me.tenants.includes(cookieTenantId)
      ? cookieTenantId
      : me.tenants[0];
  if (!tenantId) {
    return { ok: false, message: 'No active tenant found' };
  }

  const response = await nile.withContext({ tenantId }, async (ctxNile) => {
    return await ctxNile.tenants.invite({
      email: email.trim(),
      callbackUrl: `/invites/handle-invite?email=${encodeURIComponent(
        email.trim()
      )}`,
    });
  });
  if (response instanceof Response) {
    return {
      ok: false,
      message: `Failed to create invite for user: ${await response.text()}`,
    };
  }

  revalidatePath('/invites');
  return { ok: true, data: response };
}

export async function setActiveTenant(tenantId: string) {
  const { tenantId: verifiedTenantId } = await requireTenantMembership(
    tenantId
  );
  const cooks = await cookies();
  cooks.set('nile.tenant-id', verifiedTenantId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  revalidatePath('/invites');
}
