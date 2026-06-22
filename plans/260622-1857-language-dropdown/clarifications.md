# Clarifications — [iOS] Language dropdown

MoMorph refs:
- [iOS] Language dropdown: https://momorph.ai/files/9ypp4enmFmdK3YAFJLIu6C/screens/uUvW6Qm1ve
- fileKey: 9ypp4enmFmdK3YAFJLIu6C | screenId: uUvW6Qm1ve

## Session 2026-06-22
- Q: Dropdown design chỉ có VN+EN (TC_LANGDD_FUN_009), code hiện có VN/EN/JA — xử lý JA? → A: Bỏ JA, chỉ VN + EN (gỡ khỏi i18n types/translations/storage/UI/tests)
- Q: Cờ VN + UK render thế nào (MoMorph null + get_figma_image 500)? → A: Dựng SVG components (vn-flag-icon.tsx + uk-flag-icon.tsx) bằng react-native-svg, thay emoji
- Design tokens dropdown: container bg #00070C, border 1px #998C5F, radius 8, padding 6; option selected bg rgba(255,234,158,0.2) radius 2; text Montserrat 500 14 #FFF; thứ tự VN trước, EN sau
