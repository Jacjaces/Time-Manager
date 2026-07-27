-- D&L Marketing fleet schema for Supabase
-- Run in SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

do $$ begin
  create type public.driver_status as enum ('active', 'on_leave');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.trucks (
  id uuid primary key default gen_random_uuid(),
  reg_number text not null unique,
  description text not null,
  driver_name text not null,
  driver_status public.driver_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.schedules (
  id uuid primary key default gen_random_uuid(),
  truck_id uuid not null references public.trucks (id) on delete cascade,
  load_date date not null,
  origin text not null,
  destination text not null,
  estimated_hours numeric(6, 2) not null check (estimated_hours > 0),
  completed boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists schedules_load_date_idx on public.schedules (load_date);
create index if not exists schedules_truck_id_idx on public.schedules (truck_id);

create table if not exists public.maintenance (
  id uuid primary key default gen_random_uuid(),
  truck_id uuid not null unique references public.trucks (id) on delete cascade,
  start_kilometers integer not null check (start_kilometers >= 0),
  current_kilometers integer not null check (current_kilometers >= 0),
  service_interval_km integer not null check (service_interval_km > 0),
  last_service_km integer not null check (last_service_km >= 0),
  notes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trucks_set_updated_at on public.trucks;
create trigger trucks_set_updated_at
  before update on public.trucks
  for each row execute function public.set_updated_at();

drop trigger if exists schedules_set_updated_at on public.schedules;
create trigger schedules_set_updated_at
  before update on public.schedules
  for each row execute function public.set_updated_at();

drop trigger if exists maintenance_set_updated_at on public.maintenance;
create trigger maintenance_set_updated_at
  before update on public.maintenance
  for each row execute function public.set_updated_at();

alter table public.trucks enable row level security;
alter table public.schedules enable row level security;
alter table public.maintenance enable row level security;

-- Authenticated staff have full access (single-tenant fleet ops)
drop policy if exists "Authenticated can manage trucks" on public.trucks;
create policy "Authenticated can manage trucks"
  on public.trucks for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can manage schedules" on public.schedules;
create policy "Authenticated can manage schedules"
  on public.schedules for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can manage maintenance" on public.maintenance;
create policy "Authenticated can manage maintenance"
  on public.maintenance for all
  to authenticated
  using (true)
  with check (true);
