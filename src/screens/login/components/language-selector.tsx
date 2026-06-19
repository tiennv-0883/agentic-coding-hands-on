import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const FONT_FAMILY = 'Montserrat';

export type Language = 'VN' | 'EN' | 'JA';

const LANGUAGE_OPTIONS: { code: Language; flag: string; label: string }[] = [
  { code: 'VN', flag: '🇻🇳', label: 'VN' },
  { code: 'EN', flag: '🇺🇸', label: 'EN' },
  { code: 'JA', flag: '🇯🇵', label: 'JA' },
];

export interface LanguageSelectorProps {
  selectedLanguage?: Language;
  onLanguageChange?: (lang: Language) => void;
}

export function LanguageSelector({
  selectedLanguage = 'VN',
  onLanguageChange,
}: LanguageSelectorProps): React.JSX.Element {
  const [open, setOpen] = useState(false);

  // LANGUAGE_OPTIONS always has entries; fallback to first item (VN) is safe
  const current = LANGUAGE_OPTIONS.find(l => l.code === selectedLanguage) ?? LANGUAGE_OPTIONS[0];

  const handleSelect = (lang: Language) => {
    setOpen(false);
    onLanguageChange?.(lang);
  };

  return (
    <View>
      <TouchableOpacity
        style={styles.pill}
        onPress={() => setOpen(prev => !prev)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`Language: ${selectedLanguage}`}
        accessibilityHint="Tap to change language">
        <Text style={styles.flagText}>{current.flag}</Text>
        <Text style={styles.langText}>{current.label}</Text>
        <Text style={styles.chevron}>▾</Text>
      </TouchableOpacity>

      <Modal
        transparent
        visible={open}
        animationType="fade"
        onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <View style={styles.dropdown}>
            {LANGUAGE_OPTIONS.map(option => (
              <TouchableOpacity
                key={option.code}
                style={[
                  styles.dropdownItem,
                  option.code === selectedLanguage && styles.dropdownItemActive,
                ]}
                onPress={() => handleSelect(option.code)}
                accessibilityRole="menuitem"
                accessibilityState={{ selected: option.code === selectedLanguage }}>
                <Text style={styles.dropdownFlag}>{option.flag}</Text>
                <Text style={styles.dropdownLabel}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    gap: 8,
  },
  flagText: {
    fontSize: 16,
  },
  langText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    color: '#FFFFFF',
  },
  chevron: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 16,
  },
  overlay: {
    flex: 1,
  },
  dropdown: {
    position: 'absolute',
    top: 56,
    right: 20,
    backgroundColor: '#00101A',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    minWidth: 100,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  dropdownItemActive: {
    backgroundColor: 'rgba(255, 234, 158, 0.15)',
  },
  dropdownFlag: {
    fontSize: 16,
  },
  dropdownLabel: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    color: '#FFFFFF',
  },
});
