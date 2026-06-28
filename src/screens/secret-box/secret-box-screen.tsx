/**
 * Secret Box screen — node 6885:9402 ([iOS] Open secret box).
 * Tap the box to open one → the server assigns a random reward → the reward is
 * revealed. Decrements the unopened count (personal stats). Layout: kv-bg
 * ImageBackground + back header + centered box / reward content.
 */
import React from 'react';
import {
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../i18n/i18n-context';
import { SecretBoxDisplay } from './components/secret-box-display';
import { SecretBoxReward } from './components/secret-box-reward';
import { useSecretBoxScreen } from './use-secret-box-screen';

const FONT = 'Montserrat';

export function SecretBoxScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    unopened,
    isOpening,
    opened,
    reward,
    remaining,
    onOpen,
    onOpenAnother,
    onBack,
  } = useSecretBoxScreen();

  return (
    <ImageBackground
      source={require('../../assets/kudos/kv-bg.png')}
      style={styles.root}
      resizeMode="cover">
      {/* Header — back chevron + "Secret Box" */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.chevron}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('secret_box.header')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {opened && reward ? (
          <SecretBoxReward
            reward={reward}
            remaining={remaining}
            onOpenAnother={onOpenAnother}
          />
        ) : (
          <SecretBoxDisplay
            unopened={unopened}
            isOpening={isOpening}
            onOpen={onOpen}
          />
        )}
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    justifyContent: 'center',
  },
});
