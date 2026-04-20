-- =============================================================================
-- Row Level Security policies
-- =============================================================================
-- Least privilege:
--   * anon:          read public catalog + insert inquiries/reviews/newsletter
--   * authenticated: read + write everything (treated as admin)
-- Tighten by adding a `profiles.role` column and switching policies to
--   using (auth.jwt() ->> 'role' = 'admin')
-- when you need fine-grained access.
-- =============================================================================

alter table public.materials              enable row level security;
alter table public.works                  enable row level security;
alter table public.reviews                enable row level security;
alter table public.faq                    enable row level security;
alter table public.pricing_config         enable row level security;
alter table public.inquiries              enable row level security;
alter table public.homepage_settings      enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- -----------------------------------------------------------------------------
-- Public read
-- -----------------------------------------------------------------------------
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

drop policy if exists "authenticated read all reviews" on public.reviews;
create policy "authenticated read all reviews"
  on public.reviews for select
  to authenticated
  using (true);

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

-- -----------------------------------------------------------------------------
-- Public write (behind edge-function validation)
-- -----------------------------------------------------------------------------
drop policy if exists "anyone can submit inquiry" on public.inquiries;
create policy "anyone can submit inquiry"
  on public.inquiries for insert
  to anon, authenticated
  with check (true);

-- Unverified reviews only — admin approves by flipping `verified`.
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

-- -----------------------------------------------------------------------------
-- Authenticated (admin) write
-- -----------------------------------------------------------------------------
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

drop policy if exists "admin read inquiries" on public.inquiries;
create policy "admin read inquiries"
  on public.inquiries for select
  to authenticated
  using (true);

drop policy if exists "admin update inquiries" on public.inquiries;
create policy "admin update inquiries"
  on public.inquiries for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "admin delete inquiries" on public.inquiries;
create policy "admin delete inquiries"
  on public.inquiries for delete
  to authenticated
  using (true);

drop policy if exists "admin write homepage" on public.homepage_settings;
create policy "admin write homepage"
  on public.homepage_settings for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "admin manage subscribers" on public.newsletter_subscribers;
create policy "admin manage subscribers"
  on public.newsletter_subscribers for all
  to authenticated
  using (true)
  with check (true);

-- =============================================================================
-- Storage buckets
-- =============================================================================
insert into storage.buckets (id, name, public)
  values ('materials',      'materials',      true)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
  values ('gallery-images', 'gallery-images', true)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
  values ('reviews',        'reviews',        true)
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

-- Public review-form users need to upload photos.
drop policy if exists "anon upload reviews" on storage.objects;
create policy "anon upload reviews"
  on storage.objects for insert
  to anon
  with check (bucket_id = 'reviews');
