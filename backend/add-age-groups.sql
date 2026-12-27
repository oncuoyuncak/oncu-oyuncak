-- Existing installations: retain all products and their current categories.
alter table public.store_products
  add column age_groups text[] not null default '{}',
  add constraint store_products_age_groups_valid check (
    cardinality(age_groups) <= 6
    and array_position(age_groups, null) is null
    and age_groups <@ array['0-12 Ay','1-2 Yaş','3-5 Yaş','6-9 Yaş','10-12 Yaş','13+ Yaş']::text[]
  );
