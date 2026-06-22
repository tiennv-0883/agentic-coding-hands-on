# Home Screen UI + Integration Report

**Phase:** 5 (UI) + 6 (Integration) combined
**Date:** 2026-06-22

## Files Created

| File | Lines | Purpose |
|------|-------|---------|
| `src/screens/home/components/countdown-block.tsx` | 60 | Single digit block (days/hours/minutes) |
| `src/screens/home/components/home-header.tsx` | 115 | Logo + language-selector + search + bell+badge |
| `src/screens/home/components/hero-countdown.tsx` | 194 | ROOT FURTHER + countdown row + event info + ABOUT buttons |
| `src/screens/home/components/theme-description.tsx` | 32 | Static "Root Further" theme paragraph |
| `src/screens/home/components/award-card.tsx` | 121 | Single award card (image + name + desc + Chi tiết) |
| `src/screens/home/components/awards-section.tsx` | 159 | Header + horiz scroll + loading/empty/error states |
| `src/screens/home/components/kudos-section.tsx` | 189 | Banner + badge + description + Chi tiết, with fallback |
| `src/screens/home/components/home-fab.tsx` | 103 | Floating pill with pen + kudos icons, double-tap guard |

## Files Modified

| File | Change |
|------|--------|
| `src/screens/home/home-screen.tsx` | Full replacement: wires all hooks + nav + components |
| `src/navigation/main-tabs.tsx` | Swapped text/emoji icons for PNG tab icons |
| `src/i18n/types.ts` | Added 18 home.* translation keys |
| `src/i18n/translations.ts` | Added VN+EN strings for all home.* keys |

## Component Tree

```
HomeScreen
├── HomeHeader (sticky, outside ScrollView)
│   ├── logo-saa.png
│   ├── LanguageSelector (reused from login)
│   ├── mm_media_search.png (TouchableOpacity)
│   └── mm_media_notification.png + badge dot (conditional)
├── ScrollView
│   ├── HeroCountdown
│   │   ├── hero-bg.png (absolute fill)
│   │   ├── root-further.png
│   │   ├── "Coming soon" | "Event Ended" (conditional on countdown.ended)
│   │   ├── CountdownBlock × 3 (days/hours/minutes)
│   │   ├── detailTexts (time/venue/livestream)
│   │   └── ABOUT AWARD + ABOUT KUDOS buttons
│   ├── ThemeDescription
│   ├── AwardsSection
│   │   ├── section header (label + title)
│   │   ├── loading: ActivityIndicator
│   │   ├── error: text + Retry button
│   │   ├── empty: text
│   │   └── ScrollView horizontal → AwardCard[]
│   │       └── (award-top-talent.png | award-ring-bg.png) + name + desc + Chi tiết
│   └── KudosSection (conditional: isKudosEnabled)
│       ├── section header
│       ├── kudos-banner.png (ImageBackground) | fallback View
│       ├── ĐIỂM MỚI badge
│       ├── description
│       └── Chi tiết button
└── HomeFab (absolute bottom-right)
    ├── MM_MEDIA_Pen.png → WriteKudo
    └── mm_media_kudos.png → KudosFeed
```

## TC Coverage

| TC IDs | Satisfied by |
|--------|-------------|
| TC_GUI_001 | Full layout renders (HomeScreen + all sections wired) |
| TC_GUI_002 | `AwardsSection` isLoading → ActivityIndicator |
| TC_GUI_003 | `AwardsSection` isEmpty → empty text |
| TC_GUI_004 | `AwardsSection` isError → error + Retry button |
| TC_GUI_005 | `HomeHeader` badge dot visible only when hasUnread |
| TC_GUI_006 | bell accessibilityLabel updates with unread state |
| TC_FUN_001 | `useCountdown` ticks every second via `HeroCountdown` |
| TC_FUN_002 | `countdown.ended` → hides "Coming soon", shows "Event Ended" |
| TC_FUN_003 | Retry button calls `refetch` from `useAwards()` |
| TC_FUN_004 | AwardCard "Chi tiết" → `navigate('AwardDetail', { awardId })` |
| TC_FUN_005 | `AwardsSection` horizontal ScrollView |
| TC_FUN_006 | bell → `navigate('Notifications')` |
| TC_FUN_007 | search → `navigate('Search')` |
| TC_FUN_008 | ABOUT AWARD → `navigate('AwardsOverview')` |
| TC_FUN_009 | ABOUT KUDOS → `navigate('KudosOverview')` |
| TC_FUN_010 | `KudosSection` bannerError state → fallback View |
| TC_FUN_011 | `isKudosEnabled` gates KudosSection rendering |
| TC_FUN_012 | `HomeFab` pen → `navigate('WriteKudo')` |
| TC_FUN_013 | `HomeFab` kudos → `navigate('KudosFeed')` |
| TC_FUN_020 | Double-tap guard in `HomeFab` (600ms window) |
| TC_FUN_016-018 | Tab icons: PNG, gold active, reduced opacity inactive |
| TC_FUN_019 | LanguageSelector (reused) triggers language modal |

## Test Status

- `npx tsc --noEmit`: **PASS** (exit 0, no output)
- All files under 200 lines
- Login screen, i18n context, auth unchanged

## Notes

- `hero-countdown.tsx` is at 194 lines (under 200 limit).
- EVENT_DATE is module-level const (2025-12-26T13:00Z); since today is 2026-06-22, `countdown.ended` will be true on first render — "Event Ended" will show correctly per TC_FUN_002.
- `mm_media_kudos.png` is used for the Kudos FAB icon as `MM_MEDIA_IC_Kudos Logo.png` has a space in the filename which require() handles but is fragile; the kudos icon is the closest match. If design review requires the exact `MM_MEDIA_IC_Kudos Logo.png`, update `home-fab.tsx` line 53.
- Banner `onError` handler fires when the RN Image component fails to decode; tested by setting a bad source.
