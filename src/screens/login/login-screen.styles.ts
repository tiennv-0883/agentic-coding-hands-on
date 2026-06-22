import { StyleSheet } from 'react-native';

export const FONT_FAMILY = 'Montserrat';

export const loginStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#00101A',
  },
  background: {
    // Full-bleed background. <Image> under the New Architecture (Fabric) does
    // not derive its size from absolute insets alone, so width/height:100%
    // (relative to the flex:1 root) is what reliably fills the screen.
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  // ── Header row (logo + language selector) ──────────────────────────────────
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    // paddingTop is set inline in LoginScreen with safe-area inset + 12
  },
  logo: {
    width: 48,
    height: 44,
  },
  // ── ROOT FURTHER graphic ───────────────────────────────────────────────────
  tagline: {
    position: 'absolute',
    left: 20,
    top: 252,
    width: 247,
    height: 109,
  },
  // ── Description ───────────────────────────────────────────────────────────
  description: {
    position: 'absolute',
    left: 20,
    top: 393,
    width: 335,
    fontFamily: FONT_FAMILY,
    fontWeight: '300',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.25,
    color: '#FFFFFF',
  },
  // ── Login button area ──────────────────────────────────────────────────────
  buttonWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 626,
    alignItems: 'center',
  },
  // ── Error message ─────────────────────────────────────────────────────────
  errorWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 676,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '400',
    fontSize: 12,
    color: '#FF6B6B',
    textAlign: 'center',
  },
  // ── Copyright ──────────────────────────────────────────────────────────────
  copyright: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 780,
    textAlign: 'center',
    fontFamily: FONT_FAMILY,
    fontWeight: '400',
    fontSize: 12,
    color: '#FFFFFF',
  },
});
