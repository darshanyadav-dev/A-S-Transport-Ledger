create policy "Members can delete unassigned trips"
  on public.trips for delete
  to authenticated
  using (
    payment_statement_id is null
    and public.is_organization_member(organization_id)
  );
