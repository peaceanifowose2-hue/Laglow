-- Run ONLY in a dedicated Laglow project. Never run against another business database.
create extension if not exists pgcrypto;
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
create function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;
create table public.categories(id uuid primary key default gen_random_uuid(),name text not null,slug text unique not null,description text default '',image text default '',published boolean default false,created_at timestamptz default now());
create table public.products(id uuid primary key default gen_random_uuid(),name text not null,slug text unique not null,description text default '',image text default '',price numeric(12,2) check(price>0),sale_price numeric(12,2) check(sale_price>0),category_id uuid references categories(id) on delete set null,ingredients text default '',intended_use text default '',directions text default '',skin_types text[] default '{}',warnings text default '',stock integer not null default 0 check(stock>=0),featured boolean default false,bestseller boolean default false,published boolean not null default false,details_verified boolean not null default false,created_at timestamptz default now(),check(sale_price is null or sale_price<price),check(not published or (price is not null and details_verified and length(description)>0 and length(ingredients)>0 and length(directions)>0 and length(image)>0)));
create table public.product_images(id uuid primary key default gen_random_uuid(),product_id uuid references products(id) on delete cascade,url text not null,alt text default '',position integer default 0,created_at timestamptz default now());
create table public.image_reviews(id uuid primary key default gen_random_uuid(),url text not null,label text not null,notes text default '',approved boolean default false,created_at timestamptz default now());
create table public.business_settings(id text primary key default 'main' check(id='main'),name text not null default 'Laglow Skincare',description text default 'Skincare business helping customers explore products for their skincare concerns.',phone text default '0909 726 2822',whatsapp text default '2349097262822',address text default 'VIP Pavilion, Diamond Estate, Road 3, LASU Road, Idimu, Lagos 100276, Nigeria.',hours text default 'Opens at 8:00 AM. Please contact us for today’s closing time.',opay_name text default 'Anifowose Peace Akindele',opay_number text default '8109615982',payment_confirmed boolean default true,payment_instructions text default 'Transfer the exact order total to the OPay account shown. Include your order reference in the transfer narration. Upload your receipt for manual verification. Never share your PIN or OTP.',delivery_info text default 'Delivery availability and charges depend on your location. Contact us for assistance.',return_policy text default 'Please contact us to confirm return eligibility before purchasing. Your statutory consumer rights are unaffected.',social_links text default '',announcement text default 'A little care. A little glow. A little more you.',hero_title text default 'Healthy Skin. Beautiful Confidence.',hero_description text default 'Discover skincare products and guidance designed to help you make informed choices for your skin.',hero_image text default '/images/IMG_7303.webp',ai_enabled boolean default true,ai_greeting text default 'Hello! Welcome to Laglow Skincare. What would you like help with today?',handoff_message text default 'Hello Laglow Skincare, I would like help from a human beauty consultant.',recommendation_enabled boolean default true,review_rating numeric default 5.0,review_count integer default 1);
insert into business_settings(id) values('main');
create table public.delivery_zones(id uuid primary key default gen_random_uuid(),name text not null,state text not null,fee numeric(12,2) not null check(fee>=0),active boolean default false,created_at timestamptz default now());
create table public.customers(id uuid primary key default gen_random_uuid(),name text not null,phone text not null,email text,whatsapp text,created_at timestamptz default now());
create table public.orders(id uuid primary key default gen_random_uuid(),reference text unique not null default ('LG-'||upper(encode(gen_random_bytes(8),'hex'))),customer_id uuid not null references customers(id),phone text not null,address jsonb not null,subtotal numeric(12,2) not null check(subtotal>=0),delivery_fee numeric(12,2) not null check(delivery_fee>=0),total numeric(12,2) not null,token_hash text not null,idempotency_key uuid unique not null,payment_status text not null default 'Unpaid' check(payment_status in ('Unpaid','Submitted','Under Review','Paid','Rejected','Information Requested')),status text not null default 'Awaiting Payment' check(status in ('Awaiting Payment','Payment Submitted','Payment Under Review','Payment Verified','Processing','Ready for Dispatch','Shipped','Delivered','Cancelled')),internal_notes text default '',delivery_notes text default '',created_at timestamptz default now(),check(total=subtotal+delivery_fee));
create table public.order_items(id uuid primary key default gen_random_uuid(),order_id uuid not null references orders(id) on delete cascade,product_id uuid references products(id) on delete set null,name text not null,image text,quantity integer not null check(quantity>0),unit_price numeric(12,2) not null check(unit_price>0));
create table public.order_events(id uuid primary key default gen_random_uuid(),order_id uuid references orders(id) on delete cascade,status text not null,note text default '',created_at timestamptz default now());
create table public.payment_submissions(id uuid primary key default gen_random_uuid(),order_id uuid not null references orders(id),receipt_path text not null,transaction_reference text not null,status text default 'Submitted' check(status in ('Submitted','Verified','Rejected','Information Requested')),created_at timestamptz default now());
create table public.payment_verifications(id uuid primary key default gen_random_uuid(),submission_id uuid not null references payment_submissions(id),admin_id uuid not null references auth.users(id),status text not null check(status in ('Verified','Rejected','Information Requested')),notes text default '',created_at timestamptz default now());
create table public.faqs(id uuid primary key default gen_random_uuid(),question text not null,answer text not null,published boolean default false,created_at timestamptz default now());
create table public.ai_knowledge(id uuid primary key default gen_random_uuid(),title text not null,body text not null,published boolean default false,created_at timestamptz default now());
create table public.articles(id uuid primary key default gen_random_uuid(),title text not null,slug text unique not null,excerpt text default '',body text not null,image text default '',published boolean default false,created_at timestamptz default now());
create table public.reviews(id uuid primary key default gen_random_uuid(),name text not null,rating integer not null check(rating between 1 and 5),body text not null,source text default '',approved boolean default false,created_at timestamptz default now());
create table public.collections(id uuid primary key default gen_random_uuid(),name text not null,slug text unique not null,description text default '',image text default '',product_ids uuid[] default '{}',published boolean default false,created_at timestamptz default now());
create table public.banners(id uuid primary key default gen_random_uuid(),title text not null,body text default '',image text default '',href text default '/shop',published boolean default false,created_at timestamptz default now());
create table public.ai_sessions(id uuid primary key default gen_random_uuid(),message_count integer default 0,created_at timestamptz default now());
create table public.contact_messages(id uuid primary key default gen_random_uuid(),name text not null,email text not null,message text not null,created_at timestamptz default now());
create table public.newsletter_subscribers(id uuid primary key default gen_random_uuid(),email text unique not null,consent_at timestamptz default now(),created_at timestamptz default now());
create table public.rate_limits(key text primary key,window_start timestamptz not null default now(),hits integer not null default 1);
-- Default-deny RLS, including private order, receipt, and customer metadata.
do $$ declare t text; begin foreach t in array array['admins','categories','products','product_images','image_reviews','business_settings','delivery_zones','customers','orders','order_items','order_events','payment_submissions','payment_verifications','faqs','ai_knowledge','articles','reviews','collections','banners','ai_sessions','contact_messages','newsletter_subscribers','rate_limits'] loop execute format('alter table public.%I enable row level security',t); if t not in ('admins','rate_limits') then execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check(public.is_admin())',t); end if; end loop;end $$;
create policy admin_self on admins for select to authenticated using(user_id=auth.uid());
create policy public_products on products for select to anon,authenticated using(published and details_verified);
create policy public_categories on categories for select to anon,authenticated using(published);
create policy public_images on product_images for select to anon,authenticated using(exists(select 1 from products p where p.id=product_id and p.published));
create policy public_settings on business_settings for select to anon,authenticated using(true);
create policy public_delivery on delivery_zones for select to anon,authenticated using(active);
create policy public_faq on faqs for select to anon,authenticated using(published);
create policy public_articles on articles for select to anon,authenticated using(published);
create policy public_reviews on reviews for select to anon,authenticated using(approved);
create policy public_collections on collections for select to anon,authenticated using(published);
create policy public_banners on banners for select to anon,authenticated using(published);
create function public.consume_rate(p_key text,p_max integer,p_seconds integer) returns boolean language plpgsql security definer set search_path=public as $$ declare n integer; begin insert into rate_limits(key) values(p_key) on conflict(key) do update set hits=case when rate_limits.window_start<now()-make_interval(secs=>p_seconds) then 1 else rate_limits.hits+1 end, window_start=case when rate_limits.window_start<now()-make_interval(secs=>p_seconds) then now() else rate_limits.window_start end returning hits into n; return n<=p_max; end $$;
create function public.create_order(p_customer jsonb,p_address jsonb,p_items jsonb,p_zone uuid,p_token_hash text,p_idempotency uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare p products%rowtype; o orders%rowtype; c uuid; row record; qty integer; cost numeric; sub numeric:=0; fee numeric; begin
perform pg_advisory_xact_lock(hashtextextended(p_idempotency::text,0));
select * into o from orders where idempotency_key=p_idempotency;
if found then if o.token_hash<>p_token_hash then raise exception 'Order request already used';end if; return jsonb_build_object('id',o.id,'reference',o.reference,'total',o.total);end if;
if not exists(select 1 from business_settings where payment_confirmed and length(opay_name)>0 and opay_number ~ '^[0-9]{10}$') then raise exception 'Payment details are not confirmed';end if;
select delivery_zones.fee into fee from delivery_zones where id=p_zone and active and lower(state)=lower(p_address->>'state');
if fee is null then raise exception 'Delivery is not configured for this state';end if;
if jsonb_array_length(p_items)<1 or jsonb_array_length(p_items)>30 then raise exception 'Invalid cart';end if;
-- Deterministic row-lock order prevents overselling and lock-order deadlocks.
for row in select (x->>'id')::uuid as id,sum((x->>'quantity')::integer)::integer as quantity from jsonb_array_elements(p_items) x group by 1 order by 1 loop
select * into p from products where id=row.id for update;qty:=row.quantity;
if not found or not p.published or not p.details_verified or p.price is null or qty<1 or qty>99 or p.stock<qty then raise exception 'A product is unavailable or has insufficient stock';end if;
sub:=sub+coalesce(p.sale_price,p.price)*qty;
end loop;
insert into customers(name,phone,email,whatsapp) values(p_customer->>'name',p_customer->>'phone',p_customer->>'email',p_customer->>'whatsapp') returning id into c;
insert into orders(customer_id,phone,address,subtotal,delivery_fee,total,token_hash,idempotency_key) values(c,p_customer->>'phone',p_address,sub,fee,sub+fee,p_token_hash,p_idempotency) returning * into o;
for row in select (x->>'id')::uuid as id,sum((x->>'quantity')::integer)::integer as quantity from jsonb_array_elements(p_items) x group by 1 loop
select * into p from products where id=row.id;
insert into order_items(order_id,product_id,name,image,quantity,unit_price) values(o.id,p.id,p.name,p.image,row.quantity,coalesce(p.sale_price,p.price));
update products set stock=stock-row.quantity where id=p.id;
end loop;
insert into order_events(order_id,status) values(o.id,o.status);
return jsonb_build_object('id',o.id,'reference',o.reference,'total',o.total);
end $$;
create function public.submit_payment(p_order uuid,p_path text,p_reference text) returns void language plpgsql security definer set search_path=public as $$ declare o orders%rowtype; begin
select * into o from orders where id=p_order for update;
if not found or o.payment_status='Paid' or o.status='Cancelled' then raise exception 'Order cannot accept a receipt';end if;
insert into payment_submissions(order_id,receipt_path,transaction_reference) values(p_order,p_path,p_reference);
update orders set payment_status='Submitted',status='Payment Submitted' where id=p_order;
insert into order_events(order_id,status) values(p_order,'Payment Submitted');end $$;
create function public.review_payment(p_submission uuid,p_admin uuid,p_status text,p_notes text) returns void language plpgsql security definer set search_path=public as $$ declare sid uuid; o orders%rowtype; new_status text; begin
if not exists(select 1 from admins where user_id=p_admin) then raise exception 'Not authorised';end if;
if p_status not in ('Verified','Rejected','Information Requested') then raise exception 'Invalid decision';end if;
select order_id into sid from payment_submissions where id=p_submission;
select * into o from orders where id=sid for update;
if not found or o.status='Cancelled' or o.payment_status='Paid' then raise exception 'Order already paid or cancelled';end if;
insert into payment_verifications(submission_id,admin_id,status,notes) values(p_submission,p_admin,p_status,p_notes);
update payment_submissions set status=p_status where id=p_submission;
new_status:=case when p_status='Verified' then 'Payment Verified' else 'Payment Under Review' end;
update orders set payment_status=case when p_status='Verified' then 'Paid' else p_status end,status=new_status where id=sid;
insert into order_events(order_id,status) values(sid,new_status);end $$;
create function public.update_order(p_id uuid,p_status text,p_notes text,p_delivery text) returns void language plpgsql security definer set search_path=public as $$ declare o orders%rowtype; item record; begin
select * into o from orders where id=p_id for update;
if not found then raise exception 'Order not found';end if;
if o.status='Cancelled' and p_status<>'Cancelled' then raise exception 'Cancelled orders cannot be reopened';end if;
if p_status in ('Payment Verified','Processing','Ready for Dispatch','Shipped','Delivered') and o.payment_status<>'Paid' then raise exception 'Verify the payment before fulfilling this order';end if;
if p_status='Cancelled' and o.status<>'Cancelled' then for item in select * from order_items where order_id=p_id order by product_id loop update products set stock=stock+item.quantity where id=item.product_id;end loop;end if;
update orders set status=p_status,internal_notes=p_notes,delivery_notes=p_delivery where id=p_id;
if p_status<>o.status then insert into order_events(order_id,status,note) values(p_id,p_status,p_delivery);end if;end $$;
-- Security-definer checkout and payment functions are server-only. Never callable by anon/authenticated.
revoke all on function public.create_order(jsonb,jsonb,jsonb,uuid,text,uuid),public.consume_rate(text,integer,integer),public.submit_payment(uuid,text,text),public.review_payment(uuid,uuid,text,text),public.update_order(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.create_order(jsonb,jsonb,jsonb,uuid,text,uuid),public.consume_rate(text,integer,integer),public.submit_payment(uuid,text,text),public.review_payment(uuid,uuid,text,text),public.update_order(uuid,text,text,text) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('product-images','product-images',true,8388608,array['image/jpeg','image/png','image/webp']),('payment-receipts','payment-receipts',false,5242880,array['image/jpeg','image/png','image/webp']);
create policy public_product_files on storage.objects for select using(bucket_id='product-images');
create policy admin_files on storage.objects for all to authenticated using(public.is_admin() and bucket_id in ('product-images','payment-receipts')) with check(public.is_admin() and bucket_id in ('product-images','payment-receipts'));
insert into image_reviews(url,label,notes) values
('/images/IMG_7300.webp','Laglow collection photograph','Label shows Egyptian Herbal Cleanser and Face Cream. Confirm individual product identity and all details before publishing.'),
('/images/IMG_7301.webp','Unlabelled jar','Unidentified contents. Owner review required. Do not publish as a product.'),
('/images/IMG_7299.webp','Queen Beauty labelled bottles','Third-party branding. Confirm ownership, resale rights, and identity before publishing.'),
('/images/IMG_7302.webp','Body milk promotional image','Contains skin imagery and whitening label claims. Review copy and suitability; no efficacy claims approved.'),
('/images/IMG_7303.webp','Laglow face collection photograph','Blackspot Remover label, Face Cream and bar. Names, ingredients, price and directions require owner approval.'),
('/images/IMG_7304.webp','Laglow jar photograph','Label reads Lightning Soap. Do not infer formulation, organic certification or efficacy.'),
('/images/IMG_7305.webp','Promotional comparison','Do not publish as evidence of results. Consent and substantiation required.'),
('/images/IMG_7306.webp','Hand comparison photograph','Do not publish as evidence of results. Consent and substantiation required.');
