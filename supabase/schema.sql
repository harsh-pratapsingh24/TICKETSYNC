-- TicketSync — Supabase Postgres schema
-- Run this in: Supabase Dashboard → SQL Editor → New query → Run
-- Safe on a fresh project. Auth users live in auth.users; app data is below.

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  name            text not null default '',
  email           text not null default '',
  phone           text,
  role            text not null default 'Student'
                  check (role in ('Student', 'Faculty', 'Admin', 'Resolver')),
  organization    text default '',
  org_type        text default '',
  org_scale       text default '',
  plan            text default '',
  workspace_id    text default '',
  points          integer not null default 0,
  feedback_count  integer not null default 0,
  status          text not null default 'Active'
                  check (status in ('Active', 'Inactive')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists idx_profiles_email on public.profiles (email);
create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_profiles_workspace on public.profiles (workspace_id);

-- ---------------------------------------------------------------------------
-- Tickets / complaints
-- ---------------------------------------------------------------------------
create table if not exists public.tickets (
  id                uuid primary key default gen_random_uuid(),
  ticket_id         text not null unique,
  user_id           uuid not null references public.profiles (id) on delete cascade,
  user_name         text default '',
  user_email        text default '',
  title             text not null,
  category          text not null default '',
  subcategory       text default '',
  specific_issue    text default '',
  room_no           text default '',
  description       text default '',
  status            text not null default 'Open'
                    check (status in ('Open', 'In Progress', 'Resolved', 'Closed')),
  priority          text not null default 'Medium'
                    check (priority in ('Low', 'Medium', 'High')),
  severity          numeric,
  eta_hours         integer default 48,
  deadline          timestamptz,
  resolution_notes  text default '',
  feedback_submitted boolean not null default false,
  assigned_to       uuid references public.profiles (id) on delete set null,
  assigned_to_name  text default '',
  assigned_to_email text default '',
  assigned_to_role  text default '',
  assigned_to_initials text default '',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_tickets_user on public.tickets (user_id);
create index if not exists idx_tickets_assigned_to on public.tickets (assigned_to);
create index if not exists idx_tickets_status on public.tickets (status);
create index if not exists idx_tickets_created on public.tickets (created_at desc);

-- Assignment columns for existing Supabase projects.
-- Run this block if your tickets table was created before assignment existed.
alter table public.tickets add column if not exists assigned_to uuid;
alter table public.tickets add column if not exists assigned_to_name text default '';
alter table public.tickets add column if not exists assigned_to_email text default '';
alter table public.tickets add column if not exists assigned_to_role text default '';
alter table public.tickets add column if not exists assigned_to_initials text default '';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'tickets_assigned_to_fkey'
  ) then
    alter table public.tickets
      add constraint tickets_assigned_to_fkey
      foreign key (assigned_to)
      references public.profiles (id)
      on delete set null;
  end if;
end $$;

create index if not exists idx_tickets_assigned_to on public.tickets (assigned_to);

-- ---------------------------------------------------------------------------
-- Notifications
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  title        text not null,
  body         text default '',
  ticket_id    uuid references public.tickets (id) on delete set null,
  is_read      boolean not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Feedback / ratings
-- ---------------------------------------------------------------------------
create table if not exists public.feedback (
  id           uuid primary key default gen_random_uuid(),
  ticket_id    uuid not null references public.tickets (id) on delete cascade,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  rating       integer not null check (rating between 1 and 5),
  comment      text default '',
  created_at   timestamptz not null default now(),
  unique (ticket_id, user_id)
);

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_tickets_updated on public.tickets;
create trigger trg_tickets_updated
  before update on public.tickets
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Auto-create profile when a new auth user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id, name, email, phone, role,
    organization, org_type, org_scale, plan, workspace_id
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(coalesce(new.email, ''), '@', 1), 'User'),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'phone', new.phone),
    coalesce(new.raw_user_meta_data->>'role', 'Student'),
    coalesce(new.raw_user_meta_data->>'organization', ''),
    coalesce(new.raw_user_meta_data->>'org_type', ''),
    coalesce(new.raw_user_meta_data->>'org_scale', ''),
    coalesce(new.raw_user_meta_data->>'plan', ''),
    coalesce(new.raw_user_meta_data->>'workspace_id', '')
  )
  on conflict (id) do update set
    name = excluded.name,
    email = coalesce(nullif(excluded.email, ''), public.profiles.email),
    phone = coalesce(excluded.phone, public.profiles.phone),
    role = coalesce(excluded.role, public.profiles.role),
    organization = coalesce(nullif(excluded.organization, ''), public.profiles.organization),
    org_type = coalesce(nullif(excluded.org_type, ''), public.profiles.org_type),
    org_scale = coalesce(nullif(excluded.org_scale, ''), public.profiles.org_scale),
    plan = coalesce(nullif(excluded.plan, ''), public.profiles.plan),
    workspace_id = coalesce(nullif(excluded.workspace_id, ''), public.profiles.workspace_id),
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.tickets enable row level security;
alter table public.notifications enable row level security;
alter table public.feedback enable row level security;

-- Helper: current user's role
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (
    id = auth.uid()
    or public.current_user_role() in ('Admin', 'Faculty', 'Resolver')
  );

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (id = auth.uid());

-- Tickets
drop policy if exists "tickets_select_own_or_staff" on public.tickets;
create policy "tickets_select_own_or_staff"
  on public.tickets for select
  using (
    user_id = auth.uid()
    or public.current_user_role() in ('Admin', 'Faculty')
    or (public.current_user_role() = 'Resolver' and assigned_to = auth.uid())
  );

drop policy if exists "tickets_insert_own" on public.tickets;
create policy "tickets_insert_own"
  on public.tickets for insert
  with check (user_id = auth.uid());

drop policy if exists "tickets_update_own_or_staff" on public.tickets;
create policy "tickets_update_own_or_staff"
  on public.tickets for update
  using (
    user_id = auth.uid()
    or public.current_user_role() in ('Admin', 'Faculty')
    or (public.current_user_role() = 'Resolver' and assigned_to = auth.uid())
  );

-- Notifications
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
  on public.notifications for select
  using (user_id = auth.uid());

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update
  using (user_id = auth.uid());

drop policy if exists "notifications_insert_authenticated" on public.notifications;
create policy "notifications_insert_authenticated"
  on public.notifications for insert
  with check (auth.uid() is not null);

-- Feedback
-- Required for admin/resolver ticket detail to show student star ratings.
drop policy if exists "feedback_select_own_or_staff" on public.feedback;
create policy "feedback_select_own_or_staff"
  on public.feedback for select
  using (
    user_id = auth.uid()
    or public.current_user_role() in ('Admin', 'Faculty', 'Resolver')
  );

drop policy if exists "feedback_insert_own" on public.feedback;
create policy "feedback_insert_own"
  on public.feedback for insert
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Realtime (optional but useful for live ticket lists)
-- Ignore errors if already added (re-running this file).
-- ---------------------------------------------------------------------------
do $$
begin
  begin
    alter publication supabase_realtime add table public.tickets;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.notifications;
  exception when duplicate_object then null;
  end;
end $$;
