create type public.member_role as enum ('owner', 'admin', 'driver');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null
    references public.organizations (id) on delete cascade,
  user_id uuid not null
    references auth.users (id) on delete cascade,
  role public.member_role not null default 'driver',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

alter table public.vehicles
  add column organization_id uuid
    references public.organizations (id) on delete restrict;

alter table public.transporters
  add column organization_id uuid
    references public.organizations (id) on delete restrict;

alter table public.payment_statements
  add column organization_id uuid
    references public.organizations (id) on delete restrict;

alter table public.trips
  add column organization_id uuid
    references public.organizations (id) on delete restrict;

alter table public.vehicles
  alter column organization_id set not null;

alter table public.transporters
  alter column organization_id set not null;

alter table public.payment_statements
  alter column organization_id set not null;

alter table public.trips
  alter column organization_id set not null;

alter table public.vehicles
  drop constraint vehicles_vehicle_number_key,
  add constraint vehicles_organization_vehicle_number_key
    unique (organization_id, vehicle_number);

alter table public.transporters
  drop constraint transporters_name_key,
  add constraint transporters_organization_name_key
    unique (organization_id, name);

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.organization_members enable row level security;