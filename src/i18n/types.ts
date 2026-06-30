/** Supported UI languages. Must stay value-identical to the UI's Language union. */
export type Language = 'VN' | 'EN';

/**
 * Flat, dot-namespaced translation keys. Flat (not nested) so the keys can
 * double as auth error codes (see AuthErrorCode) and resolve with zero traversal.
 * Adding a key here forces every language to provide it (typo-safe at compile time).
 */
export interface Translations {
  'login.description': string;
  'login.copyright': string;
  'login.button': string;
  'error.auth_failed': string;
  'error.network': string;
  'error.account_disabled': string;
  'error.cancelled': string;
  'error.unknown': string;
  // Home screen
  'home.awards.section_label': string;
  'home.awards.section_title': string;
  'home.awards.loading': string;
  'home.awards.empty': string;
  'home.awards.error': string;
  'home.awards.retry': string;
  'home.awards.detail': string;
  'home.kudos.section_label': string;
  'home.kudos.section_title': string;
  'home.kudos.new_badge': string;
  'home.kudos.description': string;
  'home.kudos.detail': string;
  // Kudos card shared actions
  'kudos.card.copy_link': string;
  'kudos.card.view_detail': string;
  'kudos.card.anonymous': string;
  'kudos.card.anonymous_sender': string;
  'kudos.detail.header': string;
  'kudos.detail.loading': string;
  'kudos.detail.not_found': string;
  'kudos.detail.error': string;
  'home.hero.coming_soon': string;
  'home.hero.event_ended': string;
  'home.hero.days': string;
  'home.hero.hours': string;
  'home.hero.minutes': string;
  'home.hero.time_label': string;
  'home.hero.time_value': string;
  'home.hero.venue_label': string;
  'home.hero.venue_value': string;
  'home.hero.livestream': string;
  'home.hero.about_award': string;
  'home.hero.about_kudos': string;
  'home.theme.description': string;
  // Sun*Kudos screen — hero + send button
  'kudos.hero.tagline': string;
  'kudos.hero.wordmark': string;
  'kudos.send_button.label': string;
  // Highlight section
  'kudos.highlight.section_label': string;
  'kudos.highlight.section_title': string;
  'kudos.highlight.filter_hashtag': string;
  'kudos.highlight.filter_department': string;
  'kudos.highlight.empty': string;
  'kudos.highlight.pagination_label': string;
  // All-Kudos section — stats block
  'kudos.stats.received': string;
  'kudos.stats.sent': string;
  'kudos.stats.hearts': string;
  'kudos.stats.secret_box_opened': string;
  'kudos.stats.secret_box_unopened': string;
  'kudos.stats.open_secret_box': string;
  // All-Kudos section — gift recipients
  'kudos.recipients.title': string;
  'kudos.recipients.empty': string;
  // All-Kudos section — feed
  'kudos.feed.empty': string;
  'kudos.feed.view_all': string;
  'kudos.feed.header': string;
  'kudos.feed.error': string;
  'kudos.feed.loading': string;
  // All-Kudos section — section header
  'kudos.all.section_label': string;
  'kudos.all.section_title': string;
  // Spotlight section header + empty state
  'kudos.spotlight.section_label': string;
  'kudos.spotlight.section_title': string;
  'kudos.spotlight.empty': string;
  // Toast messages
  'kudos.toast.link_copied': string;
  // Write Kudo screen
  'kudos.write.header_title': string;
  'kudos.write.form_title': string;
  'kudos.write.recipient_label': string;
  'kudos.write.recipient_placeholder': string;
  'kudos.write.recipient_search_title': string;
  'kudos.write.title_label': string;
  'kudos.write.title_placeholder': string;
  'kudos.write.title_helper': string;
  'kudos.write.message_placeholder': string;
  'kudos.write.message_hint': string;
  'kudos.write.hashtag_label': string;
  'kudos.write.hashtag_add': string;
  'kudos.write.hashtag_picker_title': string;
  'kudos.write.image_label': string;
  'kudos.write.image_add': string;
  'kudos.write.anonymous_label': string;
  'kudos.write.nickname_label': string;
  'kudos.write.nickname_placeholder': string;
  'kudos.write.cancel': string;
  'kudos.write.submit': string;
  'kudos.write.submitting': string;
  'kudos.search.placeholder': string;
  'kudos.search.empty': string;
  'kudos.search.error': string;
  'kudos.search.recent': string;
  'kudos.search.view_all': string;
  'award.detail.section_label': string;
  'award.detail.section_title': string;
  'award.detail.quantity_label': string;
  'award.detail.prize_label': string;
  'award.detail.prize_note': string;
  'award.detail.value_tbd': string;
  'award.detail.error': string;
  'award.detail.retry': string;
  'profile.section_label': string;
  'profile.section_title': string;
  'profile.icon_collection': string;
  'profile.icon_collection_of': string;
  'profile.filter_received': string;
  'profile.filter_sent': string;
  'profile.send_kudo_cta': string;
  'profile.received_count': string;
  'secret_box.header': string;
  'secret_box.title': string;
  'secret_box.subtitle': string;
  'secret_box.empty': string;
  'secret_box.unopened_label': string;
  'secret_box.opening': string;
  'secret_box.reward_congrats': string;
  'secret_box.open_another': string;
  'secret_box.error': string;
  // Community rules (Thể lệ) screen
  'community_rules.header': string;
  'community_rules.intro_subtitle': string;
  'community_rules.intro_desc': string;
  'community_rules.tier_new_threshold': string;
  'community_rules.tier_new_desc': string;
  'community_rules.tier_rising_threshold': string;
  'community_rules.tier_rising_desc': string;
  'community_rules.tier_super_threshold': string;
  'community_rules.tier_super_desc': string;
  'community_rules.tier_legend_threshold': string;
  'community_rules.tier_legend_desc': string;
  'community_rules.reward_title': string;
  'community_rules.reward_desc': string;
  'community_rules.reward_footer': string;
  'community_rules.national_title': string;
  'community_rules.national_desc': string;
  'community_rules.close': string;
  'community_rules.write_kudo': string;
  // Notifications screen
  'notifications.header': string;
  'notifications.mark_all_read': string;
  'notifications.empty': string;
  'notifications.error': string;
  'notifications.community_standards_link': string;
  'notifications.type.kudos_received': string;
  'notifications.type.heart_received': string;
  'notifications.type.secret_box': string;
  'notifications.type.level_up': string;
  'notifications.type.content_hidden': string;
  'notifications.type.badge_collected': string;
  'notifications.type.review_request': string;
  'notifications.time.just_now': string;
  'notifications.time.minutes_ago': string;
  'notifications.time.hours_ago': string;
  'notifications.time.days_ago': string;
  'notifications.time.months_ago': string;
  // Community Standards (Tiêu chuẩn cộng đồng) screen
  'community_standards.header': string;
  'community_standards.community_title': string;
  'community_standards.community_intro': string;
  'community_standards.community_warning': string;
  'community_standards.criteria_1': string;
  'community_standards.criteria_2': string;
  'community_standards.criteria_3': string;
  'community_standards.criteria_4': string;
  'community_standards.criteria_5': string;
  'community_standards.criteria_6': string;
  'community_standards.criteria_7': string;
  'community_standards.criteria_8': string;
  'community_standards.criteria_9': string;
  'community_standards.criteria_10': string;
  'community_standards.security_title': string;
  'community_standards.security_intro': string;
  'community_standards.security_info': string;
  'community_standards.security_sharing': string;
  'community_standards.security_support': string;
  // Account screen
  'account.header': string;
  'account.email_label': string;
  'account.email_unavailable': string;
  'account.logout': string;
  'account.logout_confirm_title': string;
  'account.logout_confirm_message': string;
  'account.logout_confirm_yes': string;
  'account.logout_confirm_cancel': string;
}

export type TranslationKey = keyof Translations;

export interface I18nContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}
