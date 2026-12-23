-- Lightweight view counter for published /p/[slug] portfolio links
alter table public.public_portfolio_links
  add column if not exists view_count bigint not null default 0,
  add column if not exists last_viewed_at timestamptz;

create or replace function public.increment_public_link_view(target_link_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.public_portfolio_links
  set view_count = coalesce(view_count, 0) + 1,
      last_viewed_at = now()
  where id = target_link_id
    and is_published = true;
$$;

revoke all on function public.increment_public_link_view(uuid) from public;
grant execute on function public.increment_public_link_view(uuid) to service_role;
