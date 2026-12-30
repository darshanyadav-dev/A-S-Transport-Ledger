create function public.create_payment_statement(
  statement_payment_date date,
  statement_payment_reference text,
  statement_note text,
  trip_ids uuid[]
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_organization_id uuid;
  new_statement_id uuid;
  selected_trip_count integer;
begin
  select organization_id
  into actor_organization_id
  from public.organization_members
  where user_id = auth.uid()
    and role in ('owner', 'admin')
  limit 1;

  if actor_organization_id is null then
    raise exception 'Only an organization owner or admin can create a payment statement.';
  end if;

  if statement_payment_date is null then
    raise exception 'A payment date is required.';
  end if;

  if coalesce(cardinality(trip_ids), 0) = 0 then
    raise exception 'Select at least one trip.';
  end if;

  select count(*)
  into selected_trip_count
  from public.trips
  where id = any(trip_ids)
    and organization_id = actor_organization_id
    and payment_statement_id is null;

  if selected_trip_count <> cardinality(trip_ids) then
    raise exception 'One or more trips are unavailable or already included in a statement.';
  end if;

  insert into public.payment_statements (
    organization_id,
    payment_date,
    payment_reference,
    note
  )
  values (
    actor_organization_id,
    statement_payment_date,
    nullif(trim(statement_payment_reference), ''),
    nullif(trim(statement_note), '')
  )
  returning id into new_statement_id;

  update public.trips
  set payment_statement_id = new_statement_id
  where id = any(trip_ids)
    and organization_id = actor_organization_id
    and payment_statement_id is null;

  get diagnostics selected_trip_count = row_count;
  if selected_trip_count <> cardinality(trip_ids) then
    raise exception 'Trips changed while the statement was being created. Please try again.';
  end if;

  return new_statement_id;
end;
$$;

revoke all on function public.create_payment_statement(date, text, text, uuid[]) from public;
grant execute on function public.create_payment_statement(date, text, text, uuid[]) to authenticated;
