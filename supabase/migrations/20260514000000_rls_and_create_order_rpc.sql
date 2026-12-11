-- Hardening migration for Honshu Enterprises.
-- Run with `supabase db push` or paste into the SQL Editor. Idempotent.
--
-- What this does:
--   1. Enables Row Level Security on `orders`, `order_items`, `products`.
--   2. Strips the implicit public INSERT permissions and replaces them with
--      narrow, role-scoped policies.
--   3. Adds a SECURITY DEFINER function `create_order(...)` so cart checkout
--      becomes a single transactional RPC instead of two unsynchronised
--      INSERTs from the browser.

------------------------------------------------------------------------------
-- 1. Row Level Security
------------------------------------------------------------------------------

alter table if exists public.orders       enable row level security;
alter table if exists public.order_items  enable row level security;
alter table if exists public.products     enable row level security;

-- Drop any pre-existing permissive policies so we start from a known state.
drop policy if exists "orders_public_insert"        on public.orders;
drop policy if exists "orders_authenticated_all"    on public.orders;
drop policy if exists "order_items_public_insert"   on public.order_items;
drop policy if exists "order_items_authenticated_all" on public.order_items;
drop policy if exists "products_public_select"      on public.products;
drop policy if exists "products_authenticated_all"  on public.products;

-- orders: anon CANNOT touch directly; only the RPC (security definer) writes.
-- Authenticated users (admin dashboard) can read/manage everything.
create policy "orders_authenticated_all"
  on public.orders
  for all
  to authenticated
  using (true)
  with check (true);

-- order_items: same pattern. Direct anon writes are blocked.
create policy "order_items_authenticated_all"
  on public.order_items
  for all
  to authenticated
  using (true)
  with check (true);

-- products: public can read; only authenticated can mutate.
create policy "products_public_select"
  on public.products
  for select
  to anon, authenticated
  using (true);

create policy "products_authenticated_all"
  on public.products
  for all
  to authenticated
  using (true)
  with check (true);

------------------------------------------------------------------------------
-- 2. Atomic order creation
------------------------------------------------------------------------------

create or replace function public.create_order(
  p_customer_name text,
  p_phone         text,
  p_items         jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_item     jsonb;
begin
  -- Validate inputs (defence in depth — client already validates).
  if p_customer_name is null or length(trim(p_customer_name)) < 2
       or length(p_customer_name) > 100 then
    raise exception 'Invalid customer name';
  end if;

  if p_phone is null or length(regexp_replace(p_phone, '[^0-9]', '', 'g')) < 10
       or length(regexp_replace(p_phone, '[^0-9]', '', 'g')) > 15 then
    raise exception 'Invalid phone number';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array'
       or jsonb_array_length(p_items) = 0
       or jsonb_array_length(p_items) > 100 then
    raise exception 'Invalid items payload';
  end if;

  insert into public.orders (customer_name, phone)
  values (trim(p_customer_name), trim(p_phone))
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      quantity
    )
    values (
      v_order_id,
      (v_item ->> 'product_id')::int,
      left(coalesce(v_item ->> 'product_name', ''), 255),
      greatest(1, least(999, coalesce((v_item ->> 'quantity')::int, 1)))
    );
  end loop;

  return v_order_id;
end;
$$;

revoke all on function public.create_order(text, text, jsonb) from public;
grant execute on function public.create_order(text, text, jsonb) to anon, authenticated;

------------------------------------------------------------------------------
-- Notes for the operator:
-- * After running this, retest checkout end-to-end.
-- * The admin dashboard must be migrated to Supabase Auth so it uses the
--   `authenticated` role; otherwise admin reads of orders will fail.
-- * Consider adding a rate-limit (e.g. pg_cron + a hits table, or a Postgres
--   function called from an edge function) on create_order if abuse appears.
------------------------------------------------------------------------------
