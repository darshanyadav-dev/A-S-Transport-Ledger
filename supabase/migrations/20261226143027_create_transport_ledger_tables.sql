create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  vehicle_number text not null unique,
  created_at timestamptz not null default now()
);

create table public.transporters (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table public.payment_statements (
  id uuid primary key default gen_random_uuid(),
  payment_date date not null,
  payment_reference text,
  note text,
  created_at timestamptz not null default now()
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  trip_date date not null,
  lr_number text not null,
  vehicle_id uuid not null references public.vehicles (id) on delete restrict,
  transporter_id uuid not null references public.transporters (id) on delete restrict,
  route text not null,

  weight numeric(12, 3) not null check (weight > 0),
  rate numeric(12, 2) not null check (rate >= 0),
  cash numeric(12, 2) not null default 0 check (cash >= 0),
  diesel numeric(12, 2) not null default 0 check (diesel >= 0),
  toll_tax numeric(12, 2) not null default 0 check (toll_tax >= 0),
  unload_charge numeric(12, 2) not null default 0 check (unload_charge >= 0),

  payment_statement_id uuid
    references public.payment_statements (id) on delete restrict,

  created_at timestamptz not null default now()
);