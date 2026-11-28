-- IEEE IU Community Applications Schema, Admin Authorization & RLS
create extension if not exists pgcrypto;

create table if not exists public.community_admins (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.community_admins enable row level security;

insert into public.community_admins (email)
values
  ('domaduios@gmail.com'),
  ('bassemziad233@gmail.com')
on conflict (email) do nothing;

create or replace function public.is_community_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
    and exists (
      select 1
      from public.community_admins a
      where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

revoke all on function public.is_community_admin() from public;
grant execute on function public.is_community_admin() to authenticated;

create table if not exists public.community_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 2 and 100),
  phone text not null check (phone ~ '^\+?[0-9]{7,15}$'),
  student_id text not null unique check (student_id ~ '^[A-Z0-9][A-Z0-9_-]{0,31}$'),
  faculty text not null check (char_length(btrim(faculty)) between 2 and 120),
  motivation text not null check (char_length(btrim(motivation)) between 5 and 1200),
  contribution text not null check (char_length(btrim(contribution)) between 5 and 1200),
  event text not null check (event in ('yes', 'no')),
  event_details text not null default '' check (char_length(event_details) <= 300),
  created_at timestamptz not null default now()
);

create index if not exists idx_community_applications_created_id
  on public.community_applications (created_at desc, id desc);

alter table public.community_applications enable row level security;

drop policy if exists "Public can submit community applications" on public.community_applications;
create policy "Public can submit community applications"
  on public.community_applications
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins can view community applications" on public.community_applications;
create policy "Admins can view community applications"
  on public.community_applications
  for select
  to authenticated
  using (public.is_community_admin());

drop policy if exists "Admins can delete community applications" on public.community_applications;
create policy "Admins can delete community applications"
  on public.community_applications
  for delete
  to authenticated
  using (public.is_community_admin());
