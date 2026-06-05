-- 002_orders_status.sql
alter table orders
  add column if not exists order_status text not null default 'Pending';
