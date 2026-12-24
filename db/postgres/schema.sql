-- UZIO — Yönetilen PostgreSQL şeması (Supabase uyumlu)
-- Yerel geliştirmede src/lib/db.server.ts içindeki SQLite şeması kullanılır.
-- Bu dosya, üretime (Supabase / Neon / yönetilen Postgres) geçişte aynı
-- tabloları oluşturur. RLS politikaları db/postgres/rls.sql içindedir.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- Hesaplar
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (position('@' in email) > 1),
  password_hash text not null,
  role text not null check (role in ('customer', 'expert')),
  name text not null,
  phone text not null default '',
  city text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  token_hash text primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_sessions_user on public.sessions(user_id);

-- ---------------------------------------------------------------- Uzmanlar
create table if not exists public.experts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  slug text not null unique,
  title text not null,
  category text not null,
  location text not null default 'Türkiye',
  bio text not null default '',
  tc_no text not null,
  school text not null,
  experience_years integer not null default 1 check (experience_years between 0 and 80),
  verified boolean not null default false,
  tone text not null default 'navy' check (tone in ('navy','emerald','amber','rose','sky','violet')),
  created_at timestamptz not null default now()
);

create table if not exists public.expert_documents (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid not null references public.experts(id) on delete cascade,
  file_name text not null,
  original_name text not null,
  mime text not null,
  size integer not null check (size > 0),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists idx_expert_documents_expert on public.expert_documents(expert_id);

-- Belge içerikleri (erişim yalnızca sunucu / service_role).
create table if not exists public.document_blobs (
  document_id uuid primary key references public.expert_documents(id) on delete cascade,
  data bytea not null
);

-- Profil fotoğrafları (herkese açık okuma yalnızca doğrulanmış uzmanlar için).
create table if not exists public.expert_photos (
  expert_id uuid primary key references public.experts(id) on delete cascade,
  mime text not null check (mime in ('image/jpeg','image/png','image/webp')),
  size integer not null check (size > 0 and size <= 2097152),
  data bytea not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- Hizmetler
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  expert_slug text not null,
  title text not null,
  category text not null,
  summary text not null,
  description jsonb not null default '[]'::jsonb,
  duration_min integer not null check (duration_min between 15 and 480),
  format text not null default 'Online',
  price integer not null check (price between 50 and 50000),
  includes jsonb not null default '[]'::jsonb,
  packages jsonb not null default '[]'::jsonb,
  popular boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_services_expert on public.services(expert_slug);

create table if not exists public.availabilities (
  expert_slug text not null,
  weekday integer not null check (weekday between 0 and 6),
  times jsonb not null default '[]'::jsonb,
  primary key (expert_slug, weekday)
);

-- ---------------------------------------------------------------- Rezervasyon
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.users(id) on delete cascade,
  expert_slug text not null,
  service_slug text not null,
  date date not null,
  time text not null check (time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  duration_min integer not null check (duration_min > 0),
  price integer not null check (price >= 0),
  status text not null default 'pending_payment'
    check (status in ('pending_payment','confirmed','completed','cancelled')),
  referral_code text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  created_at timestamptz not null default now()
);
create index if not exists idx_appointments_expert on public.appointments(expert_slug, date);
create index if not exists idx_appointments_customer on public.appointments(customer_id);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.users(id) on delete cascade,
  expert_slug text not null,
  service_slug text not null,
  package_id text not null,
  package_name text not null,
  total_sessions integer not null check (total_sessions > 0),
  used_sessions integer not null default 0 check (used_sessions >= 0),
  amount integer not null check (amount >= 0),
  status text not null default 'pending_payment'
    check (status in ('pending_payment','paid','cancelled')),
  referral_code text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists idx_purchases_customer on public.purchases(customer_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  kind text not null check (kind in ('appointment','purchase')),
  ref_id uuid not null,
  amount integer not null check (amount >= 0),
  provider text not null,
  provider_ref text,
  status text not null default 'pending' check (status in ('pending','succeeded','failed')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists idx_payments_ref on public.payments(kind, ref_id);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null unique references public.appointments(id) on delete cascade,
  customer_id uuid not null references public.users(id) on delete cascade,
  expert_slug text not null,
  service_slug text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 10 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists idx_reviews_expert on public.reviews(expert_slug);

create table if not exists public.favorites (
  user_id uuid not null references public.users(id) on delete cascade,
  expert_slug text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, expert_slug)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  body text not null,
  kind text not null default 'system',
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);

-- ---------------------------------------------------------------- Pazarlama
create table if not exists public.marketing_events (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name in (
    'page_view','expert_signup','customer_signup','service_view',
    'booking_started','payment_succeeded','booking_completed','review_submitted'
  )),
  occurred_at timestamptz not null default now(),
  visitor_id text,
  path text,
  category text,
  expert_slug text,
  service_slug text,
  referral_code text,
  source text,
  medium text,
  campaign text,
  content text,
  verified boolean not null default false,
  amount integer,
  idempotency_key text unique
);
create index if not exists idx_marketing_events_occurred on public.marketing_events(occurred_at desc);

create table if not exists public.referral_rules (
  id text primary key,
  title text not null,
  description text not null default '',
  type text not null check (type in ('commission_discount','cash_reward','session_credit')),
  value numeric not null check (value > 0),
  condition text not null check (condition in ('signup','completed_booking')),
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  sort_order integer not null default 0
);
