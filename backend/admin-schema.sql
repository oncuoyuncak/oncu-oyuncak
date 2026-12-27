-- Apply once to a NEW Supabase project for Öncü Oyuncak.
create table public.store_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.store_admins enable row level security;
revoke all on public.store_admins from public, anon, authenticated;
grant select on public.store_admins to authenticated;
create policy "admins can see their own membership" on public.store_admins for select to authenticated using (user_id = (select auth.uid()));

create table public.store_products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 180),
  sku text not null default '' check (char_length(sku) <= 80),
  brand text not null default '' check (char_length(brand) <= 100),
  category text not null check (char_length(category) between 1 and 120),
  subcategory text not null default '' check (char_length(subcategory) <= 120),
  age_groups text[] not null default '{}' check (cardinality(age_groups) <= 6 and array_position(age_groups, null) is null and age_groups <@ array['0-12 Ay','1-2 Yaş','3-5 Yaş','6-9 Yaş','10-12 Yaş','13+ Yaş']::text[]),
  gender text not null default 'unspecified' check (gender in ('unspecified','boy','girl','unisex')),
  popularity_priority integer not null default 0 check (popularity_priority between 0 and 9999),
  bestseller_priority integer not null default 0 check (bestseller_priority between 0 and 9999),
  description text not null default '' check (char_length(description) <= 5000),
  price numeric(12,2) not null check (price >= 0),
  sale_price numeric(12,2) check (sale_price >= 0 and sale_price <= price),
  stock integer not null default 0 check (stock >= 0),
  images text[] not null default '{}' check (cardinality(images) <= 8),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.store_products enable row level security;
revoke all on public.store_products from public, anon, authenticated;
grant select on public.store_products to anon, authenticated;
grant insert, update on public.store_products to authenticated;
create policy "read published products" on public.store_products for select to anon, authenticated using (status = 'published');
create policy "admin reads products" on public.store_products for select to authenticated using (exists (select 1 from public.store_admins a where a.user_id = (select auth.uid())));
create policy "admin adds products" on public.store_products for insert to authenticated with check (exists (select 1 from public.store_admins a where a.user_id = (select auth.uid())));
create policy "admin updates products" on public.store_products for update to authenticated using (exists (select 1 from public.store_admins a where a.user_id = (select auth.uid()))) with check (exists (select 1 from public.store_admins a where a.user_id = (select auth.uid())));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-product-images','store-product-images',true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']);
create policy "admin uploads product images" on storage.objects for insert to authenticated with check (
  bucket_id = 'store-product-images' and exists (select 1 from public.store_admins a where a.user_id = (select auth.uid())) and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy "admin lists product images" on storage.objects for select to authenticated using (
  bucket_id = 'store-product-images' and exists (select 1 from public.store_admins a where a.user_id = (select auth.uid()))
);
create policy "admin removes own product images" on storage.objects for delete to authenticated using (
  bucket_id = 'store-product-images' and exists (select 1 from public.store_admins a where a.user_id = (select auth.uid())) and (storage.foldername(name))[1] = (select auth.uid())::text
);
-- After creating the owner's account in Auth (no public signup), grant only that verified UUID:
-- insert into public.store_admins(user_id) values ('OWNER_AUTH_USER_UUID');

