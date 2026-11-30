// Migration 0025: anonymous visitors can read the public rows of services, tenders, projects and budget cycles.
// The read policies used to be "public condition OR private.is_staff()" for anon too; anon may not execute
// private.is_staff(), so Postgres refused the whole read (the Services page got a 401).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb, as } from './harness.mjs';

let db;
before(async () => {
  db = await freshDb();
});

for (const table of ['services', 'tenders', 'projects', 'budget_cycles']) {
  test(`anonymous visitors can read ${table}`, async () => {
    const { rows } = await as(db, 'anon', null, () => db.query(`select count(*)::int as n from public.${table}`));
    assert.equal(typeof rows[0].n, 'number');
  });
}

test('no policy that applies to anonymous visitors calls a function they cannot execute', async () => {
  const { rows } = await db.query(`
    with p as (
      select c.relname as tbl, pol.polname,
             coalesce(pg_get_expr(pol.polqual, pol.polrelid), '') || ' ' || coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '') as expr
      from pg_policy pol join pg_class c on c.oid = pol.polrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and (0 = any(pol.polroles) or 'anon'::regrole::oid = any(pol.polroles))
    )
    select tbl, polname, fn from p, lateral (select (regexp_matches(expr, '(private\\.[a-z_]+)\\(', 'g'))[1] || '()' as fn) m
    where not has_function_privilege('anon', fn::regprocedure, 'execute')`);
  assert.deepEqual(rows, []);
});
