-- =============================================================================
-- T — Laser Wood Design: initial schema
-- =============================================================================
-- Creates every table the app reads/writes. Run before RLS and seed.
-- All timestamps are stored in UTC (`timestamptz`).
-- =============================================================================

-- Helper: auto-update `updated_at` on any UPDATE.
create or replace function public.set_updated_at()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- materials
-- -----------------------------------------------------------------------------
create table if not exists public.materials (
  id                 bigserial primary key,
  name               text        not null,
  description        text,
  thickness_options  integer[]   default array[]::integer[],
  indoor_outdoor     text,
  maintenance_info   text,
  price_per_m2       numeric(10, 2) not null check (price_per_m2 >= 0),
  image_url          text,
  popular            boolean     default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists materials_name_idx on public.materials (name);

drop trigger if exists trg_materials_updated_at on public.materials;
create trigger trg_materials_updated_at
  before update on public.materials
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- pricing_config (1 : 1 with materials, but kept separate for audit)
-- -----------------------------------------------------------------------------
create table if not exists public.pricing_config (
  id                       bigserial primary key,
  material_id              bigint      not null references public.materials(id) on delete cascade,
  base_price_m2            numeric(10, 2) not null check (base_price_m2 >= 0),
  model_double_multiplier  numeric(6, 3) not null default 1.8 check (model_double_multiplier >= 1),
  model_3d_markup_percent  numeric(6, 2) not null default 50 check (model_3d_markup_percent >= 0),
  led_fixed_price          numeric(10, 2) not null default 2500 check (led_fixed_price >= 0),
  minimum_order            numeric(10, 2) not null default 500 check (minimum_order >= 0),
  updated_at               timestamptz not null default now(),
  unique (material_id)
);

drop trigger if exists trg_pricing_config_updated_at on public.pricing_config;
create trigger trg_pricing_config_updated_at
  before update on public.pricing_config
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- works (gallery)
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'model_type') then
    create type public.model_type as enum ('single', 'double', '3d_letters');
  end if;
end $$;

create table if not exists public.works (
  id           bigserial primary key,
  title        text        not null,
  description  text,
  material_id  bigint      references public.materials(id) on delete set null,
  dimensions   text,
  has_led      boolean     not null default false,
  tags         text[]      default array[]::text[],
  images       text[]      default array[]::text[],
  featured     boolean     not null default false,
  model_type   public.model_type,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists works_material_id_idx on public.works (material_id);
create index if not exists works_featured_idx    on public.works (featured) where featured = true;
create index if not exists works_created_at_idx  on public.works (created_at desc);

drop trigger if exists trg_works_updated_at on public.works;
create trigger trg_works_updated_at
  before update on public.works
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- reviews
-- -----------------------------------------------------------------------------
create table if not exists public.reviews (
  id             bigserial primary key,
  customer_name  text        not null,
  rating         smallint    not null check (rating between 1 and 5),
  comment        text        not null,
  photo_url      text,
  verified       boolean     not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists reviews_verified_idx  on public.reviews (verified);
create index if not exists reviews_created_at_idx on public.reviews (created_at desc);

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- faq
-- -----------------------------------------------------------------------------
create table if not exists public.faq (
  id              bigserial primary key,
  question        text        not null,
  answer          text        not null,
  category        text        not null default 'general',
  order_position  integer     not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists faq_category_idx       on public.faq (category);
create index if not exists faq_order_position_idx on public.faq (order_position);

drop trigger if exists trg_faq_updated_at on public.faq;
create trigger trg_faq_updated_at
  before update on public.faq
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- inquiries
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'inquiry_status') then
    create type public.inquiry_status as enum (
      'pending', 'accepted', 'in_progress', 'shipped', 'completed', 'rejected'
    );
  end if;
  if not exists (select 1 from pg_type where typname = 'led_type') then
    create type public.led_type as enum ('5V', '220V');
  end if;
end $$;

create table if not exists public.inquiries (
  id                    bigserial primary key,
  customer_name         text        not null,
  customer_email        text        not null,
  customer_phone        text,
  material_id           bigint      references public.materials(id) on delete set null,
  width_mm              integer,
  height_mm             integer,
  model_type            public.model_type,
  has_led               boolean     not null default false,
  led_type              public.led_type,
  calculated_price      numeric(10, 2),
  message               text,
  attachment_url        text,
  status                public.inquiry_status not null default 'pending',
  sent_review_request   timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  constraint inquiries_email_check check (customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  constraint inquiries_dimensions_check check (
    (width_mm is null and height_mm is null)
    or (width_mm  between 50 and 5000 and height_mm between 50 and 5000)
  )
);

create index if not exists inquiries_status_idx     on public.inquiries (status);
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
create index if not exists inquiries_material_id_idx on public.inquiries (material_id);

drop trigger if exists trg_inquiries_updated_at on public.inquiries;
create trigger trg_inquiries_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- homepage_settings (single-row table, id = 1)
-- -----------------------------------------------------------------------------
create table if not exists public.homepage_settings (
  id                          smallint primary key default 1 check (id = 1),
  hero_title                  text not null,
  hero_subtitle               text not null,
  hero_badges                 text[] not null default array[]::text[],
  cta_primary_text            text not null,
  cta_secondary_text          text not null,
  stat_delivery_time          text not null,
  stat_satisfaction_percent   smallint not null default 99 check (stat_satisfaction_percent between 0 and 100),
  updated_at                  timestamptz not null default now()
);

drop trigger if exists trg_homepage_settings_updated_at on public.homepage_settings;
create trigger trg_homepage_settings_updated_at
  before update on public.homepage_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- newsletter_subscribers
-- -----------------------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  id              uuid primary key default gen_random_uuid(),
  email           citext not null unique,
  subscribed_at   timestamptz not null default now(),
  active          boolean not null default true,
  constraint newsletter_subscribers_email_check
    check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

create extension if not exists citext;

create index if not exists newsletter_subscribers_active_idx
  on public.newsletter_subscribers (active);
