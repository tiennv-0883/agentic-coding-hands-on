-- Migration: 0013_mvp_award
--
-- Purpose:
--   Add the "MVP (Most Valuable Person)" award (a new category). Single prize,
--   but with a specific note ("cho giải cá nhân"), so it uses the `prizes` jsonb
--   array (one tier) introduced in 0012 rather than `prize_value` + default note.
--   prize_value is left NULL — the prizes jsonb carries the custom note (0012 pattern).
--   No name-plate asset for mvp → badge text fallback.
--
-- Apply instructions:
--   Run via `supabase db push` or the Supabase SQL editor / psql.
--   Script is idempotent — INSERT guarded by NOT EXISTS on image_key.

insert into public.awards
  (name, image_key, description, quantity, quantity_unit, prizes, sort_order)
select
  'MVP (Most Valuable Person)',
  'mvp',
  'Giải thưởng MVP vinh danh cá nhân xuất sắc nhất năm – gương mặt tiêu biểu đại diện cho toàn bộ tập thể Sun*. Họ là người đã thể hiện năng lực vượt trội, tinh thần cống hiến bền bỉ, và tầm ảnh hưởng sâu rộng, để lại dấu ấn mạnh mẽ trong hành trình của Sun* suốt năm qua. Không chỉ nổi bật bởi hiệu suất và kết quả công việc, họ còn là nguồn cảm hứng lan tỏa – thông qua suy nghĩ, hành động và ảnh hưởng tích cực của mình đối với tập thể. MVP là người hội tụ đầy đủ phẩm chất của người Sun* ưu tú, đồng thời mang trên mình trọng trách lớn lao: trở thành hình mẫu đại diện cho con người và tinh thần Sun*, góp phần dẫn dắt tập thể vươn tới những đỉnh cao mới.',
  1,
  'Cá nhân',
  '[{"value":"15.000.000 VNĐ","note":"cho giải cá nhân"}]'::jsonb,
  6
where not exists (
  select 1 from public.awards where image_key = 'mvp'
);
