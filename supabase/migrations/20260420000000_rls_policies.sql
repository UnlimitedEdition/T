-- Row Level Security policies for the T project.
--
-- Principle of least privilege:
--   * Anonymous users: read public catalog + insert inquiries/reviews only.
--   * Authenticated users (admins): full read/write on every table.
--
-- Run with `supabase db push` or apply via the SQL editor after reviewing
-- how your existing rows are populated.

-- Enable RLS on all user-facing tables.
alter table if exists public.materials       enable row level security;
alter table if exists public.works           enable row level security;
alter table if exists public.reviews         enable row level security;
alter table if exists public.faq             enable row level security;
alter table if exists public.pricing_config  enable row level security;
alter table if exists public.inquiries       enable row level security;
alter table if exists public.homepage_settings enable row level security;
alter table if exists public.newsletter_subscribers enable row level security;

-- ---------------------------------------------------------------------------
-- Public read-only catalog
-- ---------------------------------------------------------------------------
drop policy if exists "public read materials" on public.materials;
create policy "public read materials"
  on public.materials for select
  to anon, authenticated
  using (true);

drop policy if exists "public read works" on public.works;
create policy "public read works"
  on public.works for select
  to anon, authenticated
  using (true);

drop policy if exists "public read verified reviews" on public.reviews;
create policy "public read verified reviews"
  on public.reviews for select
  to anon
  using (verified = true);

drop policy if exists "public read faq" on public.faq;
create policy "public read faq"
  on public.faq for select
  to anon, authenticated
  using (true);

drop policy if exists "public read pricing" on public.pricing_config;
create policy "public read pricing"
  on public.pricing_config for select
  to anon, authenticated
  using (true);

drop policy if exists "public read homepage settings" on public.homepage_settings;
create policy "public read homepage settings"
  on public.homepage_settings for select
  to anon, authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- Public write (guarded by edge functions' validation)
-- ---------------------------------------------------------------------------
drop policy if exists "anyone can submit inquiry" on public.inquiries;
create policy "anyone can submit inquiry"
  on public.inquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "anyone can submit review" on public.reviews;
create policy "anyone can submit review"
  on public.reviews for insert
  to anon, authenticated
  with check (verified = false);

drop policy if exists "anyone can subscribe" on public.newsletter_subscribers;
create policy "anyone can subscribe"
  on public.newsletter_subscribers for insert
  to anon, authenticated
  with check (true);

-- ---------------------------------------------------------------------------
-- Admin (authenticated) read + full write on everything.
--
-- For simplicity every authenticated user is treated as admin. If you later
-- introduce a profiles table with a role column, tighten these to
--   using (auth.jwt() ->> 'role' = 'admin')
-- and replicate for with check.
-- ---------------------------------------------------------------------------
drop policy if exists "admin all reviews" on public.reviews;
create policy "admin all reviews"
  on public.reviews for select
  to authenticated
  using (true);

drop policy if exists "admin write materials" on public.materials;
create policy "admin write materials"
  on public.materials for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "admin write works" on public.works;
create policy "admin write works"
  on public.works for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "admin update reviews" on public.reviews;
create policy "admin update reviews"
  on public.reviews for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "admin delete reviews" on public.reviews;
create policy "admin delete reviews"
  on public.reviews for delete
  to authenticated
  using (true);

drop policy if exists "admin write faq" on public.faq;
create policy "admin write faq"
  on public.faq for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "admin write pricing" on public.pricing_config;
create policy "admin write pricing"
  on public.pricing_config for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "admin write inquiries" on public.inquiries;
create policy "admin write inquiries"
  on public.inquiries for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "admin read inquiries" on public.inquiries;
create policy "admin read inquiries"
  on public.inquiries for select
  to authenticated
  using (true);

drop policy if exists "admin write homepage" on public.homepage_settings;
create policy "admin write homepage"
  on public.homepage_settings for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- Storage buckets
-- ---------------------------------------------------------------------------
-- Create buckets if they don't exist. Public read, authenticated writes.
insert into storage.buckets (id, name, public)
  values ('materials', 'materials', true)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
  values ('gallery-images', 'gallery-images', true)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
  values ('reviews', 'reviews', true)
  on conflict (id) do nothing;

drop policy if exists "public read uploads" on storage.objects;
create policy "public read uploads"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('materials', 'gallery-images', 'reviews'));

drop policy if exists "authenticated upload" on storage.objects;
create policy "authenticated upload"
  on storage.objects for insert
  to authenticated
  with check (bucket_id in ('materials', 'gallery-images', 'reviews'));

drop policy if exists "authenticated delete uploads" on storage.objects;
create policy "authenticated delete uploads"
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('materials', 'gallery-images', 'reviews'));

-- Anonymous users need to upload review photos from the public form.
drop policy if exists "anon upload reviews" on storage.objects;
create policy "anon upload reviews"
  on storage.objects for insert
  to anon
  with check (bucket_id = 'reviews');
