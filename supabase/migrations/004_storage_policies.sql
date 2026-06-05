-- 004_storage_policies.sql
-- Run AFTER creating the product-images bucket in Supabase Storage dashboard

create policy "product_images_public_read"
on storage.objects for select
using (bucket_id = 'product-images');

create policy "product_images_admin_write"
on storage.objects for insert
with check (bucket_id = 'product-images' and auth.role() = 'service_role');

create policy "product_images_admin_delete"
on storage.objects for delete
using (bucket_id = 'product-images' and auth.role() = 'service_role');
