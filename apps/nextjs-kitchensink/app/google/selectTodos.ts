import { cookies } from 'next/headers';

import { nile } from '../api/[...nile]/nile';

export default async function selectTodos() {
  const loggedIn = await nile.auth.getSession();
  if (!loggedIn || loggedIn instanceof Response) {
    return { rows: [] };
  }

  const me = await nile.users.getSelf();
  if (!me || me instanceof Response) {
    return { rows: [] };
  }

  const cookieTenantId = (await cookies()).get('nile.tenant-id')?.value;
  const tenantId =
    cookieTenantId && me.tenants.includes(cookieTenantId)
      ? cookieTenantId
      : me.tenants[0];

  if (!tenantId) {
    return { rows: [] };
  }

  return await nile.withContext({ tenantId }, async (ctxNile) => {
    return await ctxNile.query('SELECT * FROM todos2');
  });
  /*
  then display with something like
  https://ui.shadcn.com/docs/components/data-table
  <DataTable data={todos.rows} columns={columns} />
  */
}
