
-- ROLES
create type public.app_role as enum ('admin', 'seller', 'customer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  phone text,
  city text default 'Vijayapura',
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.admin_exists()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where role = 'admin')
$$;
grant execute on function public.admin_exists() to anon, authenticated;

create policy "Own profile or admin can view" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "Users update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "Users insert own profile" on public.profiles for insert to authenticated
  with check (id = auth.uid());

create policy "Own roles or admin can view" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "Users can add seller/customer role to self" on public.user_roles for insert to authenticated
  with check (user_id = auth.uid() and role in ('seller', 'customer'));
create policy "Admins can grant roles" on public.user_roles for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can remove roles" on public.user_roles for delete to authenticated
  using (public.has_role(auth.uid(), 'admin') and user_id <> auth.uid());

-- New user trigger: profile + role
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  requested text := coalesce(new.raw_user_meta_data->>'role', 'customer');
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    new.raw_user_meta_data->>'phone'
  ) on conflict (id) do nothing;

  if requested = 'admin' and not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  elsif requested = 'seller' then
    insert into public.user_roles (user_id, role) values (new.id, 'seller');
  else
    insert into public.user_roles (user_id, role) values (new.id, 'customer');
  end if;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- BUSINESSES
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid,
  name text not null check (char_length(name) between 2 and 100),
  slug text not null unique,
  description text not null default '',
  category text not null check (category in ('Electronics','Clothing','Grocery','Food','Handicrafts','Home')),
  address text not null default '',
  city text not null default 'Vijayapura',
  phone text,
  cover_url text,
  is_demo boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.businesses(owner_id);
grant select on public.businesses to anon;
grant select, insert, update, delete on public.businesses to authenticated;
grant all on public.businesses to service_role;
alter table public.businesses enable row level security;

create or replace function public.is_business_owner(_business_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.businesses where id = _business_id and owner_id = auth.uid())
$$;

create policy "Anyone views active businesses" on public.businesses for select to anon, authenticated
  using (is_active or owner_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "Sellers create own business" on public.businesses for insert to authenticated
  with check (owner_id = auth.uid() and public.has_role(auth.uid(), 'seller'));
create policy "Owner or admin updates business" on public.businesses for update to authenticated
  using (owner_id = auth.uid() or public.has_role(auth.uid(), 'admin'))
  with check (owner_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "Owner or admin deletes business" on public.businesses for delete to authenticated
  using (owner_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

-- PRODUCTS
create table public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  description text not null default '',
  category text not null check (category in ('Electronics','Clothing','Grocery','Food','Handicrafts','Home')),
  price numeric(10,2) not null check (price > 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  is_active boolean not null default true,
  is_flagged boolean not null default false,
  flag_reason text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.products(business_id);
create index on public.products(category);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;

create policy "Anyone views listed products" on public.products for select to anon, authenticated
  using ((is_active and not is_flagged) or public.is_business_owner(business_id) or public.has_role(auth.uid(), 'admin'));
create policy "Owners add products" on public.products for insert to authenticated
  with check (public.is_business_owner(business_id));
create policy "Owners or admin update products" on public.products for update to authenticated
  using (public.is_business_owner(business_id) or public.has_role(auth.uid(), 'admin'))
  with check (public.is_business_owner(business_id) or public.has_role(auth.uid(), 'admin'));
create policy "Owners or admin delete products" on public.products for delete to authenticated
  using (public.is_business_owner(business_id) or public.has_role(auth.uid(), 'admin'));

-- ORDERS
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid,
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_name text not null,
  customer_phone text not null default '',
  address text not null default '',
  city text not null default 'Vijayapura',
  pincode text not null default '',
  payment_method text not null default 'upi' check (payment_method in ('upi','card','cod')),
  payment_status text not null default 'demo_paid' check (payment_status in ('demo_paid','cod_pending')),
  status text not null default 'pending' check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  total numeric(12,2) not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.orders(customer_id);
create index on public.orders(business_id);
grant select, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;

create policy "Customer, shop owner or admin views orders" on public.orders for select to authenticated
  using (customer_id = auth.uid() or public.is_business_owner(business_id) or public.has_role(auth.uid(), 'admin'));
create policy "Shop owner or admin updates orders" on public.orders for update to authenticated
  using (public.is_business_owner(business_id) or public.has_role(auth.uid(), 'admin'))
  with check (public.is_business_owner(business_id) or public.has_role(auth.uid(), 'admin'));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  category text not null default 'Home',
  unit_price numeric(10,2) not null,
  quantity integer not null check (quantity > 0)
);
create index on public.order_items(order_id);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;

create policy "View items of visible orders" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and
    (o.customer_id = auth.uid() or public.is_business_owner(o.business_id) or public.has_role(auth.uid(), 'admin'))));

-- PRODUCT VIEWS
create table public.product_views (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  viewer_id uuid,
  created_at timestamptz not null default now()
);
create index on public.product_views(business_id);
grant select on public.product_views to authenticated;
grant all on public.product_views to service_role;
alter table public.product_views enable row level security;
create policy "Shop owner or admin sees views" on public.product_views for select to authenticated
  using (public.is_business_owner(business_id) or public.has_role(auth.uid(), 'admin'));

create or replace function public.record_product_view(_product_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.product_views (product_id, business_id, viewer_id)
  select p.id, p.business_id, auth.uid() from public.products p
  where p.id = _product_id and p.is_active and not p.is_flagged;
end $$;
grant execute on function public.record_product_view(uuid) to anon, authenticated;

-- REVIEWS
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid,
  reviewer_name text not null default 'Customer',
  rating integer not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);
grant select on public.reviews to anon;
grant select, insert, delete on public.reviews to authenticated;
grant all on public.reviews to service_role;
alter table public.reviews enable row level security;
create policy "Anyone reads reviews" on public.reviews for select to anon, authenticated using (true);
create policy "Users write own review" on public.reviews for insert to authenticated with check (user_id = auth.uid());
create policy "Own or admin deletes review" on public.reviews for delete to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

-- LEARNING PROGRESS
create table public.learning_progress (
  user_id uuid not null,
  step integer not null check (step between 1 and 5),
  completed boolean not null default false,
  quiz_score integer,
  checklist jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, step)
);
grant select, insert, update, delete on public.learning_progress to authenticated;
grant all on public.learning_progress to service_role;
alter table public.learning_progress enable row level security;
create policy "Own learning progress" on public.learning_progress for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- CHECKOUT FUNCTION (prices always come from the database)
create or replace function public.place_order(
  _items jsonb, _customer_name text, _customer_phone text, _address text,
  _city text, _pincode text, _payment_method text
) returns uuid[] language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  biz uuid;
  new_order uuid;
  ids uuid[] := '{}';
  bad_count int;
begin
  if uid is null then raise exception 'Please sign in to place an order'; end if;
  if coalesce(char_length(trim(_customer_name)), 0) < 2 then raise exception 'Name is required'; end if;
  if _customer_phone !~ '^[6-9][0-9]{9}$' then raise exception 'Enter a valid 10-digit mobile number'; end if;
  if coalesce(char_length(trim(_address)), 0) < 5 then raise exception 'Address is required'; end if;
  if _pincode !~ '^[1-9][0-9]{5}$' then raise exception 'Enter a valid 6-digit PIN code'; end if;
  if _payment_method not in ('upi','card','cod') then raise exception 'Invalid payment method'; end if;
  if _items is null or jsonb_array_length(_items) = 0 then raise exception 'Your cart is empty'; end if;

  select count(*) into bad_count
  from jsonb_to_recordset(_items) as i(product_id uuid, quantity int)
  left join public.products p on p.id = i.product_id
  where p.id is null or not p.is_active or p.is_flagged or i.quantity < 1 or i.quantity > 20 or p.stock < i.quantity;
  if bad_count > 0 then raise exception 'Some items are unavailable or out of stock'; end if;

  for biz in
    select distinct p.business_id from jsonb_to_recordset(_items) as i(product_id uuid, quantity int)
    join public.products p on p.id = i.product_id
  loop
    insert into public.orders (customer_id, business_id, customer_name, customer_phone, address, city, pincode, payment_method, payment_status, status)
    values (uid, biz, trim(_customer_name), _customer_phone, trim(_address), coalesce(nullif(trim(_city), ''), 'Vijayapura'), _pincode,
            _payment_method, case when _payment_method = 'cod' then 'cod_pending' else 'demo_paid' end, 'pending')
    returning id into new_order;

    insert into public.order_items (order_id, product_id, product_name, category, unit_price, quantity)
    select new_order, p.id, p.name, p.category, p.price, i.quantity
    from jsonb_to_recordset(_items) as i(product_id uuid, quantity int)
    join public.products p on p.id = i.product_id
    where p.business_id = biz;

    update public.products p set stock = p.stock - i.quantity
    from jsonb_to_recordset(_items) as i(product_id uuid, quantity int)
    where p.id = i.product_id and p.business_id = biz;

    update public.orders set total = (select coalesce(sum(unit_price * quantity), 0) from public.order_items where order_id = new_order)
    where id = new_order;

    ids := ids || new_order;
  end loop;
  return ids;
end $$;
revoke execute on function public.place_order(jsonb, text, text, text, text, text, text) from anon, public;
grant execute on function public.place_order(jsonb, text, text, text, text, text, text) to authenticated;

-- DEMO DATA ---------------------------------------------------------------
insert into public.businesses (id, name, slug, description, category, address, phone, cover_url, is_demo) values
('11111111-0000-0000-0000-000000000001', 'Gol Gumbaz Electronics', 'gol-gumbaz-electronics', 'Trusted mobile, audio and accessories store near the railway station, serving Vijayapura since 2009. Genuine products with local warranty support.', 'Electronics', 'Station Road, Vijayapura, Karnataka 586101', '9845012345', '/images/shops/electronics.jpg', true),
('11111111-0000-0000-0000-000000000002', 'Bijapur Handloom House', 'bijapur-handloom-house', 'Authentic Ilkal sarees, khadi kurtas and handloom textiles sourced directly from weavers of North Karnataka.', 'Clothing', 'Gandhi Chowk, Vijayapura, Karnataka 586101', '9845023456', '/images/shops/handloom.jpg', true),
('11111111-0000-0000-0000-000000000003', 'Basaveshwar Kirana & Organics', 'basaveshwar-kirana-organics', 'Neighbourhood kirana with organic jowar, pulses and cold-pressed oils from local farmers of Vijayapura district.', 'Grocery', 'Jalnagar, Vijayapura, Karnataka 586109', '9845034567', '/images/shops/grocery.jpg', true),
('11111111-0000-0000-0000-000000000004', 'Annapurna Rotti Kitchen', 'annapurna-rotti-kitchen', 'Home-style North Karnataka meals — fresh jolada rotti, ennegai and traditional sweets made every morning.', 'Food', 'Solapur Road, Vijayapura, Karnataka 586103', '9845045678', '/images/shops/food.jpg', true),
('11111111-0000-0000-0000-000000000005', 'Adil Shahi Crafts & Home', 'adil-shahi-crafts-home', 'Bidriware, hand-painted wooden toys and handwoven home textiles inspired by the heritage of Vijayapura.', 'Handicrafts', 'Near Ibrahim Rauza, Vijayapura, Karnataka 586104', '9845056789', '/images/shops/crafts.jpg', true);

insert into public.products (id, business_id, name, description, category, price, stock, image_url, is_demo) values
('22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'boAt Rockerz 450 Bluetooth Headphones', 'Wireless on-ear headphones with 15 hours playback, padded ear cushions and dual connectivity.', 'Electronics', 1499, 25, '/images/products/headphones.jpg', true),
('22222222-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', 'Redmi 12 5G (4GB RAM, 128GB)', '6.79" FHD+ display, 50MP AI dual camera and 5000mAh battery. Sealed box with brand warranty.', 'Electronics', 11999, 8, '/images/products/smartphone.jpg', true),
('22222222-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000001', 'Syska 20000mAh Power Bank', 'Fast-charging power bank with dual USB and Type-C output. Charges a phone 4–5 times.', 'Electronics', 1299, 30, '/images/products/powerbank.jpg', true),
('22222222-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000002', 'Ilkal Silk Saree – Red with Maroon Border', 'Traditional Ilkal saree with the signature tope teni pallu, woven by artisans of Ilkal, Bagalkot.', 'Clothing', 3450, 12, '/images/products/ilkal-saree.jpg', true),
('22222222-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000002', 'Men''s Khadi Cotton Kurta', 'Breathable handspun khadi kurta with mandarin collar. Sizes S to XXL.', 'Clothing', 899, 40, '/images/products/khadi-kurta.jpg', true),
('22222222-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000002', 'Handloom Cotton Cushion Covers (Set of 5)', 'Woven cotton cushion covers in indigo and mustard, 16 x 16 inch, with zip closure.', 'Home', 699, 20, '/images/products/cushion-covers.jpg', true),
('22222222-0000-0000-0000-000000000007', '11111111-0000-0000-0000-000000000003', 'Organic Jowar Flour – 5 kg', 'Stone-ground white jowar flour from Vijayapura farms. Perfect for soft jolada rotti.', 'Grocery', 325, 60, '/images/products/jowar-flour.jpg', true),
('22222222-0000-0000-0000-000000000008', '11111111-0000-0000-0000-000000000003', 'Toor Dal – 1 kg', 'Unpolished toor dal from North Karnataka — Kalaburagi''s famous pulse belt.', 'Grocery', 165, 100, '/images/products/toor-dal.jpg', true),
('22222222-0000-0000-0000-000000000009', '11111111-0000-0000-0000-000000000003', 'Cold-Pressed Groundnut Oil – 1 L', 'Wood-pressed (ghana) groundnut oil, no chemicals or preservatives.', 'Grocery', 290, 45, '/images/products/groundnut-oil.jpg', true),
('22222222-0000-0000-0000-000000000010', '11111111-0000-0000-0000-000000000004', 'Jolada Rotti Meal Thali', 'Two jowar rottis, ennegai brinjal curry, dal, salad, chutney pudi and curd.', 'Food', 149, 50, '/images/products/rotti-thali.jpg', true),
('22222222-0000-0000-0000-000000000011', '11111111-0000-0000-0000-000000000004', 'Shenga Holige (Pack of 6)', 'Sweet flatbread stuffed with roasted peanut and jaggery. Stays fresh for 10 days.', 'Food', 180, 35, '/images/products/shenga-holige.jpg', true),
('22222222-0000-0000-0000-000000000012', '11111111-0000-0000-0000-000000000004', 'Shenga Chutney Pudi – 250 g', 'Spicy peanut chutney powder, the perfect partner for rotti and rice.', 'Food', 120, 70, '/images/products/chutney-pudi.jpg', true),
('22222222-0000-0000-0000-000000000013', '11111111-0000-0000-0000-000000000005', 'Bidriware Flower Vase (10 inch)', 'Handcrafted Bidri vase with pure silver inlay — a GI-tagged craft of North Karnataka.', 'Handicrafts', 2200, 6, '/images/products/bidri-vase.jpg', true),
('22222222-0000-0000-0000-000000000014', '11111111-0000-0000-0000-000000000005', 'Hand-painted Wooden Elephant', 'Kinhal-style wooden elephant, painted by hand with natural colours. 6 inch.', 'Handicrafts', 950, 15, '/images/products/wooden-elephant.jpg', true),
('22222222-0000-0000-0000-000000000015', '11111111-0000-0000-0000-000000000005', 'Handwoven Cotton Double Bedsheet Set', 'Double bedsheet with two pillow covers, ivory with indigo block-print border.', 'Home', 1150, 18, '/images/products/bedsheet.jpg', true);

insert into public.orders (id, business_id, customer_name, customer_phone, address, pincode, payment_method, payment_status, status, is_demo, created_at) values
('33333333-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'Ananya Kulkarni', '9876500001', 'Shastri Nagar, Vijayapura', '586103', 'upi', 'demo_paid', 'delivered', true, now() - interval '150 days'),
('33333333-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000002', 'Rahul Patil', '9876500002', 'Ashram Road, Vijayapura', '586101', 'cod', 'cod_pending', 'delivered', true, now() - interval '120 days'),
('33333333-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000003', 'Sneha Biradar', '9876500003', 'BLDE Road, Vijayapura', '586103', 'upi', 'demo_paid', 'delivered', true, now() - interval '95 days'),
('33333333-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000005', 'Arjun Hiremath', '9876500004', 'Gandhi Nagar, Vijayapura', '586102', 'card', 'demo_paid', 'delivered', true, now() - interval '70 days'),
('33333333-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000004', 'Ananya Kulkarni', '9876500001', 'Shastri Nagar, Vijayapura', '586103', 'upi', 'demo_paid', 'delivered', true, now() - interval '45 days'),
('33333333-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000001', 'Kiran Desai', '9876500006', 'Sholapur Naka, Vijayapura', '586103', 'upi', 'demo_paid', 'shipped', true, now() - interval '30 days'),
('33333333-0000-0000-0000-000000000007', '11111111-0000-0000-0000-000000000002', 'Meera Joshi', '9876500007', 'Jamkhandi Road, Vijayapura', '586104', 'upi', 'demo_paid', 'shipped', true, now() - interval '18 days'),
('33333333-0000-0000-0000-000000000008', '11111111-0000-0000-0000-000000000003', 'Ananya Kulkarni', '9876500001', 'Shastri Nagar, Vijayapura', '586103', 'cod', 'cod_pending', 'confirmed', true, now() - interval '6 days'),
('33333333-0000-0000-0000-000000000009', '11111111-0000-0000-0000-000000000005', 'Rahul Patil', '9876500002', 'Ashram Road, Vijayapura', '586101', 'upi', 'demo_paid', 'pending', true, now() - interval '3 days'),
('33333333-0000-0000-0000-000000000010', '11111111-0000-0000-0000-000000000004', 'Sneha Biradar', '9876500003', 'BLDE Road, Vijayapura', '586103', 'cod', 'cod_pending', 'pending', true, now() - interval '1 day');

insert into public.order_items (order_id, product_id, product_name, category, unit_price, quantity)
select v.order_id::uuid, p.id, p.name, p.category, p.price, v.qty
from (values
  ('33333333-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 1),
  ('33333333-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000004', 1),
  ('33333333-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000005', 2),
  ('33333333-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000007', 2),
  ('33333333-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000009', 1),
  ('33333333-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000013', 1),
  ('33333333-0000-0000-0000-000000000005', '22222222-0000-0000-0000-000000000010', 4),
  ('33333333-0000-0000-0000-000000000005', '22222222-0000-0000-0000-000000000011', 2),
  ('33333333-0000-0000-0000-000000000006', '22222222-0000-0000-0000-000000000002', 1),
  ('33333333-0000-0000-0000-000000000006', '22222222-0000-0000-0000-000000000003', 1),
  ('33333333-0000-0000-0000-000000000007', '22222222-0000-0000-0000-000000000005', 1),
  ('33333333-0000-0000-0000-000000000007', '22222222-0000-0000-0000-000000000006', 1),
  ('33333333-0000-0000-0000-000000000008', '22222222-0000-0000-0000-000000000008', 3),
  ('33333333-0000-0000-0000-000000000008', '22222222-0000-0000-0000-000000000007', 1),
  ('33333333-0000-0000-0000-000000000009', '22222222-0000-0000-0000-000000000014', 2),
  ('33333333-0000-0000-0000-000000000009', '22222222-0000-0000-0000-000000000015', 1),
  ('33333333-0000-0000-0000-000000000010', '22222222-0000-0000-0000-000000000012', 2),
  ('33333333-0000-0000-0000-000000000010', '22222222-0000-0000-0000-000000000010', 2)
) as v(order_id, product_id, qty)
join public.products p on p.id = v.product_id::uuid;

update public.orders o set total = (select sum(unit_price * quantity) from public.order_items i where i.order_id = o.id) where o.is_demo;

insert into public.product_views (product_id, business_id, created_at)
select p.id, p.business_id, now() - ((g.n * 37 % 60) || ' days')::interval - ((g.n * 13 % 24) || ' hours')::interval
from public.products p
cross join lateral generate_series(1, 12 + (abs(hashtext(p.name)) % 30)) as g(n);

insert into public.reviews (product_id, reviewer_name, rating, comment, created_at) values
('22222222-0000-0000-0000-000000000004', 'Rahul Patil', 5, 'Beautiful saree, my mother loved the pallu work. Genuine Ilkal weave.', now() - interval '110 days'),
('22222222-0000-0000-0000-000000000001', 'Ananya Kulkarni', 4, 'Good sound and battery. Got it the same day from the shop.', now() - interval '140 days'),
('22222222-0000-0000-0000-000000000010', 'Ananya Kulkarni', 5, 'Tastes just like home. Rottis were soft and fresh.', now() - interval '40 days'),
('22222222-0000-0000-0000-000000000013', 'Arjun Hiremath', 5, 'Excellent Bidri craftsmanship — perfect gift.', now() - interval '65 days'),
('22222222-0000-0000-0000-000000000007', 'Sneha Biradar', 4, 'Fresh flour, nice texture for rotti.', now() - interval '90 days');
