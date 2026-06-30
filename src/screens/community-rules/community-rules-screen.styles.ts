import { StyleSheet } from 'react-native';

const FONT = 'Montserrat';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#00101A',
  },
  heroBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: 789,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backButton: {
    width: 32,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  chevron: {
    fontFamily: FONT,
    fontSize: 28,
    lineHeight: 32,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  headerTitle: {
    flex: 1,
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 32,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
  pageTitle: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 28,
    color: '#FFEA9E',
    marginBottom: 16,
  },
  sectionHeading: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 21,
    color: '#FFFFFF',
    marginBottom: 10,
  },
  gold: {
    color: '#FFEA9E',
    marginTop: 8,
  },
  nationalTitle: {
    color: '#FFEA9E',
    marginTop: 20,
  },
  body: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(153,140,95,0.4)',
    marginBottom: 20,
  },
  iconsWrap: {
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  actionButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    borderWidth: 1,
    borderColor: '#998C5F',
    backgroundColor: 'transparent',
  },
  closeLabel: {
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 14,
    color: '#FFFFFF',
  },
  writeButton: {
    backgroundColor: '#FFEA9E',
  },
  writeLabel: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 14,
    color: '#00101A',
  },
});
