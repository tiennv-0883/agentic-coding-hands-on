-- Migration: 0011_best_manager_award
--
-- Purpose:
--   Add the "Best Manager" award (a new category) with its full Award Detail
--   content. Shown by the data-driven Award Detail screen / dropdown.
--   No name-plate asset exists for best_manager → the badge renders a text
--   fallback ("BEST MANAGER").
--
-- Apply instructions:
--   Run via `supabase db push` or the Supabase SQL editor / psql.
--   Script is idempotent — the INSERT is guarded by NOT EXISTS on image_key.

insert into public.awards
  (name, image_key, description, quantity, quantity_unit, prize_value, sort_order)
select
  'Best Manager',
  'best_manager',
  'Giải thưởng Best Manager vinh danh những nhà lãnh đạo tiêu biểu – người đã dẫn dắt đội ngũ của mình tạo ra kết quả vượt kỳ vọng, tác động nổi bật đến hiệu quả kinh doanh và sự phát triển bền vững của tổ chức. Dưới sự lãnh đạo của họ, đội ngũ luôn chinh phục và làm chủ mọi mục tiêu bằng năng lực đa nhiệm, khả năng phối hợp hiệu quả, và tư duy ứng dụng công nghệ linh hoạt trong kỷ nguyên số. Họ truyền cảm hứng để tập thể trở nên tự tin tràn đầy năng lượng, sẵn sàng đón nhận, thậm chí dẫn dắt tạo ra những thay đổi có tính cách mạng.',
  1,
  'Cá nhân',
  '10.000.000 VNĐ',
  4
where not exists (
  select 1 from public.awards where image_key = 'best_manager'
);
