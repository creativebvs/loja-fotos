-- ============================================================================
-- Creative Fotos — Schema Supabase Postgres (Idempotente)
-- Execute este script no SQL Editor do seu projeto Supabase.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Eventos
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  event_date date not null,
  location text not null default 'Breves, PA',
  cover_preview_key text,
  price_single numeric(10, 2) not null default 15.00,
  price_tier5 numeric(10, 2) not null default 12.00,
  price_tier10 numeric(10, 2) not null default 10.00,
  price_full_package numeric(10, 2) not null default 120.00,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Fotos do evento
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  filename text not null,
  original_key text not null,
  preview_key text not null,
  width int,
  height int,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_photos_event_sort
  on public.photos(event_id, sort_order, created_at);

-- 3. Pedidos
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  access_token text not null unique,
  event_id uuid not null references public.events(id) on delete restrict,
  customer_name text not null,
  customer_email text not null,
  customer_whatsapp text not null,
  is_full_package boolean not null default false,
  photo_count int not null default 0,
  unit_price numeric(10, 2) not null default 0.00,
  total_amount numeric(10, 2) not null default 0.00,
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired', 'cancelled')),
  payment_provider text not null default 'infinitepay',
  provider_charge_id text,
  pix_copy_paste text,
  checkout_url text,
  infinitepay_slug text,
  transaction_nsu text,
  capture_method text,
  receipt_url text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- Garante compatibilidade para quem já executou o schema anterior
alter table public.orders add column if not exists checkout_url text;
alter table public.orders add column if not exists infinitepay_slug text;
alter table public.orders add column if not exists transaction_nsu text;
alter table public.orders add column if not exists capture_method text;
alter table public.orders add column if not exists receipt_url text;
alter table public.orders alter column payment_provider set default 'infinitepay';

create index if not exists idx_orders_event_id on public.orders(event_id);
create index if not exists idx_orders_access_token on public.orders(access_token);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

-- 4. Itens do pedido
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  photo_id uuid not null references public.photos(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.events enable row level security;
alter table public.photos enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Leitura pública apenas para eventos publicados
drop policy if exists "events_public_read_published" on public.events;
create policy "events_public_read_published"
  on public.events
  for select
  to anon, authenticated
  using (is_published = true);

-- Leitura pública apenas para fotos de eventos publicados
drop policy if exists "photos_public_read_published" on public.photos;
create policy "photos_public_read_published"
  on public.photos
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.events e
      where e.id = photos.event_id
        and e.is_published = true
    )
  );

-- orders e order_items ficam sem policy pública (acesso apenas via service_role no servidor)
drop policy if exists "orders_no_public_access" on public.orders;
drop policy if exists "order_items_no_public_access" on public.order_items;

-- Permissões explícitas de tabela para service_role (necessário com chaves sb_secret_) e leitura pública
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on table public.events, public.photos, public.orders, public.order_items to service_role;
grant usage, select on all sequences in schema public to service_role;
grant select on table public.events, public.photos to anon, authenticated;
