-- ============================================================
-- 1318내신닷컴 문제은행 관리자 그림 업로드 · 문항 수정 RLS 정책
-- (선택 실행: 미실행 시에도 웹 앱이 previews 버킷으로 자동 폴백하여 즉시 작동합니다)
-- Supabase > SQL Editor에서 실행하면 question-images 버킷에 직접 업로드됩니다.
-- ============================================================

-- 1) question-images 버킷 관리자 쓰기 허용 (읽기는 public)
drop policy if exists "question_images_public_read" on storage.objects;
create policy "question_images_public_read" on storage.objects
  for select using (bucket_id = 'question-images');

drop policy if exists "question_images_admin_write" on storage.objects;
create policy "question_images_admin_write" on storage.objects
  for all using (bucket_id = 'question-images' and public.is_admin())
  with check (bucket_id = 'question-images' and public.is_admin());

-- 2) questions 테이블 관리자 수정/등록/삭제 정책을 public.is_admin() 기준으로 일원화
drop policy if exists "Admins can insert questions" on public.questions;
create policy "Admins can insert questions" on public.questions
  for insert with check (public.is_admin());

drop policy if exists "Admins can update questions" on public.questions;
create policy "Admins can update questions" on public.questions
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete questions" on public.questions;
create policy "Admins can delete questions" on public.questions
  for delete using (public.is_admin());
