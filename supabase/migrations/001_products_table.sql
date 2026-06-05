-- 001_products_table.sql
create table if not exists products (
  id           uuid        primary key default gen_random_uuid(),
  slug         text        unique not null,
  name         text        not null,
  description  text        not null default '',
  price        integer     not null check (price > 0),
  stock_quantity integer   not null default 0 check (stock_quantity >= 0),
  image_url    text        not null default '',
  category     text        not null,
  is_active    boolean     not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create or replace function update_updated_at_column()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_updated_at
  before update on products
  for each row execute function update_updated_at_column();

alter table products enable row level security;

create policy "products_public_read" on products
  for select using (is_active = true);

create policy "products_service_all" on products
  for all using (auth.role() = 'service_role');
