# Home Screen Style Pass — Implementation Report

## Task
Pixel-perfect visual styling pass on Home screen components against MoMorph/Figma JSON styles. No behavior/navigation/data changes.

## Files Modified

| File | Lines |
|------|-------|
| `src/screens/home/components/home-header.tsx` | 122 |
| `src/screens/home/components/hero-countdown.tsx` | 169 |
| `src/screens/home/components/countdown-block.tsx` | 69 |
| `src/screens/home/components/theme-description.tsx` | 37 |
| `src/screens/home/components/awards-section.tsx` | 171 |
| `src/screens/home/components/award-card.tsx` | 143 |
| `src/screens/home/components/kudos-section.tsx` | 182 |
| `src/screens/home/components/home-fab.tsx` | 109 |
| `src/navigation/main-tabs.tsx` | 126 |

## Key Style Corrections Per Component

### home-header.tsx (6885:9057)
- `actions` gap: 4 → **10** (node I6885:9057;88:1828 gap 10px)
- `iconButton` padding: 4 → **0** (icons are flush 24x24)
- badge borderRadius: 4 → **100** (node 100px radius)
- badge position: top 4/right 4 → **top -2/right -2** (badge overlaps icon top-right)

### hero-countdown.tsx (6885:8983/8986/8988/9025/9026/9027)
- Coming-soon text: fontSize 13/weight 300/letterSpacing 2 → **14/300/0.25** (node 6885:8987)
- Countdown section wrapped in `countdownTimeSection` with gap 8 (node 6885:8986 gap 8)
- Countdown row gap: 8 → **16**, separators removed (node 6885:8988 gap 16)
- ABOUT AWARD button: outlined → **filled gold** `rgba(255,234,158,1)`, text color #00101A, borderRadius 6→**4**, width fixed 160, height 40
- ABOUT KUDOS button: same gold outline → **`rgba(255,234,158,0.10)` bg + `#998C5F` border**, borderRadius 6→**4**, white text, width 159
- Button label: fontSize 12/weight 600 → **14/500**, letterSpacing 1→**0**
- Arrow icons: 14x14 → **24x24** (matching node dimensions)
- Content gap: 16 → **32** (node 6885:8983 gap 32)

### countdown-block.tsx (6885:8989/8990/8997)
- digitCell height: 72 → **56** (node 6885:8990 height 56px)
- digitCell width: 72 (unchanged, correct per nodes 8989/8998)
- Container gap: 6 → **4**
- Label: fontSize 10/weight 600/letterSpacing 1.5 → **18/400/0.5**, color white (node 6885:8997 DAYS)

### theme-description.tsx (6885:9028/9029)
- Container paddingVertical 20 → **paddingTop 40 paddingBottom 8** (40px gap from hero end)
- Text fontSize: 13 → **14**, letterSpacing 0.2 → **0.25**, color `rgba(255,255,255,0.8)` → **#FFFFFF** (node 6885:9029)

### awards-section.tsx (6885:9030/9031)
- Container paddingVertical 20 → **paddingTop 24**
- Header gap: 4 → same, but marginBottom 16 → **24** (section gap 24)
- sectionLabel: fontSize 11/color #998C5F/letterSpacing 1 → **12/white/0** (node I6885:9031;75:1884)
- sectionTitle: fontSize 20/weight 700/color white → **22/weight 500/#FFEA9E** (node I6885:9031;75:1887)
- scrollContent gap: 12 → **16** (node 6885:9032 gap 16)
- stateText/errorText: fontSize 13 → **14**, lineHeight added **20**
- retryButton borderRadius: 6 → **4**, retryText fontSize 13→**14**/weight 600→**500**

### award-card.tsx (6885:9033)
- card: removed bg/border/padding/borderRadius — design has no card container styling (column layout only)
- awardImage: 120x120→**160x160** with borderRadius **11** and gold border (node I6885:9033;72:2115)
- name: fontSize 13/weight 600/color cream → **14/500/cream** (node I6885:9033;72:2050)
- description: fontSize 11 → **14**, lineHeight 16→**20**, color `rgba(255,255,255,0.65)`→**white** (node I6885:9033;72:2051)
- detailText: fontSize 12/weight 500/color cream → **14/500/white** (node I6885:9033;72:2052;72:2029 color white)
- arrowIcon: 12x12/tint cream → **24x24/tint white**
- Added `textFrame` wrapper View for name+description (gap 2)
- JSX: added textFrame wrapper, changed resizeMode to `cover` for round badge images

### kudos-section.tsx (6885:9039/9040/9041/9043/9053/9055)
- Removed `newBadge`/`newBadgeText` (no corresponding node — description text 6885:9054 contains "ĐIỂM MỚI" inline)
- sectionLabel: fontSize 11→**12**, color #998C5F→**white**, letterSpacing 1→**0** (node I6885:9040;75:1884)
- sectionTitle: fontSize 20/weight 700 → **22/weight 500/#FFEA9E** (node I6885:9040;75:1887)
- banner height: 146 → **145**, borderRadius 12→**5** (node 6885:9043 borderRadius 4.653px)
- bannerFallback: bg `rgba(153,140,95,0.15)` → **#0F0F0F** (node 6885:9043 backgroundColor)
- description: fontSize 13→**14**, lineHeight 20 (same), color `rgba(255,255,255,0.75)`→**white**, letterSpacing 0→**0.25**
- detailButton: outlined `borderColor #FFEA9E`/borderRadius 6 → **filled gold `rgba(255,234,158,1)`**, width 160, height 40, borderRadius **4**
- detailText: fontSize 12/color cream → **14/color #00101A** (label inside filled gold button)
- arrowIcon: 14x14/tint cream → **24x24/tint #00101A**
- container gap: 12 → **24** (node 6885:9039 gap 24)

### home-fab.tsx (6885:9058 / I6885:9058;75:2162)
- borderRadius: 28 → **100** (node I6885:9058;75:2162 borderRadius 100px)
- paddingVertical: 10 → **8**, paddingHorizontal: 14 → **8** (node padding 8px)
- bottom: 16 → **80** (above nav bar height 72 + 8px gap)
- right: 16 → **20** (inset 20px from edge)
- shadowColor: #000 → **#FAE287** (gold glow per node box-shadow `0 0 6px 0 #FAE287`)
- divider height: 22 → **32** (matching frame height)

### main-tabs.tsx (6885:9056)
- INACTIVE_COLOR: `rgba(255,234,158,0.4)` → **`rgba(255,255,255,0.5)`** (inactive tabs are white semi-transparent)
- BAR_BACKGROUND: #00101A → **`rgba(255,234,158,0.15)`** (node I6885:9056;75:2007 glass-morphism)
- tabBarStyle: added `height: 72`, borderTopWidth 1→**0**, added borderTopLeftRadius/RightRadius **20**
- tabBarLabelStyle: fontSize 11→**12**, fontFamily Montserrat added, fontWeight **400**, lineHeight **16**, marginBottom **8**

## Nodes Not Confidently Mapped

- `6885:8979`/`6885:8980` hero background images — both reference `<path-to-image>` in JSON; hero-bg.png asset used as-is from existing implementation.
- FAB inner separator is a text character `|` in the design (node I6885:9058;75:2165 9px wide), kept as a View divider as functionally equivalent.
- The `newBadge` styled element has no distinct node in the design; its content ("ĐIỂM MỚI CỦA SAA 2025") is the first line of description text node 6885:9054. Removed the badge view; translation key `home.kudos.new_badge` is no longer used in JSX (but left in i18n without touching i18n scope).

## Tests Status
- TypeScript: **PASS** (`npx tsc --noEmit` exits 0, no errors)
- Unit tests: not run (styling-only pass, no logic changes)

**Status:** DONE
**Summary:** All 8 Home screen components + main-tabs nav bar refined to exact Figma/MoMorph style values. All files ≤200 lines, tsc clean.
**Concerns:** None blocking. The `newBadge` removal changes visual structure vs prior implementation, but aligns with actual design node hierarchy.
