import { StyleSheet } from 'react-native';

const FONT = 'Montserrat';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#00101A',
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: '#998C5F',
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,234,158,0.12)',
  },
  avatarInitial: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 36,
    color: '#FFEA9E',
  },
  name: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 26,
    color: '#FFEA9E',
    textAlign: 'center',
    marginTop: 16,
  },
  infoRow: {
    width: '100%',
    marginTop: 24,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(153,140,95,0.4)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    gap: 4,
  },
  infoLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
  },
  infoValue: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 15,
    color: '#FFFFFF',
  },
  logoutButton: {
    width: '100%',
    height: 50,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    borderWidth: 1,
    borderColor: '#FF4D4F',
    backgroundColor: 'rgba(255,77,79,0.10)',
  },
  logoutLabel: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 15,
    color: '#FF6B6B',
  },
});
