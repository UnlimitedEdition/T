-- =============================================================================
-- Seed data for local development and fresh deployments.
-- Run after migrations:  supabase db reset  (or via SQL editor)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Homepage
-- -----------------------------------------------------------------------------
insert into public.homepage_settings (
  id, hero_title, hero_subtitle, hero_badges,
  cta_primary_text, cta_secondary_text,
  stat_delivery_time, stat_satisfaction_percent
) values (
  1,
  'Personalizovane table koje ostavljaju utisak',
  'Lasersko graviranje na drvetu, akrilu i metalu — sa LED osvetljenjem ako želite.',
  array['Brza izrada 24–48h', 'Besplatan dizajn predlog', 'Dostava širom Srbije'],
  'Pokreni konfigurator',
  'Pogledaj galeriju',
  '24–48h',
  99
)
on conflict (id) do update
set hero_title = excluded.hero_title,
    hero_subtitle = excluded.hero_subtitle,
    hero_badges = excluded.hero_badges,
    cta_primary_text = excluded.cta_primary_text,
    cta_secondary_text = excluded.cta_secondary_text,
    stat_delivery_time = excluded.stat_delivery_time,
    stat_satisfaction_percent = excluded.stat_satisfaction_percent;

-- -----------------------------------------------------------------------------
-- Materials (+ pricing_config via trigger-friendly inserts)
-- -----------------------------------------------------------------------------
insert into public.materials
  (name, description, thickness_options, indoor_outdoor, maintenance_info, price_per_m2, popular)
values
  ('Lesonit beli',
   'Ekonomičan materijal idealan za unutrašnje table i personalizovane poklone. Glatka bela površina.',
   array[3, 5, 8],
   'unutrašnja',
   'Obrisati suvom krpom. Izbegavati vlagu.',
   4500,
   false),
  ('Akril providni',
   'Premijum akril sa visokim sjajem. Najbolji izbor za LED osvetljene table.',
   array[3, 5, 8, 10],
   'unutrašnja, spoljašnja',
   'Koristiti sredstva za plastiku. Oprezno sa abrazivima.',
   9800,
   true),
  ('Metal (Aluminijum)',
   'Aluminijumska kompozitna ploča — otporna na vremenske uslove, dugotrajna.',
   array[3, 4, 5],
   'spoljašnja',
   'Čišćenje blagim deterdžentom i vodom.',
   8200,
   false),
  ('Hrast (masiv)',
   'Prirodni hrastov masiv — topla, elegantna tekstura za premijum enterijere.',
   array[10, 15, 20],
   'unutrašnja',
   'Povremeno nauljiti prirodnim uljem za drvo.',
   12500,
   true)
on conflict do nothing;

insert into public.pricing_config
  (material_id, base_price_m2, model_double_multiplier, model_3d_markup_percent, led_fixed_price, minimum_order)
select id, price_per_m2, 1.8, 50, 2500, 500
from public.materials
on conflict (material_id) do nothing;

-- -----------------------------------------------------------------------------
-- Gallery works (without images — add URLs via admin panel after upload)
-- -----------------------------------------------------------------------------
insert into public.works
  (title, description, material_id, dimensions, has_led, model_type, tags, featured)
values
  ('Tabla za apartman - Akril + LED',
   'Elegantna tabla sa ugraviranim logom, osvetljena toplim belim LED-om.',
   (select id from public.materials where name = 'Akril providni' limit 1),
   '400x200mm', true, 'single',
   array['tabla', 'led', 'akril'], true),
  ('Drvena tabla za restoran',
   'Rustični hrastov panel sa 3D slovima, postavljen ispred ulaza.',
   (select id from public.materials where name = 'Hrast (masiv)' limit 1),
   '600x300mm', false, '3d_letters',
   array['tabla', '3d', 'hrast', 'ugostiteljstvo'], true),
  ('Kancelarijska tabla',
   'Minimalistička tabla od aluminijuma, dvostrana za otvorena vrata.',
   (select id from public.materials where name = 'Metal (Aluminijum)' limit 1),
   '300x150mm', false, 'double',
   array['tabla', 'metal', 'kancelarija'], false),
  ('Personalizovani privezak',
   'Mali poklon privezak od lesonita sa ugraviranim imenom.',
   (select id from public.materials where name = 'Lesonit beli' limit 1),
   '80x50mm', false, 'single',
   array['privezak', 'poklon', 'lesonit'], false)
on conflict do nothing;

-- -----------------------------------------------------------------------------
-- FAQ
-- -----------------------------------------------------------------------------
insert into public.faq (question, answer, category, order_position) values
  ('Koliko dugo traje izrada?',
   'Standardna izrada je 24–48 sati od potvrde porudžbine. Kompleksniji radovi (3D slova, veće dimenzije) mogu biti gotovi za 3–5 dana.',
   'opšte', 1),
  ('Da li šaljete širom Srbije?',
   'Da. Koristimo kurirske službe (Post Express, D Express). Dostava je 1–2 radna dana nakon izrade.',
   'opšte', 2),
  ('Koje materijale preporučujete za spoljašnje table?',
   'Za spoljašnju upotrebu preporučujemo akril ili aluminijum jer su otporni na vremenske uslove. Lesonit i drvo su pogodni samo za unutrašnju upotrebu.',
   'materijali', 3),
  ('Da li radite LED osvetljenje?',
   'Da. Nudimo 5V (USB napajanje, idealno za unutrašnje table) i 220V (direktno iz struje, za spoljašnju instalaciju).',
   'tehnički', 4),
  ('Kako funkcioniše kalkulator cena?',
   'Unesite dimenzije, izaberite materijal, tip modela i LED opciju — kalkulator računa cenu u realnom vremenu. Minimalna porudžbina je 500 RSD.',
   'cene', 5),
  ('Mogu li poslati svoj dizajn?',
   'Apsolutno. U formularu za upit možete priložiti PDF, SVG ili vektorski fajl. Naš tim će proveriti i vratiti vam predlog za lasersko rezanje.',
   'personalizacija', 6),
  ('Kako se plaća?',
   'Prihvatamo uplatu preko tekućeg računa (instrukcije dobijate emailom nakon potvrde), pouzećem pri isporuci, ili plaćanjem karticom preko linka.',
   'cene', 7),
  ('Da li daje te garanciju?',
   'Dajemo garanciju na kvalitet izrade i materijala. LED osvetljenje ima 2 godine garancije. Ako se nešto desi tokom normalne upotrebe — zamenjujemo.',
   'opšte', 8)
on conflict do nothing;

-- -----------------------------------------------------------------------------
-- Sample verified review (feel free to remove in production)
-- -----------------------------------------------------------------------------
insert into public.reviews (customer_name, rating, comment, verified) values
  ('Marko M.', 5,
   'Naručio sam LED tablu za butik i rezultat je prevaziša­o očekivanja. Dostava za 2 dana, savršena izrada.',
   true),
  ('Jelena P.', 5,
   'Hrastova tabla za rest­oran je odlična. 3D slova izgledaju skupo — gosti stalno pitaju gde smo je radili.',
   true),
  ('Stefan K.', 4,
   'Brza i profesionalna usluga. Dimenzije tačno kako sam tražio.',
   true)
on conflict do nothing;
