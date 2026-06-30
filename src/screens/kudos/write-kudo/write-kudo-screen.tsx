/**
 * Write Kudo screen — compose and submit a new kudo.
 * Layout: dark root + kv-bg ImageBackground + WriteKudoHeader (floating) +
 * ScrollView with cream form card + WriteKudoActions below the card.
 */
import React from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const HERO_BG = require('../../../assets/home/hero-bg.png');
import {
  WriteKudoHeader,
  LabeledFieldRow,
  RecipientField,
  TitleInput,
  TitleInputHelper,
  HashtagField,
  HashtagPickerModal,
  ImageField,
  AnonymousCheckbox,
  AnonymousNicknameField,
  WriteKudoActions,
} from './components';
import { useNavigation } from '@react-navigation/native';
import { RecipientDropdown } from './components/recipient-dropdown';
import { RichTextEditor } from './components/rich-text-editor';
import { useWriteKudoForm } from './use-write-kudo-form';
import type { AppStackNavigationProp } from '../../../navigation/types';

const FONT = 'Montserrat';

// ─── Component ────────────────────────────────────────────────────────────────

export function WriteKudoScreen(): React.JSX.Element {
  const form = useWriteKudoForm();
  const navigation = useNavigation<AppStackNavigationProp>();

  return (
    <View style={styles.root}>
      <Image source={HERO_BG} style={styles.heroBg} resizeMode="stretch" accessibilityElementsHidden />

      {/* Floating header */}
      <WriteKudoHeader onBack={form.handleCancel} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">

          {/* ── Form card ────────────────────────────────────────────────── */}
          <View style={styles.card}>
            <Text style={styles.formTitle}>
              {'Gửi lời cám ơn và ghi nhận đến đồng đội'}
            </Text>

            {/* Recipient row — wrapped in a relative container so the absolute
                dropdown can overlay the rows below without being clipped. */}
            <View style={styles.recipientWrapper}>
              <LabeledFieldRow label="Người nhận" required>
                <RecipientField
                  value={form.recipientQuery}
                  onChangeText={form.setRecipientQuery}
                  onFocus={form.openRecipientDropdown}
                  onClear={form.clearRecipient}
                />
              </LabeledFieldRow>
              {form.errors.recipient ? (
                <Text style={styles.errorText}>{form.errors.recipient}</Text>
              ) : null}

              {/* Inline dropdown — absolute, overlays rows below */}
              <RecipientDropdown
                visible={form.recipientDropdownOpen}
                results={form.recipientResults}
                onSelect={form.selectRecipient}
                loading={form.recipientLoading}
              />
            </View>

            {/* Title (Danh hiệu) row */}
            <LabeledFieldRow label="Danh hiệu" required>
              <TitleInput value={form.title} onChangeText={form.setTitle} />
            </LabeledFieldRow>
            <TitleInputHelper />
            {form.errors.title ? (
              <Text style={styles.errorText}>{form.errors.title}</Text>
            ) : null}

            {/* Message rich-text editor */}
            <RichTextEditor
              value={form.message}
              onChangeText={form.setMessage}
              selection={form.selection}
              onSelectionChange={form.setSelection}
              onFormat={form.handleFormat}
              onCommunityStandards={() =>
                navigation.navigate('CommunityStandards')
              }
            />
            {form.errors.message ? (
              <Text style={styles.errorText}>{form.errors.message}</Text>
            ) : null}

            {/* Hashtag field */}
            <HashtagField
              selected={form.hashtags}
              onOpenPicker={form.openHashtagModal}
              onRemove={id => form.toggleHashtag(id)}
            />
            {form.errors.hashtags ? (
              <Text style={styles.errorText}>{form.errors.hashtags}</Text>
            ) : null}

            {/* Image field */}
            <ImageField
              uris={form.imageAssets.map(a => a.uri)}
              onAdd={form.handleAddImage}
              onRemove={form.handleRemoveImage}
            />

            {/* Anonymous checkbox */}
            <AnonymousCheckbox
              value={form.isAnonymous}
              onToggle={form.toggleAnonymous}
            />

            {/* Anonymous nickname — shown only when anonymous mode is active */}
            {form.isAnonymous ? (
              <>
                <AnonymousNicknameField
                  value={form.anonymousNickname}
                  onChangeText={form.setAnonymousNickname}
                />
                {form.errors.anonymousNickname ? (
                  <Text style={styles.errorText}>{form.errors.anonymousNickname}</Text>
                ) : null}
              </>
            ) : null}
          </View>

          {/* ── Actions below card ────────────────────────────────────────── */}
          <WriteKudoActions
            onCancel={form.handleCancel}
            onSubmit={form.handleSubmit}
            submitting={form.isSubmitting}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Hashtag modal remains as a proper bottom-sheet */}
      <HashtagPickerModal
        visible={form.hashtagModalVisible}
        options={form.hashtagOptions}
        selectedIds={form.hashtags.map(h => h.id)}
        onToggle={form.toggleHashtag}
        onClose={form.closeHashtagModal}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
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
  flex: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 16,
  },
  // Cream form card — node 6885:9291: bg #FFF8E1, radius 10.7, pad 18/12, gap 16 (no border)
  card: {
    backgroundColor: '#FFF8E1',
    borderRadius: 11,
    paddingVertical: 18,
    paddingHorizontal: 12,
    gap: 16,
    // No overflow:hidden — the absolute dropdown must escape the card
  },
  // Relative wrapper so the absolute dropdown is positioned against this container.
  // High zIndex ensures it stacks above the Danh hiệu and message rows below.
  recipientWrapper: {
    position: 'relative',
    zIndex: 10,
  },
  formTitle: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 20,
    color: '#00101A',
    textAlign: 'center',
  },
  errorText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 11,
    lineHeight: 15,
    color: '#D4271D',
    marginTop: -6,
  },
});
