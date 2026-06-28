/**
 * Account screen — reached by tapping the avatar on the Profile tab.
 * Shows the signed-in user's avatar, name and email, plus a Log out button
 * (with a confirmation alert). Logging out clears the Supabase + Google session;
 * the session-gated root navigator then returns to Login.
 */
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../i18n/i18n-context';
import { useAuth } from '../../auth/auth-context';
import { useCurrentSunner } from '../../data/use-current-sunner';
import type { AppStackNavigationProp } from '../../navigation/types';
import { styles } from './account-screen.styles';

export function AccountScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<AppStackNavigationProp>();
  const { session, signOut } = useAuth();
  const { profile, isLoading } = useCurrentSunner();

  const fullName = profile?.fullName ?? '';
  const avatarUrl = profile?.avatarUrl ?? null;
  const email = session?.user?.email ?? t('account.email_unavailable');

  const onLogout = useCallback(() => {
    Alert.alert(
      t('account.logout_confirm_title'),
      t('account.logout_confirm_message'),
      [
        { text: t('account.logout_confirm_cancel'), style: 'cancel' },
        {
          text: t('account.logout_confirm_yes'),
          style: 'destructive',
          onPress: () => {
            // Wrap in Promise.resolve so a non-promise signOut (or a rejection)
            // never produces an unhandled rejection.
            void Promise.resolve(signOut()).catch(() => undefined);
          },
        },
      ],
    );
  }, [t, signOut]);

  return (
    <ImageBackground
      source={require('../../assets/kudos/kv-bg.png')}
      style={styles.root}
      resizeMode="cover">
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.chevron}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('account.header')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      {isLoading && !profile ? (
        <ActivityIndicator
          style={styles.center}
          color="#FFEA9E"
          accessibilityLabel={t('account.header')}
        />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}>
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              style={styles.avatar}
              testID="account-avatar"
            />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitial}>
                {(fullName.charAt(0) || '?').toUpperCase()}
              </Text>
            </View>
          )}

          <Text style={styles.name} numberOfLines={2}>
            {fullName}
          </Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{t('account.email_label')}</Text>
            <Text style={styles.infoValue} numberOfLines={1}>
              {email}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={onLogout}
            accessibilityRole="button"
            accessibilityLabel={t('account.logout')}>
            <Text style={styles.logoutLabel}>{t('account.logout')}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </ImageBackground>
  );
}
