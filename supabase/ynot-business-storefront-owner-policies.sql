grant select,insert,update on public.ynot_business_storefronts to authenticated;
create policy ynot_store_owner_read on public.ynot_business_storefronts for select to authenticated using ((select auth.uid())=owner_id and (select public.ynot_member_preferences()->>'status')='approved');
create policy ynot_store_owner_insert on public.ynot_business_storefronts for insert to authenticated with check ((select auth.uid())=owner_id and (select public.ynot_member_preferences()->>'status')='approved');
create policy ynot_store_owner_update on public.ynot_business_storefronts for update to authenticated using ((select auth.uid())=owner_id and (select public.ynot_member_preferences()->>'status')='approved') with check ((select auth.uid())=owner_id and (select public.ynot_member_preferences()->>'status')='approved');
create schema ynot_storefront_private;
revoke all on schema ynot_storefront_private from public;
grant usage on schema ynot_storefront_private to anon,authenticated;
create function ynot_storefront_private.read_published(p_slug text) returns jsonb language sql stable security definer set search_path='' as $$
 select snapshot from public.ynot_business_storefronts where slug=p_slug and published and p_slug ~ '^[a-z0-9][a-z0-9-]{2,78}[a-z0-9]$' limit 1
$$;
revoke all on function ynot_storefront_private.read_published(text) from public;
grant execute on function ynot_storefront_private.read_published(text) to anon,authenticated;
create function public.ynot_read_storefront_preview(p_slug text) returns jsonb language sql stable security invoker set search_path='' as $$
 select ynot_storefront_private.read_published(p_slug)
$$;
revoke all on function public.ynot_read_storefront_preview(text) from public;
grant execute on function public.ynot_read_storefront_preview(text) to anon,authenticated;
