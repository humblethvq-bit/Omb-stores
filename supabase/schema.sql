-- OMB Stores backend foundation (Supabase)
-- IMPORTANT: This is a starting schema. Run in Supabase SQL Editor only after
-- creating the project and reviewing the setup guide.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text,
  category text not null,
  price numeric(12,2),
  previous_price numeric(12,2),
  stock_quantity integer,
  description text,
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_price_nonnegative check (price is null or price >= 0),
  constraint products_stock_nonnegative check (stock_quantity is null or stock_quantity >= 0)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  status text not null default 'pending'
    check (status in ('pending','confirmed','processing','completed','cancelled')),
  total numeric(12,2) not null default 0 check (total >= 0),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0)
);

create table if not exists public.repair_bookings (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  device text not null,
  problem text not null,
  preferred_time text,
  status text not null default 'pending'
    check (status in ('pending','confirmed','in_progress','completed','cancelled')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.repair_bookings enable row level security;

-- Admin status comes from this table, not user-editable profile metadata.
create or replace function public.is_omb_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users au
    where au.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_omb_admin() from public;
grant execute on function public.is_omb_admin() to authenticated;

drop policy if exists "Admins can read their admin record" on public.admin_users;
create policy "Admins can read their admin record"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Public can view active catalogue" on public.products;
create policy "Public can view active catalogue"
on public.products for select to anon, authenticated
using (active = true);

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
on public.products for all to authenticated
using (public.is_omb_admin())
with check (public.is_omb_admin());

drop policy if exists "Admins view and manage orders" on public.orders;
create policy "Admins view and manage orders"
on public.orders for all to authenticated
using (public.is_omb_admin())
with check (public.is_omb_admin());

drop policy if exists "Admins view and manage order items" on public.order_items;
create policy "Admins view and manage order items"
on public.order_items for all to authenticated
using (public.is_omb_admin())
with check (public.is_omb_admin());

drop policy if exists "Admins view and manage repair bookings" on public.repair_bookings;
create policy "Admins view and manage repair bookings"
on public.repair_bookings for all to authenticated
using (public.is_omb_admin())
with check (public.is_omb_admin());

-- No anonymous insert policies are enabled yet. Order/repair submissions
-- will be added only with server-side validation and spam/rate-limit controls.
