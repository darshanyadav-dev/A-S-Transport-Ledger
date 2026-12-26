alter table public.trips
  add column amount numeric(14, 2)
    generated always as (
      round(weight * rate, 2)
    ) stored,

  add column balance numeric(14, 2)
    generated always as (
      round(
        (weight * rate) - cash - diesel + toll_tax - unload_charge,
        2
      )
    ) stored;