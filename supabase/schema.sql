-- Supabase SQL Editor 에서 한 번 실행하세요.
-- 회원 프로필 테이블: 가입 시 이름/역할(student, teacher)을 저장합니다.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 본인 프로필만 조회 가능
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

-- 가입 시 자동으로 프로필 생성
-- 주의: 역할은 'student' 또는 'teacher'만 허용합니다. admin 은 DB에서 직접 지정하세요.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    case when new.raw_user_meta_data->>'role' = 'teacher' then 'teacher' else 'student' end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
