-- Pay Mex · app de usuario final · esquema inicial
-- Fecha: 2026-12-08
-- Reglas: RLS en TODAS las tablas; catálogo de solo lectura para clientes;
-- datos de usuario visibles solo para su dueño (auth.uid()); escritura de catálogo
-- solo con service_role (Edge Functions / backoffice). Cada fila registra origen y
-- estado de veracidad (demo_status / source_status).

create extension if not exists pgcrypto;

-- Estados de veracidad visibles en la interfaz.
do $$ begin
  create type data_status as enum ('VERIFICADO', 'OBSERVADO', 'ESTIMADO', 'DEMO', 'PENDIENTE', 'NO_DISPONIBLE');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------- catálogo
create table if not exists public.products (
  id text primary key check (id ~ '^[a-z0-9-]{3,64}$'),
  name text not null check (length(name) between 2 and 120),
  category text not null,
  attributes jsonb not null default '{}'::jsonb,
  image_url text,
  image_rights text,
  source_type text not null default 'catalogo_demo',
  demo_status data_status not null default 'DEMO',
  created_at timestamptz not null default now()
);

create table if not exists public.trend_observations (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  platform text not null check (platform in ('tiktok', 'instagram', 'facebook', 'youtube', 'marketplace', 'otro')),
  post_url text check (post_url is null or post_url ~ '^https://'),
  creator_public_name text,
  published_at timestamptz,
  observed_at timestamptz not null default now(),
  metrics_json jsonb not null default '{}'::jsonb,
  evidence_url text check (evidence_url is null or evidence_url ~ '^https://'),
  source_status data_status not null default 'PENDIENTE',
  -- Una observación VERIFICADA u OBSERVADA exige URL de publicación y fecha.
  constraint trend_evidence_required check (
    source_status not in ('VERIFICADO', 'OBSERVADO') or (post_url is not null and published_at is not null)
  )
);

create table if not exists public.comment_insights (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  platform text not null,
  period_start date not null,
  period_end date not null check (period_end >= period_start),
  sample_size integer not null check (sample_size >= 0),
  intent_summary jsonb not null default '{}'::jsonb,
  sentiment_summary jsonb not null default '{}'::jsonb,
  geo_method text,
  geo_distribution jsonb,
  confidence text check (confidence in ('baja', 'media', 'alta')),
  limitations text,
  demo_status data_status not null default 'PENDIENTE',
  created_at timestamptz not null default now(),
  -- Sin método de geolocalización no se permite distribución geográfica.
  constraint geo_requires_method check (geo_distribution is null or geo_method is not null)
);
comment on table public.comment_insights is 'Solo agregados. No se guardan comentarios individuales ni datos personales de comentaristas.';

create table if not exists public.suppliers (
  id text primary key,
  name text not null,
  country text not null,
  verification_status data_status not null default 'PENDIENTE',
  evidence jsonb not null default '[]'::jsonb,
  demo_status data_status not null default 'DEMO',
  updated_at timestamptz not null default now()
);

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  supplier_id text not null references public.suppliers(id) on delete cascade,
  unit_price numeric(12, 4) not null check (unit_price > 0),
  currency char(3) not null,
  moq integer not null check (moq > 0),
  lead_time_days integer check (lead_time_days >= 0),
  quote_date date not null,
  expiry_date date check (expiry_date is null or expiry_date >= quote_date),
  conditions text,
  demo_status data_status not null default 'DEMO'
);

-- ---------------------------------------------------------------- datos de usuario
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or length(display_name) <= 40),
  preferred_state text check (preferred_state is null or preferred_state ~ '^[A-Z]{2,5}$'),
  preferred_city text check (preferred_city is null or length(preferred_city) <= 80),
  location_mode text not null default 'manual' check (location_mode in ('manual', 'autorizada')),
  location_consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.profiles.location_mode is 'Nunca se guardan coordenadas: solo estado/ciudad.';

create table if not exists public.saved_products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id text not null,
  action text not null check (action in ('COMPRAR', 'ESPERAR', 'NEGOCIAR', 'CAMBIAR_PROVEEDOR', 'CAMBIAR_CANTIDAD', 'NO_COMPRAR')),
  rationale text not null check (length(rationale) <= 2000),
  score numeric,
  confidence text check (confidence in ('baja', 'media', 'alta')),
  assumptions jsonb not null default '{}'::jsonb,
  demo_status data_status not null default 'DEMO',
  expires_at date not null,
  created_at timestamptz not null default now()
);

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id text not null,
  supplier_id text not null,
  quantity integer not null check (quantity between 1 and 100000),
  notes text check (notes is null or length(notes) <= 500),
  status text not null default 'solicitada' check (status in ('solicitada', 'recibida', 'aceptada', 'rechazada', 'vencida')),
  demo_status data_status not null default 'DEMO',
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id text not null,
  supplier_id text,
  quantity integer not null check (quantity > 0),
  status text not null default 'cotizacion' check (status in ('cotizacion', 'confirmacion', 'pago', 'preparacion', 'aduana', 'transporte', 'ultima_milla', 'entregado', 'cancelado')),
  demo_status data_status not null default 'DEMO',
  estimated_total numeric(14, 2),
  final_total numeric(14, 2),
  currency char(3) not null default 'MXN',
  created_at timestamptz not null default now()
);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  event_type text not null,
  status text not null check (status in ('done', 'warn', 'bad', 'pending')),
  description text not null,
  evidence_url text check (evidence_url is null or evidence_url ~ '^https://'),
  occurred_at timestamptz not null default now()
);

create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  tenant_id uuid,
  transaction_id uuid not null,
  agent_id text not null check (agent_id ~ '^(AG-[0-3][0-9]|SUB-[a-z0-9-]+)$'),
  status text not null check (status in ('waiting', 'running', 'verifying', 'blocked', 'completed', 'failed')),
  input_ref text,
  output_ref text,
  cost numeric(12, 6),
  latency_ms integer check (latency_ms >= 0),
  evidence_refs jsonb not null default '[]'::jsonb,
  is_simulation boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  user_id uuid default auth.uid() references auth.users(id) on delete cascade,
  action text not null check (length(action) <= 64),
  detail text check (detail is null or length(detail) <= 500),
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_user on public.saved_products(user_id);
create index if not exists idx_rec_user on public.recommendations(user_id, created_at desc);
create index if not exists idx_qr_user on public.quote_requests(user_id, created_at desc);
create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_events_order on public.order_events(order_id);
create index if not exists idx_runs_user on public.agent_runs(user_id, transaction_id);
create index if not exists idx_audit_user on public.audit_log(user_id, created_at desc);
create index if not exists idx_trend_product on public.trend_observations(product_id);

-- updated_at automático en perfiles
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists trg_profiles_touch on public.profiles;
create trigger trg_profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- RLS
alter table public.products enable row level security;
alter table public.trend_observations enable row level security;
alter table public.comment_insights enable row level security;
alter table public.suppliers enable row level security;
alter table public.quotes enable row level security;
alter table public.profiles enable row level security;
alter table public.saved_products enable row level security;
alter table public.recommendations enable row level security;
alter table public.quote_requests enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;
alter table public.agent_runs enable row level security;
alter table public.audit_log enable row level security;

-- Catálogo: lectura pública; sin políticas de escritura (solo service_role, que omite RLS).
create policy catalog_read_products on public.products for select to anon, authenticated using (true);
create policy catalog_read_trends on public.trend_observations for select to anon, authenticated using (true);
create policy catalog_read_insights on public.comment_insights for select to anon, authenticated using (true);
create policy catalog_read_suppliers on public.suppliers for select to anon, authenticated using (true);
create policy catalog_read_quotes on public.quotes for select to anon, authenticated using (true);

-- Perfil: cada persona solo ve y edita el suyo.
create policy profiles_select_own on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_insert_own on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy profiles_delete_own on public.profiles for delete to authenticated using (id = (select auth.uid()));

-- Tablas por usuario: CRUD solo sobre filas propias.
create policy saved_own on public.saved_products for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy recs_own on public.recommendations for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy qr_own on public.quote_requests for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Pedidos: la persona los lee y crea en estado inicial; los cambios de estado
-- los hace el backend (service_role) para que nadie se "auto-entregue" un pedido.
create policy orders_select_own on public.orders for select to authenticated using (user_id = (select auth.uid()));
create policy orders_insert_own on public.orders for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'cotizacion' and final_total is null);
create policy events_select_own on public.order_events for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- Ejecuciones de agentes: lectura propia; escritura solo backend.
create policy runs_select_own on public.agent_runs for select to authenticated using (user_id = (select auth.uid()));

-- Auditoría: la persona inserta y lee lo propio; no puede editar ni borrar.
create policy audit_insert_own on public.audit_log for insert to authenticated with check (user_id = (select auth.uid()));
create policy audit_select_own on public.audit_log for select to authenticated using (user_id = (select auth.uid()));

-- Privilegios mínimos
revoke all on all tables in schema public from anon;
grant select on public.products, public.trend_observations, public.comment_insights, public.suppliers, public.quotes to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.saved_products, public.recommendations, public.quote_requests to authenticated;
grant select, insert on public.orders, public.audit_log to authenticated;
grant select on public.order_events, public.agent_runs to authenticated;
