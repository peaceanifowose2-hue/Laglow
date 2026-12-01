-- Preserve a durable verification audit trail: server-side procedures are the only mutation path.
revoke insert,update,delete on public.orders,public.order_items,public.order_events,public.payment_submissions,public.payment_verifications,public.customers from authenticated,anon;
create index orders_created_idx on public.orders(created_at desc);
create index order_items_order_idx on public.order_items(order_id);
create index payment_order_idx on public.payment_submissions(order_id);
create index events_order_idx on public.order_events(order_id,created_at);
create index products_category_idx on public.products(category_id);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('site-assets','site-assets',true,2097152,array['image/webp','image/svg+xml','font/ttf','font/woff2']);
create policy site_assets_read on storage.objects for select to anon,authenticated using(bucket_id='site-assets');
create policy site_assets_admin on storage.objects for all to authenticated using(public.is_admin() and bucket_id='site-assets') with check(public.is_admin() and bucket_id='site-assets');
