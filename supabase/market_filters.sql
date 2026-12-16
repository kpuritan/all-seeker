-- 1318 통합자료 마켓 필터용 칸 추가 (여러 번 실행해도 안전)
alter table public.products add column if not exists category text;  -- '내신기출' | 'EBS' | null(일반)
alter table public.products add column if not exists region   text;  -- 지역
alter table public.products add column if not exists school   text;  -- 학교
alter table public.products add column if not exists ebs_book text;  -- '수능특강' | '수능완성'
alter table public.products add column if not exists ebs_part text;  -- '화법과 언어' | '문학' | '독서'
alter table public.products add column if not exists semester text;  -- '1학기' | '2학기'
alter table public.products add column if not exists unit     text;  -- '1단원' | 'Lesson 1' 등
