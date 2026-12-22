-- Private PortfolioForge drafts and images.
create table public.portfolio_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled draft' check (char_length(title) between 1 and 200),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 1048576),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index portfolio_drafts_owner_updated_idx on public.portfolio_drafts (user_id, updated_at desc);
alter table public.portfolio_drafts enable row level security;
revoke all on public.portfolio_drafts from anon, authenticated;
grant select, insert, update, delete on public.portfolio_drafts to authenticated;
create policy drafts_select on public.portfolio_drafts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy drafts_insert on public.portfolio_drafts for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy drafts_update on public.portfolio_drafts for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy drafts_delete on public.portfolio_drafts for delete to authenticated
  using ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-draft-images', 'portfolio-draft-images', false, 5242880, array['image/jpeg','image/png','image/webp']);
create policy portfolio_images_select on storage.objects for select to authenticated
  using (bucket_id = 'portfolio-draft-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy portfolio_images_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio-draft-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy portfolio_images_update on storage.objects for update to authenticated
  using (bucket_id = 'portfolio-draft-images' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'portfolio-draft-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy portfolio_images_delete on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio-draft-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
