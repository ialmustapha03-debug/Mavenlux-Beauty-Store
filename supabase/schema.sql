-- Run this file in the Supabase SQL Editor for the Mavenlux project.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  price numeric(12, 2) not null check (price >= 0),
  old_price numeric(12, 2),
  tag text,
  rating numeric(2, 1) not null default 0,
  reviews integer not null default 0,
  colors text[] not null default '{}',
  sizes text[] not null default '{}',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  featured boolean not null default false,
  description text not null default '',
  images text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  firebase_uid text not null,
  customer_name text not null,
  email text not null,
  phone text not null,
  shipping_address text not null,
  shipping_city text not null,
  note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  total numeric(12, 2) not null default 0 check (total >= 0),
  created_at timestamptz not null default now()
);
create index if not exists orders_firebase_uid_created_at_idx on public.orders (firebase_uid, created_at desc);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  product_name text not null,
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0)
);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

create table if not exists public.notification_tokens (
  firebase_uid text not null,
  token text primary key,
  updated_at timestamptz not null default now()
);

-- Public-read storage bucket for product photos; writes go through the protected API only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 8388608, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = true, file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif'];

insert into public.products (id, name, category, price, old_price, tag, rating, reviews, colors, sizes, stock_quantity, featured, description, images, created_at)
values
  ('noor-abaya', 'The Noor Abaya', 'Abayas', 89000, 110000, 'Bestseller', 4.9, 28, array['Black','Sand','Olive'], array['S','M','L','XL'], 12, true, 'An easy, elegant layer with a fluid drape and considered details.', array['https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?auto=format&fit=crop&w=1100&q=82'], '2026-03-08'),
  ('amara-linen-abaya', 'Amara Linen Abaya', 'Abayas', 96000, null, 'New', 4.8, 12, array['Cream','Terracotta'], array['S','M','L','XL'], 8, true, 'Lightweight linen-blend fabric and a soft, relaxed silhouette.', array['https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1100&q=82'], '2026-05-22'),
  ('satin-evening-dress', 'Satin Evening Dress', 'Women’s Fashion', 74500, 89000, 'A little lovely', 4.7, 19, array['Rose','Midnight'], array['XS','S','M','L'], 10, true, 'A graceful satin finish and flattering, easy fit for special occasions.', array['https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1100&q=82'], '2026-04-04'),
  ('everyday-muse-set', 'Everyday Muse Set', 'Women’s Fashion', 62500, null, null, 4.8, 16, array['Oat','Blush'], array['S','M','L','XL'], 14, true, 'A beautifully simple two-piece set with a relaxed fit and soft hand-feel.', array['https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1100&q=82'], '2026-02-14'),
  ('soft-days-blouse', 'Soft Days Blouse', 'Women’s Fashion', 42000, null, 'New', 4.6, 8, array['Ivory','Sky'], array['XS','S','M','L'], 9, false, 'A soft, versatile blouse with delicate finishing and a relaxed shape.', array['https://images.unsplash.com/photo-1551232864-3f0890e580d9?auto=format&fit=crop&w=1100&q=82'], '2026-06-02'),
  ('everyday-tote', 'The Everyday Tote', 'Accessories', 38500, null, null, 4.9, 21, array['Tan','Chocolate'], array['One size'], 7, true, 'A versatile everyday tote with a timeless silhouette and thoughtful storage.', array['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1100&q=82'], '2026-03-18'),
  ('golden-hour-earrings', 'Golden Hour Earrings', 'Accessories', 18500, 22000, null, 4.8, 33, array['Gold'], array['One size'], 18, false, 'A warm, delicate accent and an easy finishing touch for everyday looks.', array['https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1100&q=82'], '2026-01-30'),
  ('luna-ceramic-set', 'Luna Ceramic Set', 'Kitchenware', 38000, null, 'Small batch', 4.9, 14, array['Ivory'], array['Set of 2'], 6, true, 'A pair of softly sculpted ceramic pieces made for everyday rituals.', array['https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1100&q=82'], '2026-05-12'),
  ('rose-gold-serving-tray', 'Rose Gold Serving Tray', 'Kitchenware', 28500, null, null, 4.6, 10, array['Rose gold'], array['One size'], 5, false, 'An elegant serving tray for tea time and the in-between moments at home.', array['https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=1100&q=82'], '2026-04-22'),
  ('sunday-brunch-plates', 'Sunday Brunch Plates', 'Kitchenware', 33500, null, 'New', 4.7, 6, array['Cream','Sage'], array['Set of 2'], 11, false, 'A lovely pair of everyday plates with a softly finished edge.', array['https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1100&q=82'], '2026-06-10')
on conflict (id) do nothing;

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.notification_tokens enable row level security;
-- The Express API uses the service-role key. No browser role is granted table access.
revoke all on public.products, public.orders, public.order_items, public.notification_tokens from anon, authenticated;

create or replace function public.create_store_order(
  p_firebase_uid text,
  p_customer_name text,
  p_email text,
  p_phone text,
  p_shipping_address text,
  p_shipping_city text,
  p_note text,
  p_items jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_item jsonb;
  v_product public.products%rowtype;
  v_quantity integer;
  v_total numeric(12, 2) := 0;
begin
  if p_firebase_uid is null or length(trim(p_firebase_uid)) = 0 then
    raise exception 'INVALID_CUSTOMER';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'INVALID_ITEMS';
  end if;

  insert into public.orders (firebase_uid, customer_name, email, phone, shipping_address, shipping_city, note)
  values (p_firebase_uid, p_customer_name, p_email, p_phone, p_shipping_address, p_shipping_city, coalesce(p_note, ''))
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item ->> 'quantity')::integer;
    select * into v_product from public.products where id = v_item ->> 'product_id' for update;
    if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;
    if v_quantity < 1 or v_quantity > 25 then raise exception 'INVALID_QUANTITY'; end if;
    if v_product.stock_quantity < v_quantity then raise exception 'OUT_OF_STOCK'; end if;

    update public.products set stock_quantity = stock_quantity - v_quantity, updated_at = now()
      where id = v_product.id;
    insert into public.order_items (order_id, product_id, product_name, unit_price, quantity)
      values (v_order_id, v_product.id, v_product.name, v_product.price, v_quantity);
    v_total := v_total + (v_product.price * v_quantity);
  end loop;

  update public.orders set total = v_total where id = v_order_id;
  return jsonb_build_object('id', v_order_id, 'status', 'pending', 'total', v_total);
end;
$$;

revoke all on function public.create_store_order(text, text, text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_store_order(text, text, text, text, text, text, text, jsonb) to service_role;
