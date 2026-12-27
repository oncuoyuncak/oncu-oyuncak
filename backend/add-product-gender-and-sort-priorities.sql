-- Product classification and optional admin-controlled sort priorities.
alter table public.store_products
  add column gender text not null default 'unspecified' check (gender in ('unspecified','boy','girl','unisex')),
  add column popularity_priority integer not null default 0 check (popularity_priority between 0 and 9999),
  add column bestseller_priority integer not null default 0 check (bestseller_priority between 0 and 9999);
-- Preserve the existing explicit boys/girls catalogue categories.
update public.store_products set gender = case category when 'Erkek Oyuncakları' then 'boy' when 'Kız Oyuncakları' then 'girl' else gender end
where gender = 'unspecified' and category in ('Erkek Oyuncakları','Kız Oyuncakları');
