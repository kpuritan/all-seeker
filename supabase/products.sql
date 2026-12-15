-- ============================================================
-- 1318내신닷컴: 자료(products) / 리뷰(reviews) / 파일 저장소
-- Supabase > SQL Editor 에서 전체를 붙여넣고 Run 하세요. (여러 번 실행해도 안전합니다)
-- ============================================================

-- 0) 관리자 판별 함수 (profiles.role = 'admin')
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- 프로필 조회 권한 (로그인 사용자가 본인 줄만 읽음)
grant usage on schema public to anon, authenticated;
grant select on public.profiles to authenticated;

-- 1) 자료 테이블 (누구나 '공개된 자료'를 볼 수 있음 / 쓰기는 관리자만)
create table if not exists public.products (
  id text primary key default ('p_' || substr(md5(random()::text || clock_timestamp()::text), 1, 10)),
  title text not null,
  grade text not null,
  subject text not null,
  publisher text,
  area text,
  price integer not null check (price >= 0),
  original_price integer check (original_price >= 0),
  format text not null default 'PDF' check (format in ('PDF', 'HWP')),
  pages integer not null default 0,
  thumbnail text,
  tags text[] not null default '{}',
  description text,
  table_of_contents jsonb not null default '[]'::jsonb,
  sample_preview jsonb not null default '[]'::jsonb,
  author_name text not null default '1318내신닷컴',
  is_published boolean not null default true,
  is_popular boolean not null default false,
  is_recommended boolean not null default false,
  downloads integer not null default 0,
  rating numeric(3, 2) not null default 0,
  review_count integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "products_select" on public.products;
create policy "products_select" on public.products
  for select using (is_published = true or public.is_admin());

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert" on public.products
  for insert with check (public.is_admin());

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update" on public.products
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete" on public.products
  for delete using (public.is_admin());

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

-- 2) 판매 파일 원본 경로 (관리자만 접근: 일반 회원/방문자는 경로조차 볼 수 없음)
create table if not exists public.product_files (
  product_id text primary key references public.products(id) on delete cascade,
  file_path text not null,
  file_name text
);

alter table public.product_files enable row level security;

drop policy if exists "product_files_admin_all" on public.product_files;
create policy "product_files_admin_all" on public.product_files
  for all using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.product_files to authenticated;

-- 3) 리뷰 테이블 (누구나 읽기 / 쓰기는 지금은 관리자만)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  author_name text not null,
  role_label text,
  rating integer not null check (rating between 1 and 5),
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

drop policy if exists "reviews_select" on public.reviews;
create policy "reviews_select" on public.reviews
  for select using (true);

drop policy if exists "reviews_admin_write" on public.reviews;
create policy "reviews_admin_write" on public.reviews
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;

-- 4) 파일 저장소
--  previews : 표지/미리보기 이미지 (공개 읽기)
--  materials: 판매하는 PDF/HWP 원본 (비공개, 관리자만)
insert into storage.buckets (id, name, public)
values ('previews', 'previews', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('materials', 'materials', false)
on conflict (id) do nothing;

drop policy if exists "previews_public_read" on storage.objects;
create policy "previews_public_read" on storage.objects
  for select using (bucket_id = 'previews');

drop policy if exists "previews_admin_write" on storage.objects;
create policy "previews_admin_write" on storage.objects
  for all using (bucket_id = 'previews' and public.is_admin())
  with check (bucket_id = 'previews' and public.is_admin());

drop policy if exists "materials_admin_all" on storage.objects;
create policy "materials_admin_all" on storage.objects
  for all using (bucket_id = 'materials' and public.is_admin())
  with check (bucket_id = 'materials' and public.is_admin());
