-- Prevent duplicate order rows if verify endpoint is called twice (network retry, double-click)
alter table orders add constraint orders_razorpay_order_id_key unique (razorpay_order_id);
