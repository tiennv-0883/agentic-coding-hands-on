import { StyleSheet } from 'react-native';

/**
 * KudosCard shared styles.
 * Design source: MoMorph node 6885:8424 (component), B.3 card node 6885:9092.
 * Colors & spacing values are authoritative from section-styles.md.
 */

export const FONT = 'Montserrat';

export const COLORS = {
  cream: '#FFEA9E',
  cardBg: '#FFF8E1',
  dark: '#00101A',
  red: '#D4271D',
  grey: '#999999',
  bodyBg: 'rgba(255,234,158,0.40)',
  border: '#FFEA9E',
};

export const styles = StyleSheet.create({
  // Node 6885:9092 — column, align flex-start, gap 8, padding 8 12, bg #FFF8E1, border 1 #FFEA9E, radius 8
  container: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },

  // Node 89:2950 — give/receive row, width 250, height 62, gap 8, align center
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },

  // Node 89:2955 / 89:2971 — full-width hairline divider #FFEA9E
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: COLORS.border,
  },

  // Node 89:2956 — content column, gap 8, align flex-end
  contentBlock: {
    width: '100%',
    flexDirection: 'column',
    // Children stretch full-width: time (left), title (centered via textAlign),
    // body/divider (100%), hashtags (left). Was 'flex-end' which pushed
    // time/title/hashtags to the right (design has them left/centered).
    alignItems: 'stretch',
    gap: 8,
  },

  // Node 89:2957 — time: Montserrat 500 10px lineHeight 11.1 letterSpacing 0.231 #999999
  time: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 10,
    lineHeight: 11.1,
    letterSpacing: 0.231,
    color: COLORS.grey,
    alignSelf: 'flex-start',
  },

  // Node 89:2958 — title: Montserrat 700 10px lineHeight 11.1 letterSpacing 0.231 #00101A center UPPERCASE
  title: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 10,
    lineHeight: 11.1,
    letterSpacing: 0.231,
    color: COLORS.dark,
    textAlign: 'center',
    alignSelf: 'stretch',
    textTransform: 'uppercase',
  },

  // Node 89:2960 — body box: border 0.463 #FFEA9E, bg rgba(255,234,158,0.40), radius 5.554, padding 4
  bodyBox: {
    width: '100%',
    borderWidth: 0.463,
    borderColor: COLORS.border,
    borderRadius: 5.554,
    padding: 4,
    backgroundColor: COLORS.bodyBg,
    gap: 4.629,
  },

  // Body text inside body box (~10px Montserrat, color dark)
  bodyText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 14,
    color: COLORS.dark,
  },

  // Node 89:2970 — hashtags: Montserrat 400 10px #D4271D, 1 line
  hashtags: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 11.1,
    letterSpacing: 0.231,
    color: COLORS.red,
    alignSelf: 'flex-start',
  },

  // Node 89:2972 — action row: space-between, align center, height 24
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    minHeight: 24,
  },

  // Node 89:2973 — heart cluster: row gap ~2
  heartCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },

  // Heart count text: Montserrat 400 10px lineHeight 14.8 #00101A
  heartCount: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 14.8,
    color: COLORS.dark,
  },

  // Heart icon 16x16
  heartIcon: {
    width: 16,
    height: 16,
  },

  // Node 89:2976 — buttons row, gap ~4
  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  // Node 89:3019 — Copy Link button: 79x24 min, padding 4, gap 4, radius 2 (no border in design)
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
    paddingHorizontal: 4,
    gap: 4,
    borderRadius: 2,
  },

  // Node 89:3026 — Xem chi tiết button: 90x24, text + icon (no border in design)
  detailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
    paddingHorizontal: 4,
    gap: 4,
    borderRadius: 2,
  },

  // Button label text: Montserrat 400 10px dark
  btnLabel: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 10,
    color: COLORS.dark,
    lineHeight: 14,
  },

  // Small icon in button: 12x12
  btnIcon: {
    width: 12,
    height: 12,
  },
});
