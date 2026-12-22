-- Public expiring portfolio links (/p/[slug]) and renewal state for PortfolioForge.
create table public.public_portfolio_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  draft_id uuid not null references public.portfolio_drafts(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,62}[a-z0-9])$'),
  is_published boolean not null default true,
  plan_status text not null default 'trial' check (plan_status in ('trial', 'active', 'expired', 'cancelled')),
  expires_at timestamptz not null default (now() + interval '6 months'),
  renewal_provider text check (renewal_provider in ('razorpay', 'upi') or renewal_provider is null),
  last_payment_ref text check (last_payment_ref is null or char_length(last_payment_ref) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index public_portfolio_links_owner_idx on public.public_portfolio_links (user_id, updated_at desc);
create index public_portfolio_links_draft_idx on public.public_portfolio_links (draft_id);
create index public_portfolio_links_active_slug_idx on public.public_portfolio_links (slug)
  where is_published = true;

alter table public.public_portfolio_links enable row level security;
revoke all on public.public_portfolio_links from anon, authenticated;

-- Authenticated owners manage their own public links.
grant select, insert, update, delete on public.public_portfolio_links to authenticated;
create policy public_links_owner_select on public.public_portfolio_links for select to authenticated
  using ((select auth.uid()) = user_id);
create policy public_links_owner_insert on public.public_portfolio_links for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy public_links_owner_update on public.public_portfolio_links for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy public_links_owner_delete on public.public_portfolio_links for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Public visitors can read only published, non-expired link metadata by slug.
-- (Server route /p/[slug] should fetch the draft payload via service role after verifying status.)
grant select (id, slug, is_published, plan_status, expires_at) on public.public_portfolio_links to anon;
create policy public_links_anon_read_active on public.public_portfolio_links for select to anon
  using (is_published = true and plan_status in ('trial', 'active') and expires_at > now());
