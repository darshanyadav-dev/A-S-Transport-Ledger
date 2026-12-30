create function public.is_organization_member(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = target_organization_id
      and user_id = auth.uid()
  );
$$;

create function public.is_organization_manager(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = target_organization_id
      and user_id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create function public.create_organization(organization_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_organization_id uuid;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to create an organization.';
  end if;

  if length(trim(organization_name)) < 2 then
    raise exception 'Organization name must contain at least two characters.';
  end if;

  if exists (
    select 1
    from public.organization_members
    where user_id = auth.uid()
  ) then
    raise exception 'You already belong to an organization.';
  end if;

  insert into public.organizations (name)
  values (trim(organization_name))
  returning id into new_organization_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (new_organization_id, auth.uid(), 'owner');

  return new_organization_id;
end;
$$;

grant execute on function public.create_organization(text) to authenticated;

create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Members can view their organizations"
  on public.organizations for select
  to authenticated
  using (public.is_organization_member(id));

create policy "Members can view organization memberships"
  on public.organization_members for select
  to authenticated
  using (public.is_organization_member(organization_id));

create policy "Members can view vehicles"
  on public.vehicles for select
  to authenticated
  using (public.is_organization_member(organization_id));

create policy "Managers can manage vehicles"
  on public.vehicles for all
  to authenticated
  using (public.is_organization_manager(organization_id))
  with check (public.is_organization_manager(organization_id));

create policy "Members can view transporters"
  on public.transporters for select
  to authenticated
  using (public.is_organization_member(organization_id));

create policy "Managers can manage transporters"
  on public.transporters for all
  to authenticated
  using (public.is_organization_manager(organization_id))
  with check (public.is_organization_manager(organization_id));

create policy "Members can view trips"
  on public.trips for select
  to authenticated
  using (public.is_organization_member(organization_id));

create policy "Members can add trips"
  on public.trips for insert
  to authenticated
  with check (public.is_organization_member(organization_id));

create policy "Managers can update trips"
  on public.trips for update
  to authenticated
  using (public.is_organization_manager(organization_id))
  with check (public.is_organization_manager(organization_id));

create policy "Members can view payment statements"
  on public.payment_statements for select
  to authenticated
  using (public.is_organization_member(organization_id));

create policy "Managers can manage payment statements"
  on public.payment_statements for all
  to authenticated
  using (public.is_organization_manager(organization_id))
  with check (public.is_organization_manager(organization_id));
