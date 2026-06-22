import React, { useRef, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Language } from '../../../i18n/types';

const FONT_FAMILY = 'Montserrat';

// Figma-exported icon assets (src/assets/login).
const FLAG_VN = require('../../../assets/login/vn-flag.png');
const FLAG_EN = require('../../../assets/login/gb-flag.png');
const ICON_DROPDOWN = require('../../../assets/login/dropdown.png');

export type { Language };

const LANGUAGE_OPTIONS: {
  code: Language;
  flag: ReturnType<typeof require>;
  label: string;
}[] = [
  { code: 'VN', flag: FLAG_VN, label: 'VN' },
  { code: 'EN', flag: FLAG_EN, label: 'EN' },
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
  // Dropdown anchored to the pill's real screen position (measured on open)
  // so it sits correctly under the pill on any device, notched or not.
  const [dropdownTop, setDropdownTop] = useState(96);
  const pillRef = useRef<React.ElementRef<typeof TouchableOpacity>>(null);

  // LANGUAGE_OPTIONS always has entries; fallback to first item (VN) is safe.
  const current =
    LANGUAGE_OPTIONS.find(l => l.code === selectedLanguage) ??
    LANGUAGE_OPTIONS[0];

  const toggleOpen = () => {
    if (open) {
      setOpen(false);
      return;
    }
    pillRef.current?.measureInWindow((_x, y, _w, h) => {
      setDropdownTop(y + h + 4);
      setOpen(true);
    });
  };

  const handleSelect = (lang: Language) => {
    setOpen(false);
    onLanguageChange?.(lang);
  };

  return (
    <View>
      <TouchableOpacity
        ref={pillRef}
        style={styles.pill}
        onPress={toggleOpen}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`Language: ${selectedLanguage}`}
        accessibilityHint="Tap to change language">
        <Image source={current.flag} style={styles.flag} resizeMode="contain" />
        <Text style={styles.langText}>{current.label}</Text>
        <Image
          source={ICON_DROPDOWN}
          style={styles.chevron}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <Modal
        transparent
        visible={open}
        animationType="fade"
        onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <View style={[styles.dropdown, { top: dropdownTop }]}>
            {LANGUAGE_OPTIONS.map(option => {
              const isSelected = option.code === selectedLanguage;
              return (
                <TouchableOpacity
                  key={option.code}
                  style={[
                    styles.dropdownItem,
                    isSelected && styles.dropdownItemActive,
                  ]}
                  onPress={() => handleSelect(option.code)}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: isSelected }}>
                  <Image
                    source={option.flag}
                    style={styles.flag}
                    resizeMode="contain"
                  />
                  <Text style={styles.dropdownLabel}>{option.label}</Text>
                </TouchableOpacity>
              );
            })}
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
  flag: {
    width: 24,
    height: 18,
  },
  langText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    color: '#FFFFFF',
  },
  chevron: {
    width: 12,
    height: 8,
  },
  overlay: {
    flex: 1,
  },
  // Dropdown container — design tokens: bg #00070C, gold border, radius 8, pad 6.
  dropdown: {
    position: 'absolute',
    right: 20,
    backgroundColor: '#00070C',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#998C5F',
    padding: 6,
    gap: 2,
    minWidth: 110,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 2,
    gap: 8,
  },
  // Selected option highlight — cream at 20% opacity (design).
  dropdownItemActive: {
    backgroundColor: 'rgba(255, 234, 158, 0.2)',
  },
  dropdownLabel: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    letterSpacing: 0.1,
    color: '#FFFFFF',
  },
});
