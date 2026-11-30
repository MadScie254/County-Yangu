-- Migration 0025: public read policies that anonymous visitors can actually use.
-- Each policy below read "public condition OR private.is_staff()" for anon and authenticated alike. Anonymous visitors
-- may not execute private.is_staff(), so Postgres refused the whole read (the Services page got a 401), even for rows
-- that are public. Visitors now get the public condition alone; signed-in users keep the staff override.

drop policy "services: public reads active" on public.services;
create policy "services: public reads active" on public.services for select to anon using (status = 'active');
create policy "services: signed-in reads active, staff read all" on public.services for select to authenticated
  using (status = 'active' or private.is_staff());

drop policy "tenders: public reads non-draft" on public.tenders;
create policy "tenders: public reads non-draft" on public.tenders for select to anon using (status <> 'draft');
create policy "tenders: signed-in reads non-draft, staff read all" on public.tenders for select to authenticated
  using (status <> 'draft' or private.is_staff());

drop policy "projects: public reads published" on public.projects;
create policy "projects: public reads published" on public.projects for select to anon using (published);
create policy "projects: signed-in reads published, staff read all" on public.projects for select to authenticated
  using (published or private.is_staff());

drop policy "budget: public read" on public.budget_cycles;
create policy "budget: public read" on public.budget_cycles for select to anon using (status <> 'draft');
create policy "budget: signed-in read, staff read drafts" on public.budget_cycles for select to authenticated
  using (status <> 'draft' or private.is_staff());
