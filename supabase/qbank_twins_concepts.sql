-- ============================================================
-- 1318내신닷컴 문제은행 고도화 마이그레이션
-- - 학교 기출(source_type='학교기출') + 쌍둥이 변형(source_type='쌍둥이변형', twin_index=1~3)
-- - 문항별 오답 피하기(avoid_tip) & 핵심 개념 인포그래픽 카드(concept_card)
-- Supabase SQL Editor에서 그대로 실행하세요. (기존 데이터 안전 보존)
-- ============================================================

alter table public.questions
  add column if not exists source_type text default '학교기출',
  add column if not exists parent_question_id uuid references public.questions(id) on delete set null,
  add column if not exists twin_index integer default 0,
  add column if not exists school_name text,
  add column if not exists exam_year integer,
  add column if not exists semester text,
  add column if not exists sub_unit text,
  add column if not exists concept_tag text,
  add column if not exists avoid_tip text,
  add column if not exists concept_card jsonb;

create index if not exists idx_questions_source_type on public.questions (source_type);
create index if not exists idx_questions_parent_id on public.questions (parent_question_id);
create index if not exists idx_questions_subject_unit on public.questions (subject, unit);
create index if not exists idx_questions_sub_unit on public.questions (sub_unit);

-- 관리자 수정/삭제 정책 (중복 방지용 drop 후 생성)
drop policy if exists "Admins can update questions" on public.questions;
create policy "Admins can update questions"
  on public.questions for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

drop policy if exists "Admins can delete questions" on public.questions;
create policy "Admins can delete questions"
  on public.questions for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );
