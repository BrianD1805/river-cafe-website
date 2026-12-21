-- River Cafe Ver-0.009. Run from Supabase SQL Editor as project owner.
-- Dedicated rc_* names; the transaction is safe to rerun without overwriting menu edits.
begin;

-- Owner-only migration history prevents a re-run from resurrecting deleted entries.
create table if not exists public.rc_seed_history (
  name text primary key,
  applied_at timestamptz not null default now()
);
alter table public.rc_seed_history enable row level security;
revoke all on public.rc_seed_history from public, anon, authenticated;
set local standard_conforming_strings = on;

create table if not exists public.rc_admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.rc_menu_sections (
  id text primary key,
  title text not null check (length(trim(title)) between 1 and 120),
  nav_label text not null,
  image text,
  sort_order integer not null default 100,
  active boolean not null default true
);
create table if not exists public.rc_menu_categories (
  id text primary key,
  section_id text not null references public.rc_menu_sections(id) on delete restrict,
  title text not null check (length(trim(title)) between 1 and 120),
  sort_order integer not null default 100,
  active boolean not null default true
);
create table if not exists public.rc_menu_items (
  id text primary key,
  category_id text not null references public.rc_menu_categories(id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 250),
  description text not null default '',
  ingredients text not null default '',
  source_description text not null default '',
  prices text[] not null default '{}' check (cardinality(prices) <= 20 and array_position(prices,null) is null),
  allergens text[],
  may_contain_allergens text[],
  dietary_tags text[],
  food_reviewed_at timestamptz,
  sort_order integer not null default 100,
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint rc_menu_item_review check (
    (allergens is null and may_contain_allergens is null and dietary_tags is null) or food_reviewed_at is not null
  )
);
create table if not exists public.rc_special_weeks (
  id uuid primary key default gen_random_uuid(),
  valid_from date not null,
  valid_to date not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  check (valid_to >= valid_from and valid_to-valid_from <= 31),
  constraint rc_special_weeks_no_published_overlap exclude using gist
    (daterange(valid_from,valid_to,'[]') with &&) where (status = 'published')
);
create table if not exists public.rc_special_items (
  id text primary key,
  week_id uuid not null references public.rc_special_weeks(id) on delete restrict,
  category_id text not null check (category_id in ('special-breakfast','special-soup-starters','special-light-lunch-main-course','special-dessert')),
  name text not null check (length(trim(name)) between 1 and 250),
  description text not null default '',
  ingredients text not null default '',
  source_description text not null default '',
  prices text[] not null default '{}' check (cardinality(prices) <= 20 and array_position(prices,null) is null),
  allergens text[],
  may_contain_allergens text[],
  dietary_tags text[],
  food_reviewed_at timestamptz,
  sort_order integer not null default 100,
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint rc_special_item_review check (
    (allergens is null and may_contain_allergens is null and dietary_tags is null) or food_reviewed_at is not null
  )
);

create index if not exists rc_menu_categories_section_idx on public.rc_menu_categories(section_id, sort_order);
create index if not exists rc_menu_items_category_idx on public.rc_menu_items(category_id, sort_order);
create index if not exists rc_special_items_week_idx on public.rc_special_items(week_id, category_id, sort_order);

-- Restrict privileges explicitly; RLS is an additional independent boundary.
alter table public.rc_admin_users enable row level security;
alter table public.rc_menu_sections enable row level security;
alter table public.rc_menu_categories enable row level security;
alter table public.rc_menu_items enable row level security;
alter table public.rc_special_weeks enable row level security;
alter table public.rc_special_items enable row level security;
revoke all on public.rc_admin_users, public.rc_menu_sections, public.rc_menu_categories,
  public.rc_menu_items, public.rc_special_weeks, public.rc_special_items from public, anon, authenticated;
grant select on public.rc_admin_users to authenticated;
grant select on public.rc_menu_sections, public.rc_menu_categories, public.rc_menu_items,
  public.rc_special_weeks, public.rc_special_items to anon, authenticated;
grant insert, update on public.rc_menu_categories, public.rc_special_weeks to authenticated;
grant insert, update, delete on public.rc_menu_items, public.rc_special_items to authenticated;

drop policy if exists rc_admin_self on public.rc_admin_users;
create policy rc_admin_self on public.rc_admin_users for select to authenticated
  using (user_id = (select auth.uid()));

-- Only owner-created membership rows confer administrative access.
-- A signed-in user cannot create, edit or delete their own membership.
drop policy if exists rc_sections_public on public.rc_menu_sections;
create policy rc_sections_public on public.rc_menu_sections for select to anon, authenticated using (active);
drop policy if exists rc_sections_admin on public.rc_menu_sections;
create policy rc_sections_admin on public.rc_menu_sections for select to authenticated
  using (exists(select 1 from public.rc_admin_users a where a.user_id = (select auth.uid())));

drop policy if exists rc_categories_public on public.rc_menu_categories;
create policy rc_categories_public on public.rc_menu_categories for select to anon, authenticated
  using (active and exists(select 1 from public.rc_menu_sections s where s.id = section_id and s.active));
drop policy if exists rc_categories_admin on public.rc_menu_categories;
create policy rc_categories_admin on public.rc_menu_categories for all to authenticated
  using (exists(select 1 from public.rc_admin_users a where a.user_id = (select auth.uid())))
  with check (exists(select 1 from public.rc_admin_users a where a.user_id = (select auth.uid())));

drop policy if exists rc_items_public on public.rc_menu_items;
create policy rc_items_public on public.rc_menu_items for select to anon, authenticated
  using (active and exists(select 1 from public.rc_menu_categories c join public.rc_menu_sections s on s.id=c.section_id
    where c.id=category_id and c.active and s.active));
drop policy if exists rc_items_admin on public.rc_menu_items;
create policy rc_items_admin on public.rc_menu_items for all to authenticated
  using (exists(select 1 from public.rc_admin_users a where a.user_id = (select auth.uid())))
  with check (exists(select 1 from public.rc_admin_users a where a.user_id = (select auth.uid())));

drop policy if exists rc_weeks_public on public.rc_special_weeks;
create policy rc_weeks_public on public.rc_special_weeks for select to anon, authenticated
  using (status='published' and (now() at time zone 'Africa/Nairobi')::date between valid_from and valid_to);
drop policy if exists rc_weeks_admin on public.rc_special_weeks;
create policy rc_weeks_admin on public.rc_special_weeks for all to authenticated
  using (exists(select 1 from public.rc_admin_users a where a.user_id = (select auth.uid())))
  with check (exists(select 1 from public.rc_admin_users a where a.user_id = (select auth.uid())));

drop policy if exists rc_special_items_public on public.rc_special_items;
create policy rc_special_items_public on public.rc_special_items for select to anon, authenticated
  using (active and exists(select 1 from public.rc_special_weeks w where w.id=week_id and w.status='published'
    and (now() at time zone 'Africa/Nairobi')::date between w.valid_from and w.valid_to));
drop policy if exists rc_special_items_admin on public.rc_special_items;
create policy rc_special_items_admin on public.rc_special_items for all to authenticated
  using (exists(select 1 from public.rc_admin_users a where a.user_id = (select auth.uid())))
  with check (exists(select 1 from public.rc_admin_users a where a.user_id = (select auth.uid())));

-- Ensure timestamps reflect changes from either the site or the SQL editor.
create or replace function public.rc_update_timestamp()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function public.rc_update_timestamp() from public, anon, authenticated;
drop trigger if exists rc_menu_item_touch on public.rc_menu_items;
create trigger rc_menu_item_touch before update on public.rc_menu_items for each row execute function public.rc_update_timestamp();
drop trigger if exists rc_special_item_touch on public.rc_special_items;
create trigger rc_special_item_touch before update on public.rc_special_items for each row execute function public.rc_update_timestamp();

-- Import the approved source menu once. Existing rows are never overwritten,
-- and intentionally deleted items are never restored by running setup again.
lock table public.rc_seed_history in exclusive mode;
do $seed$
begin
if not exists (select 1 from public.rc_seed_history where name='menu-import-v009') then
insert into public.rc_menu_sections (id, title, nav_label, image, sort_order, active) values
  ('Breakfast', 'Breakfast Menu', 'Breakfast', '/images/menu/breakfast.webp', 10, true),
  ('Lunch', 'Lunch Menu', 'Lunch', '/images/menu/lunch.webp', 20, true),
  ('Drinks', 'Beverages', 'Beverages', '/images/beverages.jpg', 30, true),
  ('AlcoholicBeverages', 'Alcoholic Beverages', 'Alcoholic Beverages', null, 40, true),
  ('Cigarettes', 'Cigarettes', 'Cigarettes', null, 50, true)
on conflict (id) do nothing;

insert into public.rc_menu_categories (id, section_id, title, sort_order, active) values
  ('breakfast-all-day-breakfast', 'Breakfast', 'All-Day Breakfast', 10, true),
  ('lunch-soups-starters', 'Lunch', 'Soups & Starters', 10, true),
  ('lunch-salads', 'Lunch', 'Salads', 20, true),
  ('lunch-vegetarian', 'Lunch', 'Vegetarian', 30, true),
  ('lunch-pasta', 'Lunch', 'Pasta', 40, true),
  ('lunch-the-steaks', 'Lunch', 'The Steaks', 50, true),
  ('lunch-beef-burgers', 'Lunch', 'Beef Burgers', 60, true),
  ('lunch-poultry', 'Lunch', 'Poultry', 70, true),
  ('lunch-pork', 'Lunch', 'Pork', 80, true),
  ('lunch-fish', 'Lunch', 'Fish', 90, true),
  ('lunch-kiddies-menu-up-to-12', 'Lunch', 'Kiddie’s Menu (up to 12)', 100, true),
  ('lunch-side-dishes', 'Lunch', 'Side Dishes', 110, true),
  ('lunch-desserts', 'Lunch', 'Desserts', 120, true),
  ('drinks-teas', 'Drinks', 'Teas', 10, true),
  ('drinks-herbal-teas-tisanes', 'Drinks', 'Herbal Teas/Tisanes', 20, true),
  ('drinks-special-iced-hebal-teas', 'Drinks', 'Special Iced Hebal Teas', 30, true),
  ('drinks-coffee', 'Drinks', 'Coffee', 40, true),
  ('drinks-soft-drinks', 'Drinks', 'Soft Drinks', 50, true),
  ('drinks-milk-milkshakes', 'Drinks', 'Milk & Milkshakes', 60, true),
  ('drinks-smoothies', 'Drinks', 'Smoothies', 70, true),
  ('drinks-fresh-fruit-juices', 'Drinks', 'Fresh Fruit Juices', 80, true),
  ('drinks-mocktails', 'Drinks', 'Mocktails', 90, true),
  ('drinks-frappes', 'Drinks', 'Frappes', 100, true),
  ('alcoholicbeverages-cocktails', 'AlcoholicBeverages', 'Cocktails', 10, true),
  ('alcoholicbeverages-aperitifs', 'AlcoholicBeverages', 'Aperitifs', 20, true),
  ('alcoholicbeverages-cognacs-brandy', 'AlcoholicBeverages', 'Cognacs & Brandy', 30, true),
  ('alcoholicbeverages-whiskies', 'AlcoholicBeverages', 'Whiskies', 40, true),
  ('alcoholicbeverages-vodka', 'AlcoholicBeverages', 'Vodka', 50, true),
  ('alcoholicbeverages-gin', 'AlcoholicBeverages', 'Gin', 60, true),
  ('alcoholicbeverages-liqueurs', 'AlcoholicBeverages', 'Liqueurs', 70, true),
  ('alcoholicbeverages-red-wine', 'AlcoholicBeverages', 'Red Wine', 80, true),
  ('alcoholicbeverages-rose', 'AlcoholicBeverages', 'Rosé', 90, true),
  ('alcoholicbeverages-white-wine', 'AlcoholicBeverages', 'White Wine', 100, true),
  ('alcoholicbeverages-champagne-sparkling-wines-prosecco', 'AlcoholicBeverages', 'Champagne & Sparkling Wines/Prosecco', 110, true),
  ('alcoholicbeverages-beer', 'AlcoholicBeverages', 'Beer', 120, true),
  ('cigarettes-cigarettes', 'Cigarettes', 'Cigarettes', 10, true)
on conflict (id) do nothing;

insert into public.rc_menu_items (id, category_id, name, description, ingredients, source_description, prices, allergens, may_contain_allergens, dietary_tags, sort_order, active) values
  ('breakfast-all-day-breakfast-001', 'breakfast-all-day-breakfast', 'Steak & Eggs', '', 'Pan-fried beef fillet, two eggs any style, grilled tomato, breakfast potatoes', 'Pan-fried beef fillet, two eggs any style, grilled tomato, breakfast potatoes', array['1,200/-']::text[], null, null, null, 10, true),
  ('breakfast-all-day-breakfast-002', 'breakfast-all-day-breakfast', 'Eggs Any Style', 'Served with brown, white or sour dough toast, breakfast potatoes, bacon & sausage, two eggs poached, fried, scrambled or boiled, 1,500/- ✦ without bacon, sausage 1.500/-', '', 'Served with brown, white or sour dough toast, breakfast potatoes, bacon & sausage, two eggs poached, fried, scrambled or boiled, 1,500/- ✦ without bacon, sausage 1.500/-', array['1,500/-']::text[], null, null, null, 20, true),
  ('breakfast-all-day-breakfast-003', 'breakfast-all-day-breakfast', 'Eggs Benedict', '✦Smoked salmon 2,000/-
✦ Eggs Florentine 1,100/-
✦ Bacon 1,500/-', 'Poached eggs, toasted brioche, hollandaise sauce, breakfast potatoes.', 'Poached eggs, toasted brioche, hollandaise sauce, breakfast potatoes.
✦Smoked salmon 2,000/-
✦ Eggs Florentine 1,100/-
✦ Bacon 1,500/-', array[]::text[], null, null, null, 30, true),
  ('breakfast-all-day-breakfast-004', 'breakfast-all-day-breakfast', 'Omelettes', 'Served with bacon, sausage, brown, white or sour dough toast, Spinach, mushroom, tomato, onions, pepper, fresh herbs', '', 'Served with bacon, sausage, brown, white or sour dough toast, Spinach, mushroom, tomato, onions, pepper, fresh herbs', array['1,500/-']::text[], null, null, null, 40, true),
  ('breakfast-all-day-breakfast-005', 'breakfast-all-day-breakfast', 'American-Style Pancakes', '', 'Berry compote or syrup, vanilla whipped cream', 'Berry compote or syrup, vanilla whipped cream', array['1,000/-']::text[], null, null, null, 50, true),
  ('breakfast-all-day-breakfast-006', 'breakfast-all-day-breakfast', 'Breakfast Wrap', '', 'Zucchini, cheddar cheese, carrots, onions, scrambled eggs', 'Zucchini, cheddar cheese, carrots, onions, scrambled eggs', array['950/-']::text[], null, null, null, 60, true),
  ('lunch-soups-starters-001', 'lunch-soups-starters', 'Roasted butternut soup', '', '', '', array['700/-']::text[], null, null, null, 10, true),
  ('lunch-soups-starters-002', 'lunch-soups-starters', 'Chicken Wings 5 pcs', 'Coating choices: Honey mustard, BBQ, teriyaki, honey glazed with sesame seeds or plain.', '', 'Coating choices: Honey mustard, BBQ, teriyaki, honey glazed with sesame seeds or plain.', array['1,400/-']::text[], null, null, null, 20, true),
  ('lunch-soups-starters-003', 'lunch-soups-starters', 'Spinach and artichoke dip with tortilla chips', '', '', '', array['1,200/-']::text[], null, null, null, 30, true),
  ('lunch-salads-001', 'lunch-salads', 'Prawn, Mango and Avocado Salad', 'Topped with rocket & cherry tomatoes', '', 'Topped with rocket & cherry tomatoes', array['2,500/-']::text[], null, null, null, 10, true),
  ('lunch-salads-002', 'lunch-salads', 'Cobb Salad', '', 'Chicken, bacon, avocado, egg, tomatoes, blue cheese', 'Chicken, bacon, avocado, egg, tomatoes, blue cheese', array['1,800/-']::text[], null, null, null, 20, true),
  ('lunch-salads-003', 'lunch-salads', 'Grilled Thai Beef Salad', 'Sautéed beef fillet in a mixed green salad served with a chilli-kaffir lime dressing', '', 'Sautéed beef fillet in a mixed green salad served with a chilli-kaffir lime dressing', array['1,350/-']::text[], null, null, null, 30, true),
  ('lunch-salads-004', 'lunch-salads', 'Chicken Couscous Salad', '', 'Couscous, mixed salad, cucumber, tomatoes, raisins, onion, coriander, black olives, lemon, green chilli', 'Couscous, mixed salad, cucumber, tomatoes, raisins, onion, coriander, black olives, lemon, green chilli', array['1,300/-']::text[], null, null, null, 40, true),
  ('lunch-salads-005', 'lunch-salads', 'Chicken Caesar Salad', '', 'Romaine lettuce, anchovies, parmesan cheese, croutons, classic Caesar dressing', 'Romaine lettuce, anchovies, parmesan cheese, croutons, classic Caesar dressing', array['1,500/-']::text[], null, null, null, 50, true),
  ('lunch-salads-006', 'lunch-salads', 'Chicken Caesar & avocado salad', '', '', '', array['1,600/-']::text[], null, null, null, 60, true),
  ('lunch-salads-007', 'lunch-salads', 'Roasted broccoli & cannelini bean salad', 'Mixed green salad, cherry tomatoes, onions with a mustard dressing.', '', 'Mixed green salad, cherry tomatoes, onions with a mustard dressing.', array['1,400/-']::text[], null, null, null, 70, true),
  ('lunch-vegetarian-001', 'lunch-vegetarian', 'Pesto, Mozzarella & Tomato Sandwich', 'Toasted panini with choice of side salad or chips', '', 'Toasted panini with choice of side salad or chips', array['1,000/-']::text[], null, null, null, 10, true),
  ('lunch-vegetarian-002', 'lunch-vegetarian', 'Mixed Bean Quesadilla', '', 'Mixed beans, sweet corn, zucchini, carrots, sour cream, guacamole, coriander, salsa', 'Mixed beans, sweet corn, zucchini, carrots, sour cream, guacamole, coriander, salsa', array['1,200/-']::text[], null, null, null, 20, true),
  ('lunch-vegetarian-003', 'lunch-vegetarian', 'Tofu', 'Black pepper tofu with steamed rice and sauteéd spinach.', '', 'Black pepper tofu with steamed rice and sauteéd spinach.', array['1,200/-']::text[], null, null, null, 30, true),
  ('lunch-vegetarian-004', 'lunch-vegetarian', 'Chickpea & Quinoa Burger', 'Served with a side salad or chips', 'Onion, coriander, mash avocado & tahini sauce.', 'Onion, coriander, mash avocado & tahini sauce. Served with a side salad or chips', array['1,300/-']::text[], null, null, null, 40, true),
  ('lunch-pasta-001', 'lunch-pasta', 'Rigatoni all’Arrabbiata (V)', 'Cooked al dente with garlic, basil, chillies, olive oil and topped with parmesan cheese', '', 'Cooked al dente with garlic, basil, chillies, olive oil and topped with parmesan cheese', array['1,100/-']::text[], null, null, null, 10, true),
  ('lunch-pasta-002', 'lunch-pasta', 'Butternut Squash & Ricotta Cheese Ravioli (V)', 'Fresh ravioli filled with roasted butternut squash
with Ricotta cheese topped with butter sage sauce.', '', 'Fresh ravioli filled with roasted butternut squash
with Ricotta cheese topped with butter sage sauce.', array['1,800/-']::text[], null, null, null, 20, true),
  ('lunch-pasta-003', 'lunch-pasta', 'Penne di pollo (chicken)', 'Cooked al dente with pan fried chicken, artichokes and mushrooms in a creamy sauce with parmesan cheese', '', 'Cooked al dente with pan fried chicken, artichokes and mushrooms in a creamy sauce with parmesan cheese', array['1,850/-']::text[], null, null, null, 30, true),
  ('lunch-the-steaks-001', 'lunch-the-steaks', 'Fillet steak', 'Medium unless otherwise requested
Served with chips and a choice of béarnaise or pepper sauce. (200g raw)', '', 'Medium unless otherwise requested
Served with chips and a choice of béarnaise or pepper sauce. (200g raw)', array['2,500/-']::text[], null, null, null, 10, true),
  ('lunch-the-steaks-002', 'lunch-the-steaks', 'Kihanya Special', 'Chilli, tomato & onion-sautéed beef served with ugali & spinach', '', 'Chilli, tomato & onion-sautéed beef served with ugali & spinach', array['2,000/-']::text[], null, null, null, 20, true),
  ('lunch-beef-burgers-001', 'lunch-beef-burgers', 'The Burger', '', '200g patty, white onion, lettuce, tomato slices, home-made sesame bun, mayonnaise, chips', '200g patty, white onion, lettuce, tomato slices, home-made sesame bun, mayonnaise, chips', array['1,300/-']::text[], null, null, null, 10, true),
  ('lunch-beef-burgers-002', 'lunch-beef-burgers', 'Bacon & Cheese Burger', '', 'Bacon, cheddar cheese on 200g patty, white onion, tomato slices, home-made sesame bun, chips', 'Bacon, cheddar cheese on 200g patty, white onion, tomato slices, home-made sesame bun, chips', array['1,700/-']::text[], null, null, null, 20, true),
  ('lunch-poultry-001', 'lunch-poultry', 'The Chicken Burger', '', 'Deep-fried, buttermilk-battered chicken, homemade sesame bun, Russian mayonnaise, tomato, red cabbage coleslaw, chips', 'Deep-fried, buttermilk-battered chicken, homemade sesame bun, Russian mayonnaise, tomato, red cabbage coleslaw, chips', array['1,600/-']::text[], null, null, null, 10, true),
  ('lunch-poultry-002', 'lunch-poultry', 'Chicken nugget tempura & chips', '', '', '', array[]::text[], null, null, null, 20, true),
  ('lunch-poultry-003', 'lunch-poultry', 'Chicken BLT sandwich', 'Chicken, tomato, aged beef bacon and lettuce with chips or salad', '', 'Chicken, tomato, aged beef bacon and lettuce with chips or salad', array['1,600/-']::text[], null, null, null, 30, true),
  ('lunch-poultry-004', 'lunch-poultry', 'Grilled chicken breast', 'Served with chips, steamed vegetables and mushroom sauce', '', 'Served with chips, steamed vegetables and mushroom sauce', array['1,700/-']::text[], null, null, null, 40, true),
  ('lunch-pork-001', 'lunch-pork', 'Pulled Pork Sandwich', '', 'Pork, home-made barbecue sauce, potato bun, coleslaw, chips', 'Pork, home-made barbecue sauce, potato bun, coleslaw, chips', array['1,600/-']::text[], null, null, null, 10, true),
  ('lunch-fish-001', 'lunch-fish', 'Pan-fried Fish Piccata', '', 'Seasonal fish fillet, lightly dusted in herbed flour, parsley potatoes, butter-lemon caper sauce', 'Seasonal fish fillet, lightly dusted in herbed flour, parsley potatoes, butter-lemon caper sauce', array['2,400/-']::text[], null, null, null, 10, true),
  ('lunch-fish-002', 'lunch-fish', 'Fish & Chips', 'Battered white fish served, chips, salad, tartar sauce', '', 'Battered white fish served, chips, salad, tartar sauce', array['2,700/-']::text[], null, null, null, 20, true),
  ('lunch-fish-003', 'lunch-fish', 'Deep fried fish fingers', '', '', '', array['1,500/-']::text[], null, null, null, 30, true),
  ('lunch-fish-004', 'lunch-fish', 'Norwegian Salmon', 'Norwegian salmon fillet grilled or teriyaki sauce served with grilled broccoli and crispy potatoes.', '', 'Norwegian salmon fillet grilled or teriyaki sauce served with grilled broccoli and crispy potatoes.', array['3,700/-']::text[], null, null, null, 40, true),
  ('lunch-kiddies-menu-up-to-12-001', 'lunch-kiddies-menu-up-to-12', 'Macaroni & cheese', '', '', '', array['800/-']::text[], null, null, null, 10, true),
  ('lunch-kiddies-menu-up-to-12-002', 'lunch-kiddies-menu-up-to-12', 'Spaghetti Bolognese', '', '', '', array['800/-']::text[], null, null, null, 20, true),
  ('lunch-kiddies-menu-up-to-12-003', 'lunch-kiddies-menu-up-to-12', 'Chicken Nuggets & Chips', '', '', '', array['1,200/-']::text[], null, null, null, 30, true),
  ('lunch-kiddies-menu-up-to-12-004', 'lunch-kiddies-menu-up-to-12', 'Fish Fingers', '', '', '', array['1,000/-']::text[], null, null, null, 40, true),
  ('lunch-side-dishes-001', 'lunch-side-dishes', 'Avocado', '', '', '', array['300/-']::text[], null, null, null, 10, true),
  ('lunch-side-dishes-002', 'lunch-side-dishes', 'Breakfast Potatoes', '', '', '', array['500/-']::text[], null, null, null, 20, true),
  ('lunch-side-dishes-003', 'lunch-side-dishes', 'Bacon', '', '', '', array['600/-']::text[], null, null, null, 30, true),
  ('lunch-side-dishes-004', 'lunch-side-dishes', 'Toast', 'brown, white or sour dough toast', '', 'brown, white or sour dough toast', array['150/-']::text[], null, null, null, 40, true),
  ('lunch-side-dishes-005', 'lunch-side-dishes', 'Blue Cheese', '', '', '', array['400/-']::text[], null, null, null, 50, true),
  ('lunch-side-dishes-006', 'lunch-side-dishes', 'Home-made chili', '', '', '', array['120/-']::text[], null, null, null, 60, true),
  ('lunch-side-dishes-007', 'lunch-side-dishes', 'Mayonnaise', '', '', '', array['100/-']::text[], null, null, null, 70, true),
  ('lunch-side-dishes-008', 'lunch-side-dishes', 'Salmon', '', '', '', array['700/-']::text[], null, null, null, 80, true),
  ('lunch-side-dishes-009', 'lunch-side-dishes', 'Eggs', '', '', '', array['200/-']::text[], null, null, null, 90, true),
  ('lunch-side-dishes-010', 'lunch-side-dishes', 'Mashed potatoes', '', '', '', array['300/-']::text[], null, null, null, 100, true),
  ('lunch-side-dishes-011', 'lunch-side-dishes', 'Mushroom', '', '', '', array['350/-']::text[], null, null, null, 110, true),
  ('lunch-side-dishes-012', 'lunch-side-dishes', 'Guacamole', '', '', '', array['200/-']::text[], null, null, null, 120, true),
  ('lunch-side-dishes-013', 'lunch-side-dishes', 'Steamed Vegetables', '', '', '', array['400/-']::text[], null, null, null, 130, true),
  ('lunch-side-dishes-014', 'lunch-side-dishes', 'Side salad', '', '', '', array['300/-']::text[], null, null, null, 140, true),
  ('lunch-side-dishes-015', 'lunch-side-dishes', 'Cheddar cheese', '', '', '', array['300/-']::text[], null, null, null, 150, true),
  ('lunch-side-dishes-016', 'lunch-side-dishes', 'Chips', '', '', '', array['500/-']::text[], null, null, null, 160, true),
  ('lunch-side-dishes-017', 'lunch-side-dishes', 'Chicken/pork sausage', '', '', '', array['300/-']::text[], null, null, null, 170, true),
  ('lunch-side-dishes-018', 'lunch-side-dishes', 'Onions', '', '', '', array['150/-']::text[], null, null, null, 180, true),
  ('lunch-side-dishes-019', 'lunch-side-dishes', 'Tomato', '', '', '', array['100/-']::text[], null, null, null, 190, true),
  ('lunch-side-dishes-020', 'lunch-side-dishes', 'Beef samosa', 'Minced meat, onions, chili and cumin. (4pcs)', '', 'Minced meat, onions, chili and cumin. (4pcs)', array['300/-']::text[], null, null, null, 200, true),
  ('lunch-desserts-001', 'lunch-desserts', 'Bread & Butter', 'Home-made vanilla ice cream or whipped cream', '', 'Home-made vanilla ice cream or whipped cream', array['750/-']::text[], null, null, null, 10, true),
  ('lunch-desserts-002', 'lunch-desserts', 'Orange Pudding', 'Home-made crème Anglaise', '', 'Home-made crème Anglaise', array['750/-']::text[], null, null, null, 20, true),
  ('lunch-desserts-003', 'lunch-desserts', 'Crème Brûlée', 'Baked vanilla custard with “burnt”, caramelized sugar topping', '', 'Baked vanilla custard with “burnt”, caramelized sugar topping', array['700/-']::text[], null, null, null, 30, true),
  ('lunch-desserts-004', 'lunch-desserts', 'Chocolate Brownies', 'Served with home-made vanilla ice-cream or whipped cream', '', 'Served with home-made vanilla ice-cream or whipped cream', array['950/-']::text[], null, null, null, 40, true),
  ('lunch-desserts-005', 'lunch-desserts', 'Lemon Cheese Cake', '', '', '', array['850/-']::text[], null, null, null, 50, true),
  ('lunch-desserts-006', 'lunch-desserts', 'Carrot Cake', 'Cream-cheese frosting', '', 'Cream-cheese frosting', array['850/-']::text[], null, null, null, 60, true),
  ('lunch-desserts-007', 'lunch-desserts', 'Death By Chocolate', 'Rich chocolate cake with home-made vanilla ice cream', '', 'Rich chocolate cake with home-made vanilla ice cream', array['950/-']::text[], null, null, null, 70, true),
  ('lunch-desserts-008', 'lunch-desserts', 'Home- made vanilla ice-cream', '1 scoop 350/-
3 sccops 750/-', '', '1 scoop 350/-
3 sccops 750/-', array['750/-']::text[], null, null, null, 80, true),
  ('drinks-teas-001', 'drinks-teas', 'Kenya Tea Hot or Iced', '', '', '', array['250/-']::text[], null, null, null, 10, true),
  ('drinks-teas-002', 'drinks-teas', 'Chai Latte', 'Chai tea concentrate with extracted tea frothed milk dusted with cinnamon', '', 'Chai tea concentrate with extracted tea frothed milk dusted with cinnamon', array['300/-']::text[], null, null, null, 20, true),
  ('drinks-teas-003', 'drinks-teas', 'Earl Grey', '', 'Sri Lanka black tea, cornflowers, lemon peel, orange flowers & bergamot oil', 'Sri Lanka black tea, cornflowers, lemon peel, orange flowers & bergamot oil', array['450/-']::text[], null, null, null, 30, true),
  ('drinks-teas-004', 'drinks-teas', 'Liquorice & Vanilla', '', 'Sri Lanka black tea, liquorice root & natural vanilla', 'Sri Lanka black tea, liquorice root & natural vanilla', array['450/-']::text[], null, null, null, 40, true),
  ('drinks-teas-005', 'drinks-teas', 'Darjeeling loose leaf', '', '', '', array['400/-']::text[], null, null, null, 50, true),
  ('drinks-teas-006', 'drinks-teas', 'Lapsang Suochong', '', '', '', array['550/-']::text[], null, null, null, 60, true),
  ('drinks-teas-007', 'drinks-teas', 'Bai Hao Silver Needle White Tea', '', '', '', array['500/-']::text[], null, null, null, 70, true),
  ('drinks-teas-008', 'drinks-teas', 'Oolong Ti Guan Yin Toppest', '', '', '', array['450/-']::text[], null, null, null, 80, true),
  ('drinks-teas-009', 'drinks-teas', 'Jasmine Green Tea', 'Loose leaf Chinese jasmine', '', 'Loose leaf Chinese jasmine', array['450/-']::text[], null, null, null, 90, true),
  ('drinks-teas-010', 'drinks-teas', 'Apple Pie Tea Blend', '', 'Chinese green tea, apple pieces, cloves, cinnamon & natural flavor', 'Chinese green tea, apple pieces, cloves, cinnamon & natural flavor', array['450/-']::text[], null, null, null, 100, true),
  ('drinks-teas-011', 'drinks-teas', 'Mango-pineapple-passion green tea', '', 'Chinese jasmine green tea, pineapple & mango pieces, passion fruit', 'Chinese jasmine green tea, pineapple & mango pieces, passion fruit', array['450/-']::text[], null, null, null, 110, true),
  ('drinks-teas-012', 'drinks-teas', 'Passion Tea', 'Black tea, passion juice, lime juice (served cold)', '', 'Black tea, passion juice, lime juice (served cold)', array['250/-']::text[], null, null, null, 120, true),
  ('drinks-teas-013', 'drinks-teas', 'Passion dawa', 'Ginger, lime, passion juice, honey (served cold)', '', 'Ginger, lime, passion juice, honey (served cold)', array['350/-']::text[], null, null, null, 130, true),
  ('drinks-teas-014', 'drinks-teas', 'Mango Banana black v2', '', '', '', array['450/-']::text[], null, null, null, 140, true),
  ('drinks-teas-015', 'drinks-teas', 'Kenyan Masala/Ginger tea', '', '', '', array['300/-']::text[], null, null, null, 150, true),
  ('drinks-teas-016', 'drinks-teas', 'Coconut christmass V2', '', '', '', array['450/-']::text[], null, null, null, 160, true),
  ('drinks-teas-017', 'drinks-teas', 'Kenyan mixed Tea', '', '', '', array['300/-']::text[], null, null, null, 170, true),
  ('drinks-herbal-teas-tisanes-001', 'drinks-herbal-teas-tisanes', 'Summer Berry', '', 'Hibiscus petals, rose petals, apple peel, rosehip, natural flavor', 'Hibiscus petals, rose petals, apple peel, rosehip, natural flavor', array['450/-']::text[], null, null, null, 10, true),
  ('drinks-herbal-teas-tisanes-002', 'drinks-herbal-teas-tisanes', 'Butterscotch Rooibos', '', 'Rooibos, liquorice, cinnamon, fenugreek, natural flavoring', 'Rooibos, liquorice, cinnamon, fenugreek, natural flavoring', array['450/-']::text[], null, null, null, 20, true),
  ('drinks-herbal-teas-tisanes-003', 'drinks-herbal-teas-tisanes', 'Chocolate & Chilli', '', 'Chilli seeds, cocoa shells, natural chocolate', 'Chilli seeds, cocoa shells, natural chocolate', array['400/-']::text[], null, null, null, 30, true),
  ('drinks-herbal-teas-tisanes-004', 'drinks-herbal-teas-tisanes', 'Lemon & Ginger', '', 'Hibiscus flowers, apple peel, lemon peel, lemongrass, ginger', 'Hibiscus flowers, apple peel, lemon peel, lemongrass, ginger', array['450/-']::text[], null, null, null, 40, true),
  ('drinks-herbal-teas-tisanes-005', 'drinks-herbal-teas-tisanes', 'Rose & Vanilla', '', 'Rose petals, natural vanilla', 'Rose petals, natural vanilla', array['450/-']::text[], null, null, null, 50, true),
  ('drinks-herbal-teas-tisanes-006', 'drinks-herbal-teas-tisanes', 'Minty Blend', '', 'Peppermint, fennel', 'Peppermint, fennel', array['400/-']::text[], null, null, null, 60, true),
  ('drinks-herbal-teas-tisanes-007', 'drinks-herbal-teas-tisanes', 'Honeybush', '', '', '', array['400/-']::text[], null, null, null, 70, true),
  ('drinks-special-iced-hebal-teas-001', 'drinks-special-iced-hebal-teas', 'Earl Grey Iced', '', 'Sri Lanka black tea, cornflowers, lemon peel, orange flowers and bergamot oil.', 'Sri Lanka black tea, cornflowers, lemon peel, orange flowers and bergamot oil.', array['450/-']::text[], null, null, null, 10, true),
  ('drinks-special-iced-hebal-teas-002', 'drinks-special-iced-hebal-teas', 'Butterscotch Rooibos Iced', '', 'Rooibos, liquorice, cinnamon, fenugreek and natural flavoring', 'Rooibos, liquorice, cinnamon, fenugreek and natural flavoring', array['450/-']::text[], null, null, null, 20, true),
  ('drinks-special-iced-hebal-teas-003', 'drinks-special-iced-hebal-teas', 'Chocolate & Chili Iced', '', 'Chili seeds, cocoa shells and natural chocolate', 'Chili seeds, cocoa shells and natural chocolate', array['400/-']::text[], null, null, null, 30, true),
  ('drinks-special-iced-hebal-teas-004', 'drinks-special-iced-hebal-teas', 'Mint Blend Iced', '', 'Pepper mint & fennel', 'Pepper mint & fennel', array['450/-']::text[], null, null, null, 40, true),
  ('drinks-special-iced-hebal-teas-005', 'drinks-special-iced-hebal-teas', 'Troopicooler Tea Iced', '', 'Lemon Grass, Rose Petals, Hibiscus petal, Apple peel and natural flavoring', 'Lemon Grass, Rose Petals, Hibiscus petal, Apple peel and natural flavoring', array['500/-']::text[], null, null, null, 50, true),
  ('drinks-coffee-001', 'drinks-coffee', 'Single Espresso', 'Single shot of Espresso', '', 'Single shot of Espresso', array['250/-']::text[], null, null, null, 10, true),
  ('drinks-coffee-002', 'drinks-coffee', 'Double Espresso', 'Double shot of Espresso', '', 'Double shot of Espresso', array['300/-']::text[], null, null, null, 20, true),
  ('drinks-coffee-003', 'drinks-coffee', 'Single Cappuccino Con Panna', '', 'One third espresso, frothed milk , chocolate or cinnamon dusting and a scoop of vanilla ice cream', 'One third espresso, frothed milk , chocolate or cinnamon dusting and a scoop of vanilla ice cream', array['400/-']::text[], null, null, null, 30, true),
  ('drinks-coffee-004', 'drinks-coffee', 'Double Cappuccino Con Panna', '', 'Double espresso, frothed milk , chocolate or cinnamon dusting and a scoop of vanilla ice cream', 'Double espresso, frothed milk , chocolate or cinnamon dusting and a scoop of vanilla ice cream', array['450/-']::text[], null, null, null, 40, true),
  ('drinks-coffee-005', 'drinks-coffee', 'Affogato', 'double shot of espresso and a scoop of vanilla ice cream', '', 'double shot of espresso and a scoop of vanilla ice cream', array['400/-']::text[], null, null, null, 50, true),
  ('drinks-coffee-006', 'drinks-coffee', 'Single Cappuccino', '', 'One-third each espresso, steamed milk froth, cinnamon or chocolate
dusting', 'One-third each espresso, steamed milk froth, cinnamon or chocolate
dusting', array['300/-']::text[], null, null, null, 60, true),
  ('drinks-coffee-007', 'drinks-coffee', 'Double Cappuccino', '', 'One-third each espresso, steamed milk froth, cinnamon or chocolate
dusting', 'One-third each espresso, steamed milk froth, cinnamon or chocolate
dusting', array['350/-']::text[], null, null, null, 70, true),
  ('drinks-coffee-008', 'drinks-coffee', 'Bailey’s Cappuccino', '', 'Single Bailey’s Cream, steamed milk & milk froth', 'Single Bailey’s Cream, steamed milk & milk froth', array['650/-']::text[], null, null, null, 80, true),
  ('drinks-coffee-009', 'drinks-coffee', 'Caramelccino/Macaroonccino', 'Cappuccino with shot of either hazelnut or caramel syrup', '', 'Cappuccino with shot of either hazelnut or caramel syrup', array['500/-']::text[], null, null, null, 90, true),
  ('drinks-coffee-010', 'drinks-coffee', 'Café Mocha', '', 'Espresso, chocolate syrup & steamed milk', 'Espresso, chocolate syrup & steamed milk', array['300/-']::text[], null, null, null, 100, true),
  ('drinks-coffee-011', 'drinks-coffee', 'Mint Mocha', '', 'Espresso, chocolate, mint syrup & steamed milk', 'Espresso, chocolate, mint syrup & steamed milk', array['400/-']::text[], null, null, null, 110, true),
  ('drinks-coffee-012', 'drinks-coffee', 'Amaretto Mocha', '', 'Chocolate syrup, single espresso, Amaretto shot & whipped cream', 'Chocolate syrup, single espresso, Amaretto shot & whipped cream', array['650/-']::text[], null, null, null, 120, true),
  ('drinks-coffee-013', 'drinks-coffee', 'Single Café Latte', '', 'Single espresso, steamed milk', 'Single espresso, steamed milk', array['300/-']::text[], null, null, null, 130, true),
  ('drinks-coffee-014', 'drinks-coffee', 'Double café latte', '', 'Double espresso with frothed milk', 'Double espresso with frothed milk', array['400/-']::text[], null, null, null, 140, true),
  ('drinks-coffee-015', 'drinks-coffee', 'Vanilla Latte', '', 'Espresso vanilla syrup, steamed milk', 'Espresso vanilla syrup, steamed milk', array['450/-']::text[], null, null, null, 150, true),
  ('drinks-coffee-016', 'drinks-coffee', 'Kahawa Spiced Latte', '', 'Single espresso, frothed milk, cinnamon & kahawa concentrate', 'Single espresso, frothed milk, cinnamon & kahawa concentrate', array['400/-']::text[], null, null, null, 160, true),
  ('drinks-coffee-017', 'drinks-coffee', 'Café au lait', '', 'Filter coffee, frothed milk', 'Filter coffee, frothed milk', array['250/-']::text[], null, null, null, 170, true),
  ('drinks-coffee-018', 'drinks-coffee', 'Irish coffee', '', 'Coffee, whiskey, brown sugar, whipped cream', 'Coffee, whiskey, brown sugar, whipped cream', array['800/-']::text[], null, null, null, 180, true),
  ('drinks-coffee-019', 'drinks-coffee', 'Americano', '', 'Single espresso, hot water', 'Single espresso, hot water', array['300/-']::text[], null, null, null, 190, true),
  ('drinks-coffee-020', 'drinks-coffee', 'Americano double', '', 'Double espresso, hot water', 'Double espresso, hot water', array['300/-']::text[], null, null, null, 200, true),
  ('drinks-coffee-021', 'drinks-coffee', 'Macchiato', '', 'Single espresso, frothed milk', 'Single espresso, frothed milk', array['300/-']::text[], null, null, null, 210, true),
  ('drinks-coffee-022', 'drinks-coffee', 'Syrups single shot', 'Choice of hazel, caramel, vanilla or mint', '', 'Choice of hazel, caramel, vanilla or mint', array['150/-']::text[], null, null, null, 220, true),
  ('drinks-coffee-023', 'drinks-coffee', 'Hot chocolate', '', '', '', array['350/-']::text[], null, null, null, 230, true),
  ('drinks-soft-drinks-001', 'drinks-soft-drinks', 'Sodas', '', '', '', array['200/-']::text[], null, null, null, 10, true),
  ('drinks-soft-drinks-002', 'drinks-soft-drinks', 'Still water - 330 ml', '', '', '', array['200/-']::text[], null, null, null, 20, true),
  ('drinks-soft-drinks-003', 'drinks-soft-drinks', 'Still water -750 ml', '', '', '', array['250/-']::text[], null, null, null, 30, true),
  ('drinks-soft-drinks-004', 'drinks-soft-drinks', 'Sparkling water - 330 ml', '', '', '', array['200/-']::text[], null, null, null, 40, true),
  ('drinks-soft-drinks-005', 'drinks-soft-drinks', 'Sparkling water - 750 ml', '', '', '', array['300/-']::text[], null, null, null, 50, true),
  ('drinks-soft-drinks-006', 'drinks-soft-drinks', 'Lime cordial', '', '', '', array['100/-']::text[], null, null, null, 60, true),
  ('drinks-soft-drinks-007', 'drinks-soft-drinks', 'KO Classic African tonic', '', '', '', array['200/-']::text[], null, null, null, 70, true),
  ('drinks-milk-milkshakes-001', 'drinks-milk-milkshakes', 'Milk per glass - 300ml', '', '', '', array['300/-']::text[], null, null, null, 10, true),
  ('drinks-milk-milkshakes-002', 'drinks-milk-milkshakes', 'Espresso shake', '', 'Vanilla ice cream, espresso and milk', 'Vanilla ice cream, espresso and milk', array['700/-']::text[], null, null, null, 20, true),
  ('drinks-milk-milkshakes-003', 'drinks-milk-milkshakes', 'Amarula shake', '', 'Vanilla ice cream, a shot of amarula cream.', 'Vanilla ice cream, a shot of amarula cream.', array['800/-']::text[], null, null, null, 30, true),
  ('drinks-milk-milkshakes-004', 'drinks-milk-milkshakes', 'Cookies & Cream', '', 'Home-made chocolate cookies, milk and vanilla ice-cream', 'Home-made chocolate cookies, milk and vanilla ice-cream', array['700/-']::text[], null, null, null, 40, true),
  ('drinks-milk-milkshakes-005', 'drinks-milk-milkshakes', 'Blueberry shake', '', 'Vanilla ice cream, Blueberries & fresh milk', 'Vanilla ice cream, Blueberries & fresh milk', array['900/-']::text[], null, null, null, 50, true),
  ('drinks-milk-milkshakes-006', 'drinks-milk-milkshakes', 'Mocha shake', '', 'Vanilla ice cream, chocolate sauce, espresso and milk', 'Vanilla ice cream, chocolate sauce, espresso and milk', array['700/-']::text[], null, null, null, 60, true),
  ('drinks-milk-milkshakes-007', 'drinks-milk-milkshakes', 'Banana shake', '', 'Banana, vanilla icecream and milk.', 'Banana, vanilla icecream and milk.', array['650/-']::text[], null, null, null, 70, true),
  ('drinks-milk-milkshakes-008', 'drinks-milk-milkshakes', 'Mango shake', '', 'Mango juice and vanilla icecream', 'Mango juice and vanilla icecream', array['650/-']::text[], null, null, null, 80, true),
  ('drinks-milk-milkshakes-009', 'drinks-milk-milkshakes', 'Chocolate', '', 'Chocolate ice cream & Fresh milk', 'Chocolate ice cream & Fresh milk', array['600/-']::text[], null, null, null, 90, true),
  ('drinks-milk-milkshakes-010', 'drinks-milk-milkshakes', 'Vanilla', '', 'Vanilla ice cream & fresh milk', 'Vanilla ice cream & fresh milk', array['600/-']::text[], null, null, null, 100, true),
  ('drinks-milk-milkshakes-011', 'drinks-milk-milkshakes', 'Strawberry', '', 'Strawberry ice cream and Fresh milk', 'Strawberry ice cream and Fresh milk', array['600/-']::text[], null, null, null, 110, true),
  ('drinks-smoothies-001', 'drinks-smoothies', 'Strawberry', '', 'strawberry fruits and vanilla yoghurt', 'strawberry fruits and vanilla yoghurt', array['600/-']::text[], null, null, null, 10, true),
  ('drinks-smoothies-002', 'drinks-smoothies', 'Green Island', '', 'Mango, avocado, banana & spinach', 'Mango, avocado, banana & spinach', array['500/-']::text[], null, null, null, 20, true),
  ('drinks-smoothies-003', 'drinks-smoothies', 'Tropical Bliss', '', 'Pineapple, mango, banana & orange', 'Pineapple, mango, banana & orange', array['600/-']::text[], null, null, null, 30, true),
  ('drinks-smoothies-004', 'drinks-smoothies', 'Mixed Berry', '', 'Vanilla yoghurt, mixed berries fruits', 'Vanilla yoghurt, mixed berries fruits', array['600/-']::text[], null, null, null, 40, true),
  ('drinks-smoothies-005', 'drinks-smoothies', 'Strawberry –Ginger', '', 'Vanilla yoghurt, Strawberries fruits, ginger powder', 'Vanilla yoghurt, Strawberries fruits, ginger powder', array['600/-']::text[], null, null, null, 50, true),
  ('drinks-smoothies-006', 'drinks-smoothies', 'Mango-Kiwi', '', 'Vanilla yoghurt, mango juice and kiwi fruit', 'Vanilla yoghurt, mango juice and kiwi fruit', array['800/-']::text[], null, null, null, 60, true),
  ('drinks-smoothies-007', 'drinks-smoothies', 'Banana', '', 'Vanilla yoghurt, banana fruit', 'Vanilla yoghurt, banana fruit', array['500/-']::text[], null, null, null, 70, true),
  ('drinks-smoothies-008', 'drinks-smoothies', 'Mango', '', 'Vanilla yoghurt, mango fruit', 'Vanilla yoghurt, mango fruit', array['450/-']::text[], null, null, null, 80, true),
  ('drinks-smoothies-009', 'drinks-smoothies', 'Tropical', '', 'Vanilla yoghurt, strawberries, banana, mango', 'Vanilla yoghurt, strawberries, banana, mango', array['600/-']::text[], null, null, null, 90, true),
  ('drinks-smoothies-010', 'drinks-smoothies', 'Red Berry & Celery', '', 'Celery sticks
Banana
Red apple
Strawberries
Mint leaves
Mango juice', 'Celery sticks
Banana
Red apple
Strawberries
Mint leaves
Mango juice', array['650/-']::text[], null, null, null, 100, true),
  ('drinks-smoothies-011', 'drinks-smoothies', 'Red Berry Chia', '', 'Chia seeds
Strawberries
Banana
Red apple
Mango juice', 'Chia seeds
Strawberries
Banana
Red apple
Mango juice', array['600/-']::text[], null, null, null, 110, true),
  ('drinks-smoothies-012', 'drinks-smoothies', 'Blueberry smoothie', '', 'Fresh blueberries with vanilla yoghurt', 'Fresh blueberries with vanilla yoghurt', array['600/-']::text[], null, null, null, 120, true),
  ('drinks-fresh-fruit-juices-001', 'drinks-fresh-fruit-juices', 'Fresh Fruit Juices', 'Choice of apple, mango, passion, tree tomato or mixed cocktail', '', 'Choice of apple, mango, passion, tree tomato or mixed cocktail', array['300/-']::text[], null, null, null, 10, true),
  ('drinks-fresh-fruit-juices-002', 'drinks-fresh-fruit-juices', 'Orange', '', '', '', array['600/-']::text[], null, null, null, 20, true),
  ('drinks-fresh-fruit-juices-003', 'drinks-fresh-fruit-juices', 'Lemon & Ginger', '', '', '', array['400/-']::text[], null, null, null, 30, true),
  ('drinks-fresh-fruit-juices-004', 'drinks-fresh-fruit-juices', 'Orange & Beetroot', '', '', '', array['500/-']::text[], null, null, null, 40, true),
  ('drinks-fresh-fruit-juices-005', 'drinks-fresh-fruit-juices', 'Mango Tango (mango & pineapple)', '', '', '', array['400/-']::text[], null, null, null, 50, true),
  ('drinks-fresh-fruit-juices-006', 'drinks-fresh-fruit-juices', 'Pineapple Mint', '', '', '', array['500/-']::text[], null, null, null, 60, true),
  ('drinks-mocktails-001', 'drinks-mocktails', 'Clarity', '', 'Apple juice & ginger ale', 'Apple juice & ginger ale', array['400/-']::text[], null, null, null, 10, true),
  ('drinks-mocktails-002', 'drinks-mocktails', 'Shirley Temple', '', 'Fresh lime juice, grenadine syrup & sprite', 'Fresh lime juice, grenadine syrup & sprite', array['400/-']::text[], null, null, null, 20, true),
  ('drinks-mocktails-003', 'drinks-mocktails', 'Virgin Mary', '', 'Tomato juice, Worcestershire sauce, horseradish, Tabasco', 'Tomato juice, Worcestershire sauce, horseradish, Tabasco', array['400/-']::text[], null, null, null, 30, true),
  ('drinks-mocktails-004', 'drinks-mocktails', 'Limeade', '', 'Lime juice & soda water', 'Lime juice & soda water', array['400/-']::text[], null, null, null, 40, true),
  ('drinks-mocktails-005', 'drinks-mocktails', 'Virgin Mojito', '', 'Lime juice, mint leaves & soda water', 'Lime juice, mint leaves & soda water', array['400/-']::text[], null, null, null, 50, true),
  ('drinks-frappes-001', 'drinks-frappes', 'Passion frappe', 'Passion juice, simple syrup blend with ice', '', 'Passion juice, simple syrup blend with ice', array['300/-']::text[], null, null, null, 10, true),
  ('drinks-frappes-002', 'drinks-frappes', 'Mango frappe', 'Mango juice, simple syrup blend with ice', '', 'Mango juice, simple syrup blend with ice', array['350/-']::text[], null, null, null, 20, true),
  ('drinks-frappes-003', 'drinks-frappes', 'Coffee frappe black', 'Espresso, blend with ice', '', 'Espresso, blend with ice', array['350/-']::text[], null, null, null, 30, true),
  ('drinks-frappes-004', 'drinks-frappes', 'Coffee frappee white', 'Espresso, milk blend with ice', '', 'Espresso, milk blend with ice', array['400/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-cocktails-001', 'alcoholicbeverages-cocktails', 'Sangria', '', 'Spanish red wine, orange juice, brandy, fresh fruit', 'Spanish red wine, orange juice, brandy, fresh fruit', array['800/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-cocktails-002', 'alcoholicbeverages-cocktails', 'Pimms cocktail', '', 'Pimms No. 1, gingerale, soda water', 'Pimms No. 1, gingerale, soda water', array['700/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-cocktails-003', 'alcoholicbeverages-cocktails', 'Mojito', '', 'Double white rum, lime, simple syrup, mint leaves, soda water', 'Double white rum, lime, simple syrup, mint leaves, soda water', array['700/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-cocktails-004', 'alcoholicbeverages-cocktails', 'Margarita', '', 'Triple sec, tequila, fresh lime juice blended with ice', 'Triple sec, tequila, fresh lime juice blended with ice', array['700/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-cocktails-005', 'alcoholicbeverages-cocktails', 'Classic martini', '', 'Single vodka or gin, on the rocks or shaken, dry Vermouth', 'Single vodka or gin, on the rocks or shaken, dry Vermouth', array['700/-']::text[], null, null, null, 50, true),
  ('alcoholicbeverages-cocktails-006', 'alcoholicbeverages-cocktails', 'Bloody Mary', '', 'Vodka, Worcestershire sauce, horseradish, Tabasco', 'Vodka, Worcestershire sauce, horseradish, Tabasco', array['700/-']::text[], null, null, null, 60, true),
  ('alcoholicbeverages-cocktails-007', 'alcoholicbeverages-cocktails', 'Mimosa', '', 'Orange juice, sparkling wine', 'Orange juice, sparkling wine', array['700/-']::text[], null, null, null, 70, true),
  ('alcoholicbeverages-cocktails-008', 'alcoholicbeverages-cocktails', 'Caipirina', '', 'Vodka, lime juice, brown sugar, honey', 'Vodka, lime juice, brown sugar, honey', array['600/-']::text[], null, null, null, 80, true),
  ('alcoholicbeverages-cocktails-009', 'alcoholicbeverages-cocktails', 'Moscow Mule', '', 'Vodka, lime juice, sugar syrup, ginger beer', 'Vodka, lime juice, sugar syrup, ginger beer', array['650/-']::text[], null, null, null, 90, true),
  ('alcoholicbeverages-cocktails-010', 'alcoholicbeverages-cocktails', 'Tequila sunrise', '', 'Tequila, orange juice, grenadine syrup', 'Tequila, orange juice, grenadine syrup', array['800/-']::text[], null, null, null, 100, true),
  ('alcoholicbeverages-cocktails-011', 'alcoholicbeverages-cocktails', 'Passion Mojito', '', 'White rum, lime, simple syrup, mint, passion juice', 'White rum, lime, simple syrup, mint, passion juice', array['700/-']::text[], null, null, null, 110, true),
  ('alcoholicbeverages-cocktails-012', 'alcoholicbeverages-cocktails', 'Sweet Manhattan', '', 'Bourbon whisky, Martini Rosso, garnish with lemon twist', 'Bourbon whisky, Martini Rosso, garnish with lemon twist', array['800/-']::text[], null, null, null, 120, true),
  ('alcoholicbeverages-cocktails-013', 'alcoholicbeverages-cocktails', 'Amanyara Mojito', '', 'White rum, lime juice, simple syrup, mint leaves and prosecco', 'White rum, lime juice, simple syrup, mint leaves and prosecco', array['700/-']::text[], null, null, null, 130, true),
  ('alcoholicbeverages-cocktails-014', 'alcoholicbeverages-cocktails', 'Pomegranate Margartia', '', 'Tequila, pomegranate juice, lime juice and simple syrup.', 'Tequila, pomegranate juice, lime juice and simple syrup.', array['800/-']::text[], null, null, null, 140, true),
  ('alcoholicbeverages-cocktails-015', 'alcoholicbeverages-cocktails', 'Royal tea', '', 'Gin, earl grey tea, lime juice & simple syrup.', 'Gin, earl grey tea, lime juice & simple syrup.', array['700/-']::text[], null, null, null, 150, true),
  ('alcoholicbeverages-aperitifs-001', 'alcoholicbeverages-aperitifs', 'Pimms', '', '', '', array['350/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-aperitifs-002', 'alcoholicbeverages-aperitifs', 'Campari', '', '', '', array['350/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-aperitifs-003', 'alcoholicbeverages-aperitifs', 'Martini Rosso, Martini Bianco, Martini Dry (Vermouth)', '', '', '', array['300/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-aperitifs-004', 'alcoholicbeverages-aperitifs', 'Captain Morgan Rum', '', '', '', array['350/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-aperitifs-005', 'alcoholicbeverages-aperitifs', 'Myers Rum', '', '', '', array['400/-']::text[], null, null, null, 50, true),
  ('alcoholicbeverages-aperitifs-006', 'alcoholicbeverages-aperitifs', 'Bacardi Rum', '', '', '', array['400/-']::text[], null, null, null, 60, true),
  ('alcoholicbeverages-aperitifs-007', 'alcoholicbeverages-aperitifs', 'Camino Gold or Silver Tequila', '', '', '', array['350/-']::text[], null, null, null, 70, true),
  ('alcoholicbeverages-aperitifs-008', 'alcoholicbeverages-aperitifs', 'Jose Cuervo Gold Tequila', '', '', '', array['400/-']::text[], null, null, null, 80, true),
  ('alcoholicbeverages-aperitifs-009', 'alcoholicbeverages-aperitifs', 'Tequila Patron', '', '', '', array['600/-']::text[], null, null, null, 90, true),
  ('alcoholicbeverages-aperitifs-010', 'alcoholicbeverages-aperitifs', 'Fernet Branca', 'per tot', '', 'per tot', array['400/-']::text[], null, null, null, 100, true),
  ('alcoholicbeverages-aperitifs-011', 'alcoholicbeverages-aperitifs', 'Apperol', 'per tot', '', 'per tot', array['400/-']::text[], null, null, null, 110, true),
  ('alcoholicbeverages-cognacs-brandy-001', 'alcoholicbeverages-cognacs-brandy', 'Rémy Martin', 'per tot', '', 'per tot', array['700/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-cognacs-brandy-002', 'alcoholicbeverages-cognacs-brandy', 'Hennessy', '', '', '', array['600/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-cognacs-brandy-003', 'alcoholicbeverages-cognacs-brandy', 'Viceroy', 'per tot', '', 'per tot', array['300/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-whiskies-001', 'alcoholicbeverages-whiskies', 'Canadian Club', 'per tot', '', 'per tot', array['450/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-whiskies-002', 'alcoholicbeverages-whiskies', 'Famous Grouse', 'per tot', '', 'per tot', array['350/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-whiskies-003', 'alcoholicbeverages-whiskies', 'Glenfiddich 12yrs', 'per tot', '', 'per tot', array['650/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-whiskies-004', 'alcoholicbeverages-whiskies', 'Glenfiddich 15yrs', 'per tot', '', 'per tot', array['750/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-whiskies-005', 'alcoholicbeverages-whiskies', 'Glenfiddich 18yrs', 'per tot', '', 'per tot', array['850/-']::text[], null, null, null, 50, true),
  ('alcoholicbeverages-whiskies-006', 'alcoholicbeverages-whiskies', 'Glenlivet 12yrs', 'per tot', '', 'per tot', array['600/-']::text[], null, null, null, 60, true),
  ('alcoholicbeverages-whiskies-007', 'alcoholicbeverages-whiskies', 'Glenlivet 15yrs', 'per tot', '', 'per tot', array['700/-']::text[], null, null, null, 70, true),
  ('alcoholicbeverages-whiskies-008', 'alcoholicbeverages-whiskies', 'Glenmorangie', 'per tot', '', 'per tot', array['600/-']::text[], null, null, null, 80, true),
  ('alcoholicbeverages-whiskies-009', 'alcoholicbeverages-whiskies', 'Jack Daniel’s', 'per tot', '', 'per tot', array['450/-']::text[], null, null, null, 90, true),
  ('alcoholicbeverages-whiskies-010', 'alcoholicbeverages-whiskies', 'Jameson Irish Whisky', 'per tot', '', 'per tot', array['400/-']::text[], null, null, null, 100, true),
  ('alcoholicbeverages-whiskies-011', 'alcoholicbeverages-whiskies', 'Jim Beam', '', '', '', array['400/-']::text[], null, null, null, 110, true),
  ('alcoholicbeverages-whiskies-012', 'alcoholicbeverages-whiskies', 'Johnny Walker Red Label', 'per tot', '', 'per tot', array['350/-']::text[], null, null, null, 120, true),
  ('alcoholicbeverages-whiskies-013', 'alcoholicbeverages-whiskies', 'Johnny Walker Black Label', 'per tot', '', 'per tot', array['550/-']::text[], null, null, null, 130, true),
  ('alcoholicbeverages-whiskies-014', 'alcoholicbeverages-whiskies', 'Macallan Single Malt', '', '', '', array['700/-']::text[], null, null, null, 140, true),
  ('alcoholicbeverages-whiskies-015', 'alcoholicbeverages-whiskies', 'Singleton Single Malt', '', '', '', array['600/-']::text[], null, null, null, 150, true),
  ('alcoholicbeverages-vodka-001', 'alcoholicbeverages-vodka', 'Smirnoff', 'per tot', '', 'per tot', array['300/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-vodka-002', 'alcoholicbeverages-vodka', 'Absolut', '', '', '', array['350/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-vodka-003', 'alcoholicbeverages-vodka', 'Absolut Vanilla', 'per tot', '', 'per tot', array['400/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-vodka-004', 'alcoholicbeverages-vodka', 'Imperial', '', '', '', array['400/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-vodka-005', 'alcoholicbeverages-vodka', 'Grey goose', 'per tot', '', 'per tot', array['450/-']::text[], null, null, null, 50, true),
  ('alcoholicbeverages-vodka-006', 'alcoholicbeverages-vodka', 'Tito''s Handmade', 'per tot', '', 'per tot', array['400/-']::text[], null, null, null, 60, true),
  ('alcoholicbeverages-vodka-007', 'alcoholicbeverages-vodka', 'Beluga', 'per tot', '', 'per tot', array['450/-']::text[], null, null, null, 70, true),
  ('alcoholicbeverages-gin-001', 'alcoholicbeverages-gin', 'Tanqueray', '', '', '', array['400/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-gin-002', 'alcoholicbeverages-gin', 'Hendrick’s', '', '', '', array['400/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-gin-003', 'alcoholicbeverages-gin', 'Bombay Sapphire', '', '', '', array['350/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-gin-004', 'alcoholicbeverages-gin', 'Gordon’s', '', '', '', array['350/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-liqueurs-001', 'alcoholicbeverages-liqueurs', 'Cointreau', '', '', '', array['400/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-liqueurs-002', 'alcoholicbeverages-liqueurs', 'Amaretto', '', '', '', array['400/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-liqueurs-003', 'alcoholicbeverages-liqueurs', 'Drambuie', '', '', '', array['400/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-liqueurs-004', 'alcoholicbeverages-liqueurs', 'Bailey’s Cream', '', '', '', array['400/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-liqueurs-005', 'alcoholicbeverages-liqueurs', 'Kahlua', '', '', '', array['400/-']::text[], null, null, null, 50, true),
  ('alcoholicbeverages-liqueurs-006', 'alcoholicbeverages-liqueurs', 'Grand Manier', '', '', '', array['400/-']::text[], null, null, null, 60, true),
  ('alcoholicbeverages-liqueurs-007', 'alcoholicbeverages-liqueurs', 'Southern Comfort', '', '', '', array['350/-']::text[], null, null, null, 70, true),
  ('alcoholicbeverages-liqueurs-008', 'alcoholicbeverages-liqueurs', 'Fernet Branca', '', '', '', array['400/-']::text[], null, null, null, 80, true),
  ('alcoholicbeverages-liqueurs-009', 'alcoholicbeverages-liqueurs', 'Malibu', '', '', '', array['300/-']::text[], null, null, null, 90, true),
  ('alcoholicbeverages-liqueurs-010', 'alcoholicbeverages-liqueurs', 'Jagermeister', '', '', '', array['400/-']::text[], null, null, null, 100, true),
  ('alcoholicbeverages-red-wine-001', 'alcoholicbeverages-red-wine', 'House red (Italy) by the glass only', 'Servings by glass, 150ml', '', 'Servings by glass, 150ml', array['650/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-red-wine-002', 'alcoholicbeverages-red-wine', 'Mandrarossa Nero D’Avola (Italy) by bottle', 'Servings by glass, 150ml 850/-', '', 'Servings by glass, 150ml 850/-', array['4,000/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-red-wine-003', 'alcoholicbeverages-red-wine', 'Valpolicella Ripassa (Italy) by bottle', 'Sold by the bottle only.', '', 'Sold by the bottle only.', array['9,000/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-red-wine-004', 'alcoholicbeverages-red-wine', 'Mandrarosa Syrah (Italy)', 'Servings by glass, 150ml 800/-', '', 'Servings by glass, 150ml 800/-', array['4000/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-red-wine-005', 'alcoholicbeverages-red-wine', 'Bottega Vinai Carbs (Italy)', 'Servings by glass, 150ml 1,000/-', '', 'Servings by glass, 150ml 1,000/-', array['5,000']::text[], null, null, null, 50, true),
  ('alcoholicbeverages-red-wine-006', 'alcoholicbeverages-red-wine', 'Planeta Merlot (Italy)', 'Sold by the bottle only.', '', 'Sold by the bottle only.', array['8,000/-']::text[], null, null, null, 60, true),
  ('alcoholicbeverages-red-wine-007', 'alcoholicbeverages-red-wine', 'Valpolicella superior (Italy)', 'By bottle only', '', 'By bottle only', array['3,800/-']::text[], null, null, null, 70, true),
  ('alcoholicbeverages-red-wine-008', 'alcoholicbeverages-red-wine', 'La Sagreta', 'Servings by glass, 150ml 800/-', '', 'Servings by glass, 150ml 800/-', array['4,000/-']::text[], null, null, null, 80, true),
  ('alcoholicbeverages-rose-001', 'alcoholicbeverages-rose', 'San Vigilio pinot grigio blush (Italy)', 'Servings by glass, 150ml 700/-', '', 'Servings by glass, 150ml 700/-', array['3,500/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-white-wine-001', 'alcoholicbeverages-white-wine', 'House white (Italy) by glass only', 'Servings by glass only', '', 'Servings by glass only', array['650/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-white-wine-002', 'alcoholicbeverages-white-wine', 'Spier Chardonnay (South Africa) by glass', '', '', '', array['650/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-white-wine-003', 'alcoholicbeverages-white-wine', 'Spier Chardonnay (South Africa) by bottle', '', '', '', array['3,000/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-white-wine-004', 'alcoholicbeverages-white-wine', 'Leleshwa (Kenya) by glass', '', '', '', array['550/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-white-wine-005', 'alcoholicbeverages-white-wine', 'Leleshwa (Kenya) by bottle', '', '', '', array['2,500/-']::text[], null, null, null, 50, true),
  ('alcoholicbeverages-white-wine-006', 'alcoholicbeverages-white-wine', 'Bottega Vinai Sauvignon (Italy) by glass', '', '', '', array['1,000/-']::text[], null, null, null, 60, true),
  ('alcoholicbeverages-white-wine-007', 'alcoholicbeverages-white-wine', 'Bottega Vinai Sauvignon (Italy) by bottle', '', '', '', array['5,000/-']::text[], null, null, null, 70, true),
  ('alcoholicbeverages-white-wine-008', 'alcoholicbeverages-white-wine', 'Mastri (Italy) by bottle', '', '', '', array['3,500/-']::text[], null, null, null, 80, true),
  ('alcoholicbeverages-white-wine-009', 'alcoholicbeverages-white-wine', 'Mastri (Italy) by glass', '', '', '', array['750/-']::text[], null, null, null, 90, true),
  ('alcoholicbeverages-white-wine-010', 'alcoholicbeverages-white-wine', 'Settasoli Chardonnay by bottle', '', '', '', array['3,500/-']::text[], null, null, null, 100, true),
  ('alcoholicbeverages-white-wine-011', 'alcoholicbeverages-white-wine', 'Settasoli chardonnay by glass', '', '', '', array['750/-']::text[], null, null, null, 110, true),
  ('alcoholicbeverages-champagne-sparkling-wines-prosecco-001', 'alcoholicbeverages-champagne-sparkling-wines-prosecco', 'Prosecco – Cavit – by the glass only', '', '', '', array['850/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-champagne-sparkling-wines-prosecco-002', 'alcoholicbeverages-champagne-sparkling-wines-prosecco', 'Prosecco- Cavit (Italy) by bottle', '', '', '', array['4,500/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-champagne-sparkling-wines-prosecco-003', 'alcoholicbeverages-champagne-sparkling-wines-prosecco', 'Prosecco – Bepin D’Eto (Italy) by bottle only', '', '', '', array['8,000/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-champagne-sparkling-wines-prosecco-004', 'alcoholicbeverages-champagne-sparkling-wines-prosecco', 'Moet Chandon', 'by bottle only', '', 'by bottle only', array['18,000/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-beer-001', 'alcoholicbeverages-beer', 'Local beer', 'Tusker, Tusker light, Tusker Malt, Guinness, White Cap, White Cap Light, Pilsner.', '', 'Tusker, Tusker light, Tusker Malt, Guinness, White Cap, White Cap Light, Pilsner.', array['400/-']::text[], null, null, null, 10, true),
  ('alcoholicbeverages-beer-002', 'alcoholicbeverages-beer', 'West coast IPA', 'The American classic, 500ml strong beer.', '', 'The American classic, 500ml strong beer.', array['600/-']::text[], null, null, null, 20, true),
  ('alcoholicbeverages-beer-003', 'alcoholicbeverages-beer', 'American Pale Ale', 'The American classic, medium beer', '', 'The American classic, medium beer', array['600/-']::text[], null, null, null, 30, true),
  ('alcoholicbeverages-beer-004', 'alcoholicbeverages-beer', 'Imported beer', 'Heineken, Corona Extra', '', 'Heineken, Corona Extra', array['450/-']::text[], null, null, null, 40, true),
  ('alcoholicbeverages-beer-005', 'alcoholicbeverages-beer', 'Craft beer', 'Bilashaka', '', 'Bilashaka', array['450/-']::text[], null, null, null, 50, true),
  ('alcoholicbeverages-beer-006', 'alcoholicbeverages-beer', 'Cider', 'KO pineapple & mint, KO mango & ginger, KO passion fruit & lime, KO lime & ginger', '', 'KO pineapple & mint, KO mango & ginger, KO passion fruit & lime, KO lime & ginger', array['400/-']::text[], null, null, null, 60, true),
  ('cigarettes-cigarettes-001', 'cigarettes-cigarettes', 'Dunhill Switch', '', '', '', array['600/-']::text[], null, null, null, 10, true),
  ('cigarettes-cigarettes-002', 'cigarettes-cigarettes', 'Embassy Lights', '', '', '', array['600/-']::text[], null, null, null, 20, true),
  ('cigarettes-cigarettes-003', 'cigarettes-cigarettes', 'Embassy Kings', '', '', '', array['600/-']::text[], null, null, null, 30, true)
on conflict (id) do nothing;

insert into public.rc_special_weeks (id, valid_from, valid_to, status) values
  ('20261219-0000-4000-8000-000000000001', '2026-12-19', '2026-12-25', 'published')
on conflict (id) do nothing;

insert into public.rc_special_items (id, week_id, category_id, name, description, ingredients, source_description, prices, allergens, may_contain_allergens, dietary_tags, sort_order, active) values
  ('special-1902053135', '20261219-0000-4000-8000-000000000001', 'special-breakfast', 'Egg Benedict, avocado on Hash Brown (V)', 'With vegetables or salad', '', 'With vegetables or salad', array['1,500/-']::text[], null, null, null, 10, true),
  ('special-1519895947', '20261219-0000-4000-8000-000000000001', 'special-soup-starters', 'Roasted Tomato & Basil Soup', '', '', '', array['750/-']::text[], null, null, null, 10, true),
  ('special-1840149476', '20261219-0000-4000-8000-000000000001', 'special-light-lunch-main-course', 'Gnocchi with Pesto & Bacon', '', '', '', array['1,700/-']::text[], null, null, null, 10, true),
  ('special-1216052149', '20261219-0000-4000-8000-000000000001', 'special-light-lunch-main-course', 'Satay Chicken Wrap', '', 'Red cabbage, carrots, wrap, avocado, chips or salad', 'Red cabbage, carrots, wrap, avocado, chips or salad', array['1,600/-']::text[], null, null, null, 20, true),
  ('special-1716114854', '20261219-0000-4000-8000-000000000001', 'special-light-lunch-main-course', 'Aubergine & Halloumi Curry', 'Served with spinach and onion rice', '', 'Served with spinach and onion rice', array['1,400/-']::text[], null, null, null, 30, true),
  ('special-1532884805', '20261219-0000-4000-8000-000000000001', 'special-light-lunch-main-course', 'Caramelized Onion, Smashed Burger Quesadilla', '', 'With cheddar cheese, Russian mayo, guacamole, salsa & sour cream', 'With cheddar cheese, Russian mayo, guacamole, salsa & sour cream', array['1,650/-']::text[], null, null, null, 40, true),
  ('special-1850715105', '20261219-0000-4000-8000-000000000001', 'special-light-lunch-main-course', 'Grilled Ribeye Steak', 'Served with chips, glazed carrots and a choice of bearnaise or pepper sauce', '', 'Served with chips, glazed carrots and a choice of bearnaise or pepper sauce', array['3,700/-']::text[], null, null, null, 50, true),
  ('special-1381373050', '20261219-0000-4000-8000-000000000001', 'special-dessert', 'Sticky Toffee Pudding', 'With a scoop of vanilla ice-cream', '', 'With a scoop of vanilla ice-cream', array['900/-']::text[], null, null, null, 10, true)
on conflict (id) do nothing;

insert into public.rc_seed_history(name) values ('menu-import-v009');
end if;
end;
$seed$;

commit;

-- Verify counts immediately after the first import (5, 36, 263, 1, 8):
select (select count(*) from public.rc_menu_sections) as sections,
       (select count(*) from public.rc_menu_categories) as categories,
       (select count(*) from public.rc_menu_items) as menu_items,
       (select count(*) from public.rc_special_weeks) as special_weeks,
       (select count(*) from public.rc_special_items) as specials;
