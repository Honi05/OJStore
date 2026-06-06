-- 002_add_is_visible.sql
-- is_visible controls homepage display; is_active now means "in stock"

alter table public.products
  add column if not exists is_visible boolean not null default true;

-- Update public read policy to use is_visible instead of is_active
drop policy if exists "products_public_read" on public.products;

create policy "products_public_read" on public.products
  for select using (is_visible = true);
