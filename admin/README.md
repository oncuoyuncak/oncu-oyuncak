# Öncü Oyuncak Yönetim Paneli — V1

- Admin panel: `/admin/` (Turkish, responsive).
- Supabase public catalogue: `store_products`; owner membership: `store_admins`.
- Product photos: public `store-product-images` bucket, with admin-only upload and 5 MB/type limits.
- Project database migration `create_oncu_store_admin_and_products` applied; owner account verified and authorized. Never put passwords or service-role/secret keys in GitHub.
- Access policy tests: public can see only published products; an unauthorised authenticated account cannot add products; owner can add and update. Tests ran in rollback transactions. Security advisor reported leaked-password protection disabled (review Auth settings). Public signup is still enabled at provider level; public signups cannot become admins. Disable new signups in Auth settings.
- `store-catalog.js` reads published products and adds non-destructive storefront sections to the home and matching categories. Panel products use the same full-page detail as Magly, including a touch gallery and a shared local-storage cart. Online checkout remains disabled; WhatsApp product enquiries are available in product features. Age groups are independent of main/subcategory and are saved in `age_groups`; existing installations use `backend/add-age-groups.sql` once (already applied on the Öncü project). Existing catalogue migration, checkout/payment, sales and order tools are future work.
- Age pages use a vertical grid and real gender/price filters. Cinsiyet is saved as `gender`; optional sort priorities (`popularity_priority`, `bestseller_priority`) are manually managed and are not automated sales metrics. Existing installations use `backend/add-product-gender-and-sort-priorities.sql` once (applied on Öncü). Legacy Magly appears in 3-5 Yaş and 6-9 Yaş, sharing the original detail, photos, price and cart; its stock is not tracked in the panel. Panel products can select several age groups using checkboxes, with one record and shared stock, price and images.
- Panel sessions are in-memory only. Refresh requires sign-in. Product photos are public; do not upload private documents.
- Real owner sign-in and actual file upload still need end-to-end testing by owner; never ask owner to share password.

For a new independent project, use `backend/admin-schema.sql` once, create and verify the owner account, add its UUID to `public.store_admins`, and update only the public project URL and publishable key in the client files. No secrets belong in a frontend.

