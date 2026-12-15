-- ============================================================
-- 1318내신닷컴: 주문 / 구매 내역 / 구매자 전용 다운로드 권한
-- Supabase > SQL Editor 에서 전체를 붙여넣고 Run 하세요. (여러 번 실행해도 안전합니다)
-- ※ products.sql 을 먼저 실행한 뒤에 실행하세요.
--
-- 지금은 결제(PG) 연동 전이라, 주문/구매 기록은 '관리자만' 만들 수 있습니다. (테스트 구매용)
-- 결제 연동 후에는 서버(Edge Function)가 결제 검증 뒤에 기록을 만들게 됩니다.
-- ============================================================

-- 1) 주문
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  total_amount integer not null check (total_amount >= 0),
  status text not null default 'paid',
  payment_method text not null default 'test',
  created_at timestamptz not null default now()
);

-- 2) 주문 상세
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id) on delete restrict,
  price integer not null check (price >= 0)
);

-- 3) 구매 내역 (= 내 자료 보관함). 같은 자료를 두 번 사지 않도록 (user_id, product_id) 유일
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id) on delete restrict,
  order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.purchases enable row level security;

-- 본인 것만 조회 (관리자는 전체)
drop policy if exists "orders_select" on public.orders;
create policy "orders_select" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "orders_admin_insert" on public.orders;
create policy "orders_admin_insert" on public.orders
  for insert with check (public.is_admin() and user_id = auth.uid());

drop policy if exists "order_items_select" on public.order_items;
create policy "order_items_select" on public.order_items
  for select using (
    exists (select 1 from public.orders o
            where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
  );

drop policy if exists "order_items_admin_insert" on public.order_items;
create policy "order_items_admin_insert" on public.order_items
  for insert with check (public.is_admin());

drop policy if exists "purchases_select" on public.purchases;
create policy "purchases_select" on public.purchases
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "purchases_admin_insert" on public.purchases;
create policy "purchases_admin_insert" on public.purchases
  for insert with check (public.is_admin() and user_id = auth.uid());

grant select, insert on public.orders, public.order_items, public.purchases to authenticated;

-- 4) 구매자/관리자만 다운로드 가능한지 확인하는 함수
create or replace function public.can_download(p_path text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.is_admin() or exists (
    select 1
    from public.product_files f
    join public.purchases p on p.product_id = f.product_id
    where f.file_path = p_path and p.user_id = auth.uid()
  );
$$;
grant execute on function public.can_download(text) to authenticated;

-- 5) 구매한 자료의 파일 경로 조회 (구매자/관리자만 결과가 나옴)
create or replace function public.get_download_path(p_product_id text)
returns table (file_path text, file_name text)
language sql
security definer
set search_path = public
stable
as $$
  select f.file_path, f.file_name
  from public.product_files f
  where f.product_id = p_product_id
    and (
      public.is_admin()
      or exists (
        select 1 from public.purchases p
        where p.product_id = f.product_id and p.user_id = auth.uid()
      )
    );
$$;
grant execute on function public.get_download_path(text) to authenticated;

-- 6) 구매자가 비공개 저장소(materials)의 '자기가 산 파일'만 받을 수 있게 허용
drop policy if exists "materials_buyer_read" on storage.objects;
create policy "materials_buyer_read" on storage.objects
  for select using (bucket_id = 'materials' and public.can_download(name));
