create function public.trip_references_match_organization()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.vehicles
    where id = new.vehicle_id and organization_id = new.organization_id
  ) then
    raise exception 'Trip vehicle must belong to the same organization.';
  end if;

  if not exists (
    select 1 from public.transporters
    where id = new.transporter_id and organization_id = new.organization_id
  ) then
    raise exception 'Trip transporter must belong to the same organization.';
  end if;

  return new;
end;
$$;

create trigger trips_require_same_organization_references
  before insert or update of organization_id, vehicle_id, transporter_id on public.trips
  for each row execute procedure public.trip_references_match_organization();
