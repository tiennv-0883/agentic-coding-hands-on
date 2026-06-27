-- Migration: 0008_awards_detail_fields
--
-- Purpose:
--   Extend the awards table with the fields the Award Detail screen needs:
--   quantity (number of prizes), quantity_unit (e.g. "Cá nhân"), and
--   prize_value (pre-formatted money string, e.g. "7.000.000 VNĐ").
--   Also set the full Top Talent detail content. Other awards keep NULL
--   quantity/prize until their official values are provided (UI shows a
--   placeholder for null values).
--
-- Apply instructions:
--   Run via `supabase db push` or the Supabase SQL editor / psql.
--   Script is idempotent — safe to run multiple times.

alter table public.awards add column if not exists quantity      int;
alter table public.awards add column if not exists quantity_unit  text;
alter table public.awards add column if not exists prize_value    text;

-- Top Talent — exact values + full description from the design.
update public.awards
set
  quantity = 10,
  quantity_unit = 'Cá nhân',
  prize_value = '7.000.000 VNĐ',
  description = 'Giải thưởng Top Talent vinh danh những cá nhân xuất sắc toàn diện – những người không ngừng khẳng định năng lực chuyên môn vững vàng, hiệu suất công việc vượt trội, luôn mang lại giá trị vượt kỳ vọng, được đánh giá cao bởi khách hàng và đồng đội. Với tinh thần sẵn sàng nhận mọi nhiệm vụ tổ chức giao phó, họ luôn là nguồn cảm hứng, thúc đẩy động lực và tạo ảnh hưởng tích cực đến cả tập thể.'
where image_key = 'top_talent';
