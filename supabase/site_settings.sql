-- Run once in the Supabase SQL editor. Holds the theme shared by both of us.
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  theme text not null default 'classic'
);

insert into public.site_settings (id) values (1) on conflict do nothing;

-- The site talks to Supabase with the anon key, so anon needs access to this row.
grant select, insert, update on public.site_settings to anon;
alter table public.site_settings enable row level security;

drop policy if exists "anon reads settings" on public.site_settings;
drop policy if exists "anon adds settings" on public.site_settings;
drop policy if exists "anon changes settings" on public.site_settings;
create policy "anon reads settings" on public.site_settings for select to anon using (true);
create policy "anon adds settings" on public.site_settings for insert to anon with check (true);
create policy "anon changes settings" on public.site_settings for update to anon using (true) with check (true);
