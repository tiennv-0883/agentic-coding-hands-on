-- Migration: 0010_top_project_leader_award
--
-- Purpose:
--   Set the Top Project Leader award detail content (quantity, unit, prize value,
--   full description) shown by the Award Detail screen. Mirrors 0008/0009.
--
-- Apply instructions:
--   Run via `supabase db push` or the Supabase SQL editor / psql.
--   Script is idempotent — safe to run multiple times.

update public.awards
set
  quantity = 3,
  quantity_unit = 'Cá nhân',
  prize_value = '7.000.000 VNĐ',
  description = 'Giải thưởng Top Project Leader vinh danh những nhà quản lý dự án xuất sắc – những người hội tụ năng lực quản lý vững vàng, khả năng truyền cảm hứng mạnh mẽ, và tư duy "Aim High – Be Agile" trong mọi bài toán và bối cảnh. Dưới sự dẫn dắt của họ, các thành viên không chỉ cùng nhau vượt qua thử thách và đạt được mục tiêu đề ra, mà còn giữ vững ngọn lửa nhiệt huyết, tinh thần Wasshoi, và trưởng thành để trở thành phiên bản tinh hoa – hạnh phúc hơn của chính mình.'
where image_key = 'top_project_leader';
