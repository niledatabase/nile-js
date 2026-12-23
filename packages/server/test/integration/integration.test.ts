import {
  Nile,
  Server,
  User,
  NileConfig,
  parseToken,
  Tenant,
  Invite,
} from '../../src/index';

const config: NileConfig = { debug: true };

const primaryUser = {
  email: 'delete@me.com',
  password: 'deleteme',
  newTenantName: 'delete@me.com',
};
const userToInvite = {
  email: 'noway@postmortemai.com',
};

const powerCreate = {
  email: 'delete4@me.com',
  password: 'deleteme',
};

const tu = {
  email: 'delete3@me.com',
  password: 'deleteme',
};
const specificTenantId = generateUUIDv7();

const hasIntegrationEnv = Boolean(
  process.env.NILEDB_USER &&
  process.env.NILEDB_PASSWORD &&
  process.env.NILEDB_POSTGRES_URL &&
  process.env.NILEDB_API_URL
);
const describeIntegration = hasIntegrationEnv ? describe : describe.skip;

describeIntegration('api integration', () => {
  it('does api calls for the api sdk', async () => {
    let nile = Nile(config);
    // debugging clean up
    await initialDebugCleanup(nile);
    // make this user for later
    // you have to group things now that are "similar", else you will pollute everything.
    const [tenantUser, verifiedMe] = await nile.noContext(async (nile) => {
      const tenantUser = await nile.auth.signUp<User>(tu);
      const verifiedMe = await nile.users.verifySelf<User>();
      return [tenantUser, verifiedMe];
    });

    expect(verifiedMe.emailVerified).not.toBeNull();

    expect(tenantUser).toMatchObject({ email: tu.email });

    nile = await nile.withContext();
    let user = await nile.auth.signUp<User>(primaryUser);
    // switch to primary user
    nile = await nile.withContext({
      tenantId: user.tenants[0],
    });

    const invite = await nile.tenants.invite(userToInvite.email, true);
    expect(invite.status).toEqual(201);
    const obtainedInvite = await nile.db.query<Invite>(
      'select * from auth.invites where identifier = $1',
      [userToInvite.email]
    );
    const invited = await nile.tenants.acceptInvite(obtainedInvite.rows[0]);
    expect(invited.status).toEqual(302);

    expect(user).toMatchObject({ email: primaryUser.email });
    expect(user.tenants.length).toEqual(1);
    const me = await nile.users.getSelf();
    expect(user).toMatchObject(me);

    const user1Token = parseToken(nile.getContext().headers); // save for later

    // sign up a new user to the same tenant
    const newUser = {
      ...powerCreate,
      tenantId: user.tenants[0],
    };
    // this user was deleted
    const user2 = await nile.auth.signUp<User>(newUser);
    // save the user's context
    const user2Ctx = await nile.withContext();
    expect(user2).toMatchObject({ email: powerCreate.email });
    expect(user2.tenants[0]).toEqual(user.tenants[0]);
    const me2 = await user2Ctx.users.getSelf();
    expect(user2).toMatchObject(me2);

    // be sure its two unique users
    const user2Token = parseToken(user2Ctx.getContext().headers);
    expect(user1Token).not.toEqual(user2Token);

    await nile.auth.signOut();
    expect(nile.getContext().headers.get('cookie')).toEqual(null);
    const failedMe = await nile.users.getSelf(true);
    expect(failedMe.status).toEqual(401);

    // do a sign in
    const signIn = await nile.auth.signIn('credentials', powerCreate);
    expect(signIn.status).toEqual(302);
    expect(signIn.headers.get('location')).toEqual(
      'http://localhost:3000/api/auth/callback/credentials'
    );
    expect(parseToken(signIn.headers)).toEqual(
      parseToken(nile.getContext().headers)
    );

    // delete myself
    const deleted = await nile.users.removeSelf();
    expect(deleted.status).toEqual(204);
    expect((await nile.users.getSelf(true)).status).toEqual(401);

    const updatedPassword = randomString(64);
    expect(user.id).toBeTruthy();

    await nile.auth.signIn('credentials', primaryUser);
    const savedHeaders = nile.getContext().headers;
    primaryUser.password = updatedPassword;
    const reset = await nile.auth.resetPassword(primaryUser);
    expect(reset.headers.get('set-cookie')).not.toBeNull();
    expect(nile.getContext().headers?.get('cookie')).not.toEqual(
      savedHeaders?.get('cookie')
    );

    // Updating session user
    await nile.auth.signIn('credentials', primaryUser);
    user = await nile.users.getSelf<User>();

    expect(user.name).toEqual(null);
    const update = {
      name: 'updatedName',
    };

    const updatedFirstUser = await nile.users.updateSelf(update);

    expect(updatedFirstUser).toMatchObject({
      name: update.name,
    });

    // add a tenant, be sure user is in tenant
    const newTenant = (await nile.tenants.create('betterName')) as {
      id: string;
      name: string;
    };
    expect(newTenant.name).toEqual('betterName');

    const specificTenant = await nile.tenants.create<Tenant>({
      name: 'specific',
      id: specificTenantId,
    });

    expect(specificTenant.id).toEqual(specificTenantId);

    // be sure the tenant we get is the tenant we got
    const checkTenant = await nile.tenants.get<Tenant>(newTenant.id);
    expect(checkTenant.id).toEqual(newTenant.id);

    // be sure the session user is assigned to the created tenant
    const checkMeUpdate = await nile.users.getSelf<User>();
    expect(checkMeUpdate).toMatchObject({
      tenants: expect.arrayContaining([specificTenantId, newTenant.id]),
    });

    // contextualize the remaining queries

    nile = await nile.withContext({
      tenantId: newTenant.id,
    });

    // rename tenant
    const updated = await nile.tenants.update<Tenant>({
      name: 'betterNameAgain',
    });
    expect(updated?.name).toEqual('betterNameAgain');
    // join a user to a tenant
    const newTenantUser = await nile.tenants.addMember<User>(tenantUser.id);
    expect(newTenantUser).toMatchObject({ email: tenantUser.email });

    // list users in the tenant to be sure they are updated
    expect((await nile.tenants.users<User[]>()).length).toEqual(2);

    // remove a user from the tenant
    const removed = await nile.tenants.removeMember(tenantUser.id);
    expect(removed.status).toEqual(204);

    // leave the tenant, check expected things
    await nile.tenants.leaveTenant(newTenant.id);

    const savedTenants = checkMeUpdate.tenants.filter(
      (t) => t !== newTenant.id
    );
    expect((await nile.users.getSelf<User>()).tenants).toEqual(savedTenants);

    const failedNewTenantUser = await nile.tenants.addMember(
      tenantUser.id,
      true
    );
    expect(failedNewTenantUser.status).toEqual(401);
    expect(
      (await nile.tenants.update({ name: 'what name' }, true)).status
    ).toEqual(401);
    expect((await nile.tenants.delete()).status).toEqual(401);
    expect((await nile.tenants.get(true)).status).toEqual(401);
    expect((await nile.tenants.leaveTenant()).status).toEqual(401);
    expect((await nile.tenants.users(true)).status).toEqual(401);

    await nile.db.clearConnections();
  }, 30000);

  it('executes tenant-aware table queries, transactions, and warm pool reuse against live Nile Postgres (#1091)', async () => {
    const nile = new Server(config);
    const tenantAId = generateUUIDv7();
    const tenantBId = generateUUIDv7();
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const marker = `nile-1091-${suffix}`;
    const tableName = `public.nile_sdk_smoke_${suffix}`;

    await nile.db.query(
      `CREATE TABLE ${tableName} (tenant_id uuid NOT NULL, id uuid DEFAULT gen_random_uuid(), title text NOT NULL, PRIMARY KEY (tenant_id, id))`
    );
    await nile.db.query(
      'INSERT INTO public.tenants (id, name) VALUES ($1, $2)',
      [tenantAId, `${marker}-A`]
    );
    await nile.db.query(
      'INSERT INTO public.tenants (id, name) VALUES ($1, $2)',
      [tenantBId, `${marker}-B`]
    );

    try {
      const tenantANile = await nile.withContext({ tenantId: tenantAId });
      const tenantBNile = await nile.withContext({ tenantId: tenantBId });

      // Insert into tenant-aware table under tenant A and tenant B
      await tenantANile.query(
        `INSERT INTO ${tableName} (tenant_id, title) VALUES ($1, $2)`,
        [tenantAId, `${marker}-row-A`]
      );
      await tenantBNile.query(
        `INSERT INTO ${tableName} (tenant_id, title) VALUES ($1, $2)`,
        [tenantBId, `${marker}-row-B`]
      );

      // Repeated warm queries & concurrent multi-tenant queries must preserve strict isolation
      const [rowsA1, rowsA2, rowsB] = await Promise.all([
        tenantANile.query<{ title: string }>(`SELECT title FROM ${tableName}`),
        tenantANile.query<{ title: string }>(`SELECT title FROM ${tableName}`),
        tenantBNile.query<{ title: string }>(`SELECT title FROM ${tableName}`),
      ]);

      expect(rowsA1.rows.map((r) => r.title)).toEqual([`${marker}-row-A`]);
      expect(rowsA2.rows.map((r) => r.title)).toEqual([`${marker}-row-A`]);
      expect(rowsB.rows.map((r) => r.title)).toEqual([`${marker}-row-B`]);

      // Warm pool client survives a SQL error without losing tenant context
      await expect(
        tenantANile.query(`SELECT 1 / 0 FROM ${tableName}`)
      ).rejects.toThrow(/division by zero/i);
      const afterErr = await tenantANile.query<{ title: string }>(
        `SELECT title FROM ${tableName}`
      );
      expect(afterErr.rows.map((r) => r.title)).toEqual([`${marker}-row-A`]);

      // Transactions (ROLLBACK + COMMIT) with SET nile.tenant_id on Nile Postgres
      const txClient = await nile.db.connect();
      try {
        await txClient.query(
          `SET nile.tenant_id = '${tenantAId}'; RESET nile.user_id`
        );
        await txClient.query('BEGIN');
        await txClient.query(
          `INSERT INTO ${tableName} (tenant_id, title) VALUES ($1, $2)`,
          [tenantAId, `${marker}-rolled-back`]
        );
        await txClient.query('ROLLBACK');
        const afterRollback = await txClient.query<{ title: string }>(
          `SELECT title FROM ${tableName} ORDER BY title`
        );
        expect(afterRollback.rows.map((r) => r.title)).toEqual([
          `${marker}-row-A`,
        ]);

        await txClient.query('BEGIN');
        await txClient.query(
          `INSERT INTO ${tableName} (tenant_id, title) VALUES ($1, $2)`,
          [tenantAId, `${marker}-committed`]
        );
        await txClient.query('COMMIT');
        await txClient.query('RESET nile.tenant_id');
      } finally {
        txClient.release();
      }
      const afterCommit = await tenantANile.query<{ title: string }>(
        `SELECT title FROM ${tableName} ORDER BY title`
      );
      expect(afterCommit.rows.map((r) => r.title)).toEqual([
        `${marker}-committed`,
        `${marker}-row-A`,
      ]);

      // Non-RFC-4122 PostgreSQL UUID tenant (all-zero version/variant nibbles, unique per run)
      const customPgUuid = `00000000-0000-0000-0000-${randomString(6)}`;
      await nile.db.query(
        'INSERT INTO public.tenants (id, name) VALUES ($1, $2)',
        [customPgUuid, `${marker}-custom-uuid`]
      );
      try {
        const customNile = await nile.withContext({ tenantId: customPgUuid });
        const customRows = await customNile.query(
          `SELECT count(*)::int AS cnt FROM ${tableName}`
        );
        expect(customRows.rows[0].cnt).toBe(0);
      } finally {
        await nile.db.query('DELETE FROM public.tenants WHERE id = $1', [
          customPgUuid,
        ]);
      }
    } finally {
      for (const tid of [tenantAId, tenantBId]) {
        await nile.db
          .query(`DELETE FROM ${tableName} WHERE tenant_id = $1`, [tid])
          .catch(() => undefined);
        await nile.db
          .query('DELETE FROM public.tenants WHERE id = $1', [tid])
          .catch(() => undefined);
      }
      await nile.db
        .query(`DROP TABLE IF EXISTS ${tableName}`)
        .catch(() => undefined);
      await nile.db.clearConnections();
    }
  }, 30000);
});

async function initialDebugCleanup(nile: Server) {
  // remove the users 1st, fk constraints
  await nile.db.query('delete from auth.credentials');
  await nile.db.query('delete from users.users');

  const tenants = await nile.db.query('select * from tenants;');

  for (const tenant of tenants.rows) {
    await nile.db.query(
      'delete from auth.tenant_oidc_relying_parties where tenant_id = $1',
      [tenant.id]
    );
    await nile.db.query('delete from users.tenant_users where tenant_id = $1', [
      tenant.id,
    ]);
    await nile.db.query('delete from public.tenants where id = $1', [
      tenant.id,
    ]);
  }
}

function generateUUIDv7(): string {
  const now = BigInt(Date.now());

  // Timestamp: 48 bits
  const timestamp = now << 16n;

  // Random bits: 74 bits (to pad rest of UUID)
  const randomBits = crypto.getRandomValues(new Uint8Array(10));
  let rand = 0n;
  for (const byte of randomBits) {
    rand = (rand << 8n) | BigInt(byte);
  }

  // Combine timestamp and random
  const uuidBigInt = timestamp | (rand & 0xffffffffffffn); // Keep lower 48 bits of rand

  // Format UUIDv7 (as per draft spec)
  const hex = uuidBigInt.toString(16).padStart(32, '0');

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    '7' + hex.slice(13, 16), // version 7
    ((parseInt(hex.slice(16, 18), 16) & 0x3f) | 0x80)
      .toString(16)
      .padStart(2, '0') + hex.slice(18, 20), // variant
    hex.slice(20, 32),
  ].join('-');
}
export function randomString(size: number) {
  const i2hex = (i: number) => ('0' + i.toString(16)).slice(-2);
  const r = (a: string, i: number): string => a + i2hex(i);
  const bytes = crypto.getRandomValues(new Uint8Array(size));
  return Array.from(bytes).reduce(r, '');
}
