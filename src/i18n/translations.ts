import { Language, Translations } from './types';

/**
 * VN/EN strings. The login.* values match the design content exactly
 * (MoMorph [iOS] Login spec). error.* are user-facing, generic by design —
 * no raw backend error is ever surfaced.
 */
export const translations: Record<Language, Translations> = {
  VN: {
    'login.description':
      'Bắt đầu hành trình của bạn cùng SAA 2025.\nĐăng nhập để khám phá!',
    'login.copyright': 'Bản quyền thuộc về Sun* © 2025',
    'login.button': 'LOGIN With Google',
    'error.auth_failed': 'Đăng nhập thất bại. Vui lòng thử lại.',
    'error.network': 'Lỗi kết nối mạng. Vui lòng kiểm tra và thử lại.',
    'error.account_disabled':
      'Tài khoản của bạn không thể đăng nhập. Vui lòng liên hệ quản trị viên.',
    'error.cancelled': '',
    'error.unknown': 'Đã xảy ra lỗi. Vui lòng thử lại.',
    'home.awards.section_label': 'Sun* Annual Awards 2025',
    'home.awards.section_title': 'Hệ thống giải thưởng',
    'home.awards.loading': 'Đang tải giải thưởng...',
    'home.awards.empty': 'Chưa có giải thưởng nào.',
    'home.awards.error': 'Không thể tải giải thưởng.',
    'home.awards.retry': 'Thử lại',
    'home.awards.detail': 'Chi tiết',
    'home.kudos.section_label': 'Phong trào ghi nhận',
    'home.kudos.section_title': 'Sun* Kudos',
    'home.kudos.new_badge': 'ĐIỂM MỚI CỦA SAA 2025',
    'home.kudos.description':
      'Hoạt động ghi nhận và cảm ơn đồng nghiệp - lần đầu tiên được diễn ra dành cho tất cả Sunner. Hoạt động sẽ được triển khai vào tháng 11/2025, khuyến khích người Sun* chia sẻ những lời ghi nhận, cảm ơn đồng nghiệp trên hệ thống do BTC công bố. Đây sẽ là chất liệu để Hội đồng Heads tham khảo trong quá trình lựa chọn người đạt giải.',
    'home.kudos.detail': 'Chi tiết',
    'home.hero.coming_soon': 'Coming soon',
    'home.hero.event_ended': 'Event Ended',
    'home.hero.days': 'NGÀY',
    'home.hero.hours': 'GIỜ',
    'home.hero.minutes': 'PHÚT',
    'home.hero.time': 'Thời gian: 26/12/2025',
    'home.hero.venue': 'Địa điểm: Âu Cơ Art Center',
    'home.hero.livestream':
      'Tường thuật trực tiếp tại Group Facebook Sun* Family',
    'home.hero.about_award': 'ABOUT AWARD',
    'home.hero.about_kudos': 'ABOUT KUDOS',
    'home.theme.description':
      'Root Further là chủ đề năm nay của Sun* Annual Awards 2025, thể hiện tinh thần vươn xa nhưng không quên cội nguồn. Chúng ta cùng nhau phát triển, đóng góp và tạo nên những giá trị bền vững cho cộng đồng Sun* và xã hội.',
  },
  EN: {
    'login.description': 'Start your journey with SAA 2025.\nLog in to explore!',
    'login.copyright': 'Copyright belongs to Sun* © 2025',
    'login.button': 'LOGIN With Google',
    'error.auth_failed': 'Login failed. Please try again.',
    'error.network': 'Network error. Please check your connection and retry.',
    'error.account_disabled':
      'Your account cannot sign in. Please contact your administrator.',
    'error.cancelled': '',
    'error.unknown': 'Something went wrong. Please try again.',
    'home.awards.section_label': 'Sun* Annual Awards 2025',
    'home.awards.section_title': 'Awards System',
    'home.awards.loading': 'Loading awards...',
    'home.awards.empty': 'No awards available.',
    'home.awards.error': 'Could not load awards.',
    'home.awards.retry': 'Retry',
    'home.awards.detail': 'Details',
    'home.kudos.section_label': 'Recognition Movement',
    'home.kudos.section_title': 'Sun* Kudos',
    'home.kudos.new_badge': 'NEW IN SAA 2025',
    'home.kudos.description':
      'A peer recognition and appreciation activity — held for the first time for all Sunners. Rolling out in November 2025, it encourages Sun* people to share recognition and thanks with colleagues on the official platform. It will be a reference for the Heads Council when selecting award recipients.',
    'home.kudos.detail': 'Details',
    'home.hero.coming_soon': 'Coming soon',
    'home.hero.event_ended': 'Event Ended',
    'home.hero.days': 'DAYS',
    'home.hero.hours': 'HRS',
    'home.hero.minutes': 'MINS',
    'home.hero.time': 'Date: 26/12/2025',
    'home.hero.venue': 'Venue: Âu Cơ Art Center',
    'home.hero.livestream': 'Live coverage on Sun* Family Facebook Group',
    'home.hero.about_award': 'ABOUT AWARD',
    'home.hero.about_kudos': 'ABOUT KUDOS',
    'home.theme.description':
      'Root Further is the theme of Sun* Annual Awards 2025, embodying the spirit of reaching further while staying true to our roots. Together we grow, contribute, and create lasting value for the Sun* community and society.',
  },
};
