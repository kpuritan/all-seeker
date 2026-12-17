-- 1318내신닷컴 문제은행 문항 테이블
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  grade text not null,
  course text,
  publisher text,
  unit text,
  passage text,
  level text not null default '중',
  type text not null default '객관식',
  stem text not null,
  choices jsonb default '[]'::jsonb,
  answer text,
  explanation text,
  source_file text,
  created_at timestamptz default now()
);

alter table public.questions enable row level security;

create policy "Anyone can read questions"
  on public.questions for select
  using (true);

create policy "Admins can insert questions"
  on public.questions for insert
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );
