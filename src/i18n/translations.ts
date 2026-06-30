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
    'kudos.card.copy_link': 'Copy Link',
    'kudos.card.view_detail': 'Xem chi tiết',
    'kudos.card.anonymous': 'Ẩn danh',
    'kudos.card.anonymous_sender': 'Người gửi ẩn danh',
    'kudos.detail.header': 'Kudo',
    'kudos.detail.loading': 'Đang tải lời chúc...',
    'kudos.detail.not_found': 'Không tìm thấy lời chúc này.',
    'kudos.detail.error': 'Không tải được lời chúc. Vui lòng thử lại.',
    'home.hero.coming_soon': 'Coming soon',
    'home.hero.event_ended': 'Event Ended',
    'home.hero.days': 'DAYS',
    'home.hero.hours': 'HOURS',
    'home.hero.minutes': 'MINUTES',
    'home.hero.time_label': 'Thời gian: ',
    'home.hero.time_value': '20/07/2026',
    'home.hero.venue_label': 'Địa điểm: ',
    'home.hero.venue_value': 'Âu Cơ Art Center',
    'home.hero.livestream':
      'Tường thuật trực tiếp tại Group Facebook Sun* Family',
    'home.hero.about_award': 'ABOUT AWARD',
    'home.hero.about_kudos': 'ABOUT KUDOS',
    'home.theme.description':
      'Không đơn thuần là một cái tên, “Root Further” chính là tinh thần mà mỗi người Sun* đang hướng tới: luôn nhìn nhận sâu sắc trong mọi bối cảnh và không ngừng sáng tạo, mở rộng bản thân để vượt qua những giới hạn mà chính mình đã từng đặt ra. Mượn hình ảnh ẩn dụ của lý thuyết phối màu, chỉ từ ba màu cơ bản: đỏ, vàng và lam, sức sáng tạo vô tận của mỗi cá nhân có thể tạo ra số lượng màu sắc gần như vô hạn, với mỗi gam màu đều đại diện cho sự bứt phá và sáng tạo không giới hạn.',
    'kudos.hero.tagline': 'Hệ thống ghi nhận và cảm ơn',
    'kudos.hero.wordmark': 'KUDOS',
    'kudos.send_button.label': 'Hôm nay, bạn muốn gửi kudos đến ai?',
    'kudos.highlight.section_label': 'Sun* Annual Awards 2025',
    'kudos.highlight.section_title': 'HIGHLIGHT KUDOS',
    'kudos.highlight.filter_hashtag': 'Hashtag',
    'kudos.highlight.filter_department': 'Phòng ban',
    'kudos.highlight.empty': 'Hiện tại chưa có Kudos nào.',
    'kudos.highlight.pagination_label': '{current}/{total}',
    // All-Kudos section — stats block (node 6885:9223)
    'kudos.stats.received': 'Số Kudos bạn nhận được:',
    'kudos.stats.sent': 'Số Kudos bạn đã gửi:',
    'kudos.stats.hearts': 'Số tim bạn nhận được:',
    'kudos.stats.secret_box_opened': 'Số Secret Box bạn đã mở:',
    'kudos.stats.secret_box_unopened': 'Số Secret Box chưa mở:',
    'kudos.stats.open_secret_box': 'Mở Secret Box',
    // All-Kudos section — gift recipients (node 6885:9255)
    'kudos.recipients.title': '10 SUNNER NHẬN QUÀ MỚI NHẤT',
    'kudos.recipients.empty': 'Chưa có dữ liệu',
    // All-Kudos section — feed
    'kudos.feed.empty': 'Hiện tại chưa có Kudos nào.',
    'kudos.feed.view_all': 'View all Kudos',
    'kudos.feed.header': 'All Kudos',
    'kudos.feed.error': 'Không tải được danh sách Kudos. Vui lòng thử lại.',
    'kudos.feed.loading': 'Đang tải danh sách Kudos...',
    // All-Kudos section — section header
    'kudos.all.section_label': 'Sun* Annual Awards 2025',
    'kudos.all.section_title': 'ALL KUDOS',
    // Spotlight section header + empty state
    'kudos.spotlight.section_label': 'Sun* Annual Awards 2025',
    'kudos.spotlight.section_title': 'SPOTLIGHT BOARD',
    'kudos.spotlight.empty': 'Chưa có dữ liệu',
    // Toast messages
    'kudos.toast.link_copied': 'Đã sao chép liên kết — sẵn sàng chia sẻ!',
    // Write Kudo screen
    'kudos.write.header_title': 'New Kudo',
    'kudos.write.form_title': 'Gửi lời cám ơn và ghi nhận đến đồng đội',
    'kudos.write.recipient_label': 'Người nhận',
    'kudos.write.recipient_placeholder': 'Tìm kiếm',
    'kudos.write.recipient_search_title': 'Tìm người nhận',
    'kudos.write.title_label': 'Danh hiệu',
    'kudos.write.title_placeholder': 'Dành tặng một danh hiệu cho...',
    'kudos.write.title_helper':
      'Ví dụ: Người truyền động lực cho tôi.\nDanh hiệu sẽ hiển thị làm tiêu đề Kudos của bạn.',
    'kudos.write.message_placeholder':
      'Hãy gửi gắm lời cám ơn và ghi nhận đến đồng đội tại đây nhé!',
    'kudos.write.message_hint': 'Bạn có thể "@ + tên" để nhắc tới đồng nghiệp khác',
    'kudos.write.hashtag_label': 'Hashtag',
    'kudos.write.hashtag_add': '+ Hashtag (Tối đa 5)',
    'kudos.write.hashtag_picker_title': 'Chọn Hashtag',
    'kudos.write.image_label': 'Image',
    'kudos.write.image_add': '+ Image (Tối đa 5)',
    'kudos.write.anonymous_label': 'Gửi lời cám ơn và ghi nhận ẩn danh',
    'kudos.write.nickname_label': 'Nickname ẩn danh',
    'kudos.write.nickname_placeholder': 'Nickname ẩn danh',
    'kudos.write.cancel': 'Huỷ',
    'kudos.write.submit': 'Gửi đi',
    'kudos.write.submitting': 'Đang gửi...',
    'kudos.search.placeholder': 'Tìm kiếm sunner',
    'kudos.search.empty': 'Không tìm thấy kết quả nào phù hợp',
    'kudos.search.error': 'Đã xảy ra lỗi. Vui lòng thử lại.',
    'kudos.search.recent': 'Recent',
    'kudos.search.view_all': 'View all',
    'award.detail.section_label': 'Sun* Annual Awards 2025',
    'award.detail.section_title': 'Hệ thống giải thưởng SAA 2025',
    'award.detail.quantity_label': 'Số lượng giải thưởng',
    'award.detail.prize_label': 'Giá trị giải thưởng',
    'award.detail.prize_note': 'cho mỗi giải thưởng',
    'award.detail.value_tbd': 'Đang cập nhật',
    'award.detail.error': 'Không tải được giải thưởng. Vui lòng thử lại.',
    'award.detail.retry': 'Thử lại',
    'profile.section_label': 'Sun* Annual Awards 2025',
    'profile.section_title': 'KUDOS',
    'profile.icon_collection': 'Bộ sưu tập icon của tôi',
    'profile.icon_collection_of': 'Bộ sưu tập icon của {name}',
    'profile.filter_received': 'Đã nhận',
    'profile.filter_sent': 'Đã gửi',
    'profile.send_kudo_cta': 'Gửi lời cảm ơn và ghi nhận tới {name}',
    'profile.received_count': 'Đã nhận {count} kudos',
    'secret_box.header': 'Secret Box',
    'secret_box.title': 'KHÁM PHÁ SECRET BOX CỦA BẠN',
    'secret_box.subtitle': 'Click vào box để mở',
    'secret_box.empty': 'Bạn đã mở hết secret box',
    'secret_box.unopened_label': 'Secret box chưa mở',
    'secret_box.opening': 'Đang mở...',
    'secret_box.reward_congrats': 'Chúc mừng bạn đã nhận được phần quà từ BTC SAA 2025',
    'secret_box.open_another': 'Mở tiếp',
    'secret_box.error': 'Không mở được secret box. Vui lòng thử lại.',
    'community_rules.header': 'Thể lệ',
    'community_rules.intro_subtitle':
      'NGƯỜI NHẬN KUDOS: HUY HIỆU HERO CHO NHỮNG ẢNH HƯỞNG TÍCH CỰC',
    'community_rules.intro_desc':
      'Dựa trên số lượng đồng đội gửi trao Kudos, bạn sẽ sở hữu Huy hiệu Hero tương ứng, được hiển thị trực tiếp cạnh tên profile',
    // New + Rising share the same description per the Figma "Thể lệ" design.
    'community_rules.tier_new_threshold': 'Có 1-4 người gửi Kudos cho bạn',
    'community_rules.tier_new_desc':
      'Hành trình lan tỏa điều tốt đẹp bắt đầu – những lời cảm ơn và ghi nhận đầu tiên đã tìm đến bạn.',
    'community_rules.tier_rising_threshold': 'Có 5-9 người gửi Kudos cho bạn',
    'community_rules.tier_rising_desc':
      'Hành trình lan tỏa điều tốt đẹp bắt đầu – những lời cảm ơn và ghi nhận đầu tiên đã tìm đến bạn.',
    'community_rules.tier_super_threshold': 'Có 10–20 người gửi Kudos cho bạn',
    'community_rules.tier_super_desc':
      'Bạn đã trở thành biểu tượng được tin tưởng và yêu quý, người luôn sẵn sàng hỗ trợ và được nhiều đồng đội nhớ đến.',
    'community_rules.tier_legend_threshold': 'Có hơn 20 người gửi Kudos cho bạn',
    'community_rules.tier_legend_desc':
      'Bạn đã trở thành biểu tượng được tin tưởng và yêu quý, người luôn sẵn sàng hỗ trợ và được nhiều đồng đội nhớ đến.',
    'community_rules.reward_title':
      'NGƯỜI GỬI KUDOS: SƯU TẬP TRỌN BỘ 6 ICON, NHẬN NGAY PHẦN QUÀ BÍ ẨN',
    'community_rules.reward_desc':
      'Mỗi lời Kudos bạn gửi sẽ được đăng tải trên hệ thống và nhận về những lượt ❤️ từ cộng đồng Sunner. Cứ mỗi 5 lượt ❤️, bạn sẽ được mở 1 Secret Box, với cơ hội nhận về một trong 6 icon độc quyền của SAA.',
    'community_rules.reward_footer':
      'Những Sunner thu thập trọn bộ 6 icon sẽ nhận về một phần quà bí ẩn từ SAA 2025.',
    'community_rules.national_title': 'KUDOS QUỐC DÂN',
    'community_rules.national_desc':
      '5 Kudos nhận về nhiều ❤️ nhất toàn Sun* sẽ chính thức trở thành Kudos Quốc Dân và được trao phần quà đặc biệt từ SAA 2025: Root Further.',
    'community_rules.close': 'Đóng',
    'community_rules.write_kudo': 'Viết Kudos',
    'notifications.header': 'Thông báo',
    'notifications.mark_all_read': 'Đánh dấu đọc tất cả',
    'notifications.empty': 'Chưa có thông báo nào',
    'notifications.error': 'Không tải được thông báo. Vui lòng thử lại.',
    'notifications.community_standards_link': 'Tiêu chuẩn cộng đồng',
    'notifications.type.kudos_received':
      'Sunner {name} vừa gửi đến bạn lời ghi nhận đầy yêu thương!',
    'notifications.type.heart_received':
      'Wow! Lời nhắn gửi của bạn cho Sunner {name} vừa nhận thêm lượt tim!',
    'notifications.type.secret_box':
      'Chúc mừng! Bạn vừa nhận được lượt mở Secret Box mới! Click vào đây để mở ngay nhé!',
    'notifications.type.level_up':
      'Bạn nhận được {count} lời nhắn gửi từ đồng nghiệp và thăng hạng {level}! Tiếp tục lan tỏa năng lượng tích cực đến đồng nghiệp nhé!',
    'notifications.type.content_hidden':
      'Tiếc quá! Bạn có một lời nhắn bị tạm ẩn vì "vướng" một số tiêu chuẩn! Hãy xem các tiêu chuẩn và gửi lại cho đồng đội nhé!',
    'notifications.type.badge_collected':
      'Chúc mừng bạn đã thu thập đủ {count} huy hiệu của SAA. Bạn đã nhận được phần quà từ BTC chính là {gift}. BTC sẽ liên hệ để gửi quà đến bạn vào cuối sự kiện.',
    'notifications.type.review_request':
      'Có {count} lời nhắn cần bạn xem xét! Một lời nhắn vừa bị hệ thống gắn cờ nghi ngờ vi phạm tiêu chuẩn. Vui lòng kiểm tra và xác nhận trạng thái: Hợp lệ / Tạm ẩn / Reject.',
    'notifications.time.just_now': 'Vừa xong',
    'notifications.time.minutes_ago': '{count} phút trước',
    'notifications.time.hours_ago': '{count} giờ trước',
    'notifications.time.days_ago': '{count} ngày trước',
    'notifications.time.months_ago': '{count} tháng trước',
    'community_standards.header': 'Tiêu chuẩn chung',
    'community_standards.community_title': 'Tiêu chuẩn cộng đồng',
    'community_standards.community_intro':
      'Tiêu chuẩn Cộng đồng (Community Standards) được xây dựng nhằm đảm bảo một môi trường văn minh, an toàn và tích cực cho tất cả thành viên tham gia phong trào ghi nhận, cảm ơn Sun* Kudos.',
    'community_standards.community_warning':
      'Các nội dung phát hiện có một trong những tiêu chí vi phạm bên dưới sẽ được gắn nhãn Spam và được hệ thống chủ động ẩn.',
    'community_standards.criteria_1':
      'Sử dụng từ ngữ thô tục, chửi bậy, hay có nội dung xúc phạm, bôi nhọ.',
    'community_standards.criteria_2':
      'Đề cập đến các vấn đề chính trị, tôn giáo, phân biệt giới tính.',
    'community_standards.criteria_3':
      'Chứa số liệu cụ thể (doanh thu, hợp đồng, KPI, khách hàng, mã dự án, số tài khoản...).',
    'community_standards.criteria_4':
      'Đề cập tên đối tác, khách hàng, tổ chức bên ngoài.',
    'community_standards.criteria_5':
      'Chứa thông tin cá nhân (email, số điện thoại, địa chỉ, thông tin gia đình).',
    'community_standards.criteria_6':
      'Gửi lặp lại 3+ tin nhắn có nội dung tương tự nhau trong thời gian ngắn.',
    'community_standards.criteria_7':
      'Nội dung Kudos quá ngắn (dưới 30 kí tự), không có ngữ cảnh.',
    'community_standards.criteria_8':
      'Gửi cho quá nhiều người/nhóm người trong thời gian ngắn (<3s/lời nhắn).',
    'community_standards.criteria_9':
      'Ngôn từ spam (chỉ chứa ký tự như "!", "...", hay ký tự không có nội dung).',
    'community_standards.criteria_10':
      'Mức độ "tim" tăng đột biến bất thường (theo hành vi người dùng trung bình).',
    'community_standards.security_title': 'Tiêu chuẩn bảo mật',
    'community_standards.security_intro':
      'Sunner cam kết bảo vệ thông tin. Mọi thành viên có trách nhiệm bảo mật nội dung chia sẻ trên hệ thống.',
    'community_standards.security_info':
      'Bảo mật Thông tin: Toàn bộ thông tin Sunner chia sẻ sẽ được bảo mật trên hệ thống.',
    'community_standards.security_sharing':
      'Phạm vi Chia sẻ: Toàn bộ thông tin nhân sự và dự án trong hệ thống được bảo mật. Sunner vui lòng chỉ chia sẻ trong nội bộ Sun*.',
    'community_standards.security_support':
      'Liên hệ Hỗ trợ: Mọi thắc mắc, Sunner vui lòng liên hệ đại diện BTC SAA: Slack duong.thi.thuy.an để được hỗ trợ.',
    'account.header': 'Tài khoản',
    'account.email_label': 'Email',
    'account.email_unavailable': 'Không có email',
    'account.logout': 'Đăng xuất',
    'account.logout_confirm_title': 'Đăng xuất',
    'account.logout_confirm_message': 'Bạn có chắc muốn đăng xuất khỏi tài khoản này?',
    'account.logout_confirm_yes': 'Đăng xuất',
    'account.logout_confirm_cancel': 'Hủy',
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
    'kudos.card.copy_link': 'Copy Link',
    'kudos.card.view_detail': 'View Details',
    'kudos.card.anonymous': 'Anonymous',
    'kudos.card.anonymous_sender': 'Anonymous sender',
    'kudos.detail.header': 'Kudo',
    'kudos.detail.loading': 'Loading kudo...',
    'kudos.detail.not_found': 'This kudo could not be found.',
    'kudos.detail.error': 'Could not load the kudo. Please try again.',
    'home.hero.coming_soon': 'Coming soon',
    'home.hero.event_ended': 'Event Ended',
    'home.hero.days': 'DAYS',
    'home.hero.hours': 'HOURS',
    'home.hero.minutes': 'MINUTES',
    'home.hero.time_label': 'Date: ',
    'home.hero.time_value': '20/07/2026',
    'home.hero.venue_label': 'Venue: ',
    'home.hero.venue_value': 'Âu Cơ Art Center',
    'home.hero.livestream': 'Live coverage on Sun* Family Facebook Group',
    'home.hero.about_award': 'ABOUT AWARD',
    'home.hero.about_kudos': 'ABOUT KUDOS',
    'home.theme.description':
      'Root Further is not merely a name — it is the spirit every Sunner should aspire to: always looking deeper in every context and never ceasing to create, expanding oneself to overcome self-imposed limits. Borrowing imagery from color theory with three primary colors (red, yellow, and blue), the creativity of each individual can produce limitless new shades — each representing breakthrough and boundless creativity.',
    'kudos.hero.tagline': 'Recognition and appreciation system',
    'kudos.hero.wordmark': 'KUDOS',
    'kudos.send_button.label': 'Today, who do you want to send kudos to?',
    'kudos.highlight.section_label': 'Sun* Annual Awards 2025',
    'kudos.highlight.section_title': 'HIGHLIGHT KUDOS',
    'kudos.highlight.filter_hashtag': 'Hashtag',
    'kudos.highlight.filter_department': 'Department',
    'kudos.highlight.empty': 'No Kudos available yet.',
    'kudos.highlight.pagination_label': '{current}/{total}',
    // All-Kudos section — stats block
    'kudos.stats.received': 'Kudos received:',
    'kudos.stats.sent': 'Kudos sent:',
    'kudos.stats.hearts': 'Hearts received:',
    'kudos.stats.secret_box_opened': 'Secret Boxes opened:',
    'kudos.stats.secret_box_unopened': 'Secret Boxes unopened:',
    'kudos.stats.open_secret_box': 'Open Secret Box',
    // All-Kudos section — gift recipients
    'kudos.recipients.title': 'TOP 10 SUNNERS RECEIVING GIFTS',
    'kudos.recipients.empty': 'No data yet',
    // All-Kudos section — feed
    'kudos.feed.empty': 'No Kudos available yet.',
    'kudos.feed.view_all': 'View all Kudos',
    'kudos.feed.header': 'All Kudos',
    'kudos.feed.error': 'Could not load the Kudos list. Please try again.',
    'kudos.feed.loading': 'Loading Kudos...',
    // All-Kudos section — section header
    'kudos.all.section_label': 'Sun* Annual Awards 2025',
    'kudos.all.section_title': 'ALL KUDOS',
    // Spotlight section header + empty state
    'kudos.spotlight.section_label': 'Sun* Annual Awards 2025',
    'kudos.spotlight.section_title': 'SPOTLIGHT BOARD',
    'kudos.spotlight.empty': 'No data yet',
    // Toast messages
    'kudos.toast.link_copied': 'Link copied — ready to share!',
    // Write Kudo screen
    'kudos.write.header_title': 'New Kudo',
    'kudos.write.form_title': 'Send appreciation and recognition to your teammate',
    'kudos.write.recipient_label': 'Recipient',
    'kudos.write.recipient_placeholder': 'Search',
    'kudos.write.recipient_search_title': 'Find recipient',
    'kudos.write.title_label': 'Title',
    'kudos.write.title_placeholder': 'Give a title for...',
    'kudos.write.title_helper':
      'Example: My motivational force.\nThis title will appear as the Kudos heading.',
    'kudos.write.message_placeholder':
      'Send your appreciation and recognition to your teammate here!',
    'kudos.write.message_hint': 'You can use "@ + name" to mention another colleague',
    'kudos.write.hashtag_label': 'Hashtag',
    'kudos.write.hashtag_add': '+ Hashtag (Max 5)',
    'kudos.write.hashtag_picker_title': 'Select Hashtag',
    'kudos.write.image_label': 'Image',
    'kudos.write.image_add': '+ Image (Max 5)',
    'kudos.write.anonymous_label': 'Send appreciation and recognition anonymously',
    'kudos.write.nickname_label': 'Anonymous nickname',
    'kudos.write.nickname_placeholder': 'Anonymous nickname',
    'kudos.write.cancel': 'Cancel',
    'kudos.write.submit': 'Send',
    'kudos.write.submitting': 'Sending...',
    'kudos.search.placeholder': 'Search sunner',
    'kudos.search.empty': 'No matching results found',
    'kudos.search.error': 'Something went wrong. Please try again.',
    'kudos.search.recent': 'Recent',
    'kudos.search.view_all': 'View all',
    'award.detail.section_label': 'Sun* Annual Awards 2025',
    'award.detail.section_title': 'SAA 2025 Awards System',
    'award.detail.quantity_label': 'Number of prizes',
    'award.detail.prize_label': 'Prize value',
    'award.detail.prize_note': 'per prize',
    'award.detail.value_tbd': 'To be updated',
    'award.detail.error': 'Could not load awards. Please try again.',
    'award.detail.retry': 'Retry',
    'profile.section_label': 'Sun* Annual Awards 2025',
    'profile.section_title': 'KUDOS',
    'profile.icon_collection': 'My icon collection',
    'profile.icon_collection_of': "{name}'s icon collection",
    'profile.filter_received': 'Received',
    'profile.filter_sent': 'Sent',
    'profile.send_kudo_cta': 'Send appreciation and recognition to {name}',
    'profile.received_count': 'Received {count} kudos',
    'secret_box.header': 'Secret Box',
    'secret_box.title': 'DISCOVER YOUR SECRET BOX',
    'secret_box.subtitle': 'Tap the box to open',
    'secret_box.empty': "You've opened all your secret boxes",
    'secret_box.unopened_label': 'Unopened secret boxes',
    'secret_box.opening': 'Opening...',
    'secret_box.reward_congrats': 'Congratulations! You received a gift from the SAA 2025 organizers',
    'secret_box.open_another': 'Open another',
    'secret_box.error': 'Could not open the secret box. Please try again.',
    'community_rules.header': 'Rules',
    'community_rules.intro_subtitle':
      'KUDOS RECEIVERS: HERO BADGES FOR POSITIVE IMPACT',
    'community_rules.intro_desc':
      'Based on how many teammates send you Kudos, you earn a matching Hero badge shown right next to your name on your profile',
    'community_rules.tier_new_threshold': '1-4 people sent you Kudos',
    'community_rules.tier_new_desc':
      'The journey of spreading good begins — the first thank-yous and recognitions have found their way to you.',
    'community_rules.tier_rising_threshold': '5-9 people sent you Kudos',
    'community_rules.tier_rising_desc':
      'The journey of spreading good begins — the first thank-yous and recognitions have found their way to you.',
    'community_rules.tier_super_threshold': '10–20 people sent you Kudos',
    'community_rules.tier_super_desc':
      'You have become a trusted and beloved figure, always ready to help and remembered by many teammates.',
    'community_rules.tier_legend_threshold': 'More than 20 people sent you Kudos',
    'community_rules.tier_legend_desc':
      'You have become a trusted and beloved figure, always ready to help and remembered by many teammates.',
    'community_rules.reward_title':
      'KUDOS SENDERS: COLLECT ALL 6 ICONS TO RECEIVE A MYSTERY GIFT',
    'community_rules.reward_desc':
      'Every Kudos you send is published on the system and earns ❤️ from the Sunner community. For every 5 ❤️, you get to open 1 Secret Box for a chance to win one of the 6 exclusive SAA icons.',
    'community_rules.reward_footer':
      'Sunners who collect all 6 icons will receive a mystery gift from SAA 2025.',
    'community_rules.national_title': 'NATIONAL KUDOS',
    'community_rules.national_desc':
      'The 5 Kudos with the most ❤️ across all of Sun* will officially become National Kudos and receive a special gift from SAA 2025: Root Further.',
    'community_rules.close': 'Close',
    'community_rules.write_kudo': 'Write Kudos',
    'notifications.header': 'Notifications',
    'notifications.mark_all_read': 'Mark all as read',
    'notifications.empty': 'No notifications yet',
    'notifications.error': 'Could not load notifications. Please try again.',
    'notifications.community_standards_link': 'Community standards',
    'notifications.type.kudos_received':
      'Sunner {name} just sent you a heartfelt recognition!',
    'notifications.type.heart_received':
      'Wow! Your Kudos to Sunner {name} just received another heart!',
    'notifications.type.secret_box':
      'Congratulations! You just earned a new Secret Box open! Tap here to open it now!',
    'notifications.type.level_up':
      'You received {count} Kudos from colleagues and ranked up to {level}! Keep spreading positive energy!',
    'notifications.type.content_hidden':
      'What a pity! One of your messages was hidden for "bumping into" some standards. Check the standards and resend it to your teammates!',
    'notifications.type.badge_collected':
      'Congratulations on collecting all {count} SAA badges. You received a gift from the organizers: {gift}. They will contact you to deliver it at the end of the event.',
    'notifications.type.review_request':
      'You have {count} messages to review! A message was flagged by the system for a suspected standards violation. Please check and confirm its status: Valid / Hidden / Reject.',
    'notifications.time.just_now': 'Just now',
    'notifications.time.minutes_ago': '{count} minutes ago',
    'notifications.time.hours_ago': '{count} hours ago',
    'notifications.time.days_ago': '{count} days ago',
    'notifications.time.months_ago': '{count} months ago',
    'community_standards.header': 'General Standards',
    'community_standards.community_title': 'Community Standards',
    'community_standards.community_intro':
      'Community Standards are built to ensure a civilized, safe and positive environment for everyone taking part in the Sun* Kudos recognition movement.',
    'community_standards.community_warning':
      'Content found to match any of the violation criteria below will be flagged as Spam and proactively hidden by the system.',
    'community_standards.criteria_1':
      'Use of profanity, swearing, or offensive / defamatory content.',
    'community_standards.criteria_2':
      'Mentions of political, religious, or gender-discriminatory topics.',
    'community_standards.criteria_3':
      'Contains specific figures (revenue, contracts, KPIs, customers, project codes, account numbers...).',
    'community_standards.criteria_4':
      'Mentions partners, customers, or external organizations by name.',
    'community_standards.criteria_5':
      'Contains personal information (email, phone number, address, family details).',
    'community_standards.criteria_6':
      'Sending 3+ messages with similar content within a short time.',
    'community_standards.criteria_7':
      'Kudos content too short (under 30 characters), lacking context.',
    'community_standards.criteria_8':
      'Sending to too many people/groups in a short time (<3s per message).',
    'community_standards.criteria_9':
      'Spam wording (only characters like "!", "...", or content-less characters).',
    'community_standards.criteria_10':
      'Abnormal spike in "hearts" (relative to average user behavior).',
    'community_standards.security_title': 'Security Standards',
    'community_standards.security_intro':
      'Sunners commit to protecting information. Every member is responsible for keeping shared content confidential on the system.',
    'community_standards.security_info':
      'Information Security: All information shared by Sunners is kept confidential on the system.',
    'community_standards.security_sharing':
      'Sharing Scope: All HR and project information on the system is confidential. Please only share within Sun* internally.',
    'community_standards.security_support':
      'Support: For any questions, please contact the SAA organizers: Slack duong.thi.thuy.an for assistance.',
    'account.header': 'Account',
    'account.email_label': 'Email',
    'account.email_unavailable': 'No email',
    'account.logout': 'Log out',
    'account.logout_confirm_title': 'Log out',
    'account.logout_confirm_message': 'Are you sure you want to log out of this account?',
    'account.logout_confirm_yes': 'Log out',
    'account.logout_confirm_cancel': 'Cancel',
  },
};
