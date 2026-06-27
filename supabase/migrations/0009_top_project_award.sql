-- Migration: 0009_top_project_award
--
-- Purpose:
--   Set the Top Project award detail content (quantity, unit, prize value, full
--   description) shown by the Award Detail screen. Mirrors 0008 (Top Talent).
--
-- Apply instructions:
--   Run via `supabase db push` or the Supabase SQL editor / psql.
--   Script is idempotent — safe to run multiple times.

update public.awards
set
  quantity = 2,
  quantity_unit = 'Tập thể',
  prize_value = '15.000.000 VNĐ',
  description = 'Giải thưởng Top Project vinh danh các tập thể dự án xuất sắc với kết quả kinh doanh vượt kỳ vọng, hiệu quả vận hành tối ưu và tinh thần làm việc tận tâm. Đây là các dự án có độ phức tạp kỹ thuật cao, hiệu quả tối ưu hóa nguồn lực và chi phí tốt, đề xuất các ý tưởng có giá trị cho khách hàng, đem lại lợi nhuận vượt trội và nhận được phản hồi tích cực từ khách hàng. Các thành viên tuân thủ nghiêm ngặt các tiêu chuẩn phát triển nội bộ trong phát triển dự án, tạo nên một hình mẫu về sự xuất sắc và chuyên nghiệp.'
where image_key = 'top_project';
