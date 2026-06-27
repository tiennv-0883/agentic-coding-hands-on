-- Migration: 0012_signature_creator_award
--
-- Purpose:
--   Add the "Signature 2025 - Creator" award (a new category) which, unlike the
--   other awards, has TWO prize tiers (individual + team). Introduces a nullable
--   `prizes` jsonb column = array of { value, note }. Awards with a single prize
--   keep using `prize_value`; the Award Detail screen derives prize rows from
--   `prizes` when present, else falls back to `prize_value`.
--   No name-plate asset for signature_2025_creator → badge text fallback.
--
-- Apply instructions:
--   Run via `supabase db push` or the Supabase SQL editor / psql.
--   Script is idempotent — ADD COLUMN IF NOT EXISTS + INSERT guarded by NOT EXISTS.

alter table public.awards add column if not exists prizes jsonb;

insert into public.awards
  (name, image_key, description, quantity, quantity_unit, prizes, sort_order)
select
  'Signature 2025 - Creator',
  'signature_2025_creator',
  'Giải thưởng Signature vinh danh cá nhân hoặc tập thể thể hiện tinh thần đặc trưng mà Sun* hướng tới trong từng thời kỳ. Trong năm 2025, giải thưởng Signature vinh danh Creator - cá nhân/tập thể mang tư duy chủ động và nhạy bén, luôn nhìn thấy cơ hội trong thách thức và tiên phong trong hành động. Họ là những người nhạy bén với vấn đề, nhanh chóng nhận diện và đưa ra những giải pháp thực tiễn, mang lại giá trị rõ rệt cho dự án, khách hàng hoặc tổ chức. Với tư duy kiến tạo và tinh thần "Creator" đặc trưng của Sun*, họ không chỉ phản ứng tích cực trước sự thay đổi mà còn chủ động tạo ra cải tiến, góp phần định hình chuẩn mực mới cho cách mà người Sun* tạo giá trị.',
  1,
  'Cá nhân hoặc tập thể',
  '[{"value":"5.000.000 VNĐ","note":"cho giải cá nhân"},{"value":"8.000.000 VNĐ","note":"cho giải tập thể"}]'::jsonb,
  5
where not exists (
  select 1 from public.awards where image_key = 'signature_2025_creator'
);
