import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ImageBackground, StyleSheet, Text, View } from 'react-native';

// Dark keyvisual background — colored swoosh on left, dark right
const KV_BG = require('../../../../assets/kudos/kv-bg.png');
import { useTranslation } from '../../../../i18n/i18n-context';
import { KudosSectionHeader } from '../kudos-section-header';
import { SpotlightNameNode, SpotlightWordCloud } from './spotlight-word-cloud';
import { SpotlightSearch } from './spotlight-search';
import { SPOTLIGHT_MOCK_NAMES } from './spotlight-mock-data';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface SpotlightBoardProps {
  totalKudos?: number;
  names?: SpotlightNameNode[];
  loading?: boolean;
}

// re-export for consumers who import from this file
export { SPOTLIGHT_MOCK_NAMES } from './spotlight-mock-data';

// ─── Debounce delay (ms) ──────────────────────────────────────────────────────

const SEARCH_DEBOUNCE_MS = 300;

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * SpotlightBoard — node 6885:9099/9101.
 * Composes: section header + rounded dark board (radius 8, overflow hidden)
 * containing: total kudos label, search pill, and interactive word cloud.
 *
 * Local state:
 *   searchInput  — raw text (immediate, drives TextInput value)
 *   highlightName — debounced (300ms), passed to word cloud
 *
 * Empty state: "Chưa có dữ liệu" centered in the board.
 * Loading state: ActivityIndicator centered.
 */
export function SpotlightBoard({
  totalKudos = 388,
  names = SPOTLIGHT_MOCK_NAMES,
  loading = false,
}: SpotlightBoardProps): React.JSX.Element {
  const { t } = useTranslation();
  const [searchInput, setSearchInput] = useState('');
  const [highlightName, setHighlightName] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearchChange = useCallback((text: string) => {
    setSearchInput(text);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      setHighlightName(text.trim());
    }, SEARCH_DEBOUNCE_MS);
  }, []);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const isEmpty = !loading && names.length === 0;

  return (
    <View style={styles.container}>
      {/* Section header — node 6885:9100 */}
      <KudosSectionHeader
        label={t('kudos.spotlight.section_label')}
        title={t('kudos.spotlight.section_title')}
      />

      {/* Dark board — node 6885:9101: kv-bg.png with dark overlay */}
      <ImageBackground
        source={KV_BG}
        resizeMode="cover"
        style={styles.board}
        imageStyle={styles.boardImage}>
        {/* Dark overlay so text/word-cloud remain legible over the keyvisual */}
        <View style={styles.boardOverlay}>
          {loading && (
            <View style={styles.centerContent}>
              <ActivityIndicator color="#FFEA9E" size="small" />
            </View>
          )}

          {isEmpty && (
            <View style={styles.centerContent}>
              <Text style={styles.emptyText}>{t('kudos.spotlight.empty')}</Text>
            </View>
          )}

          {!loading && !isEmpty && (
            <>
              {/* Total kudos label — node 6885:9219, top center */}
              <View style={styles.topRow}>
                <SpotlightSearch
                  value={searchInput}
                  onChangeText={handleSearchChange}
                />
                <Text style={styles.totalLabel}>{totalKudos} KUDOS</Text>
                {/* Spacer to balance the search pill and keep label centered */}
                <View style={styles.topRowSpacer} />
              </View>

              {/* Word cloud — node 6885:9217 */}
              <SpotlightWordCloud names={names} highlightName={highlightName} />
            </>
          )}
        </View>
      </ImageBackground>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const FONT_FAMILY = 'Montserrat';

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  // Board — node 6885:9101: borderRadius 8, overflow hidden, h≥220
  board: {
    borderRadius: 8,
    overflow: 'hidden',
    height: 220,
  },
  // imageStyle applied to the inner Image of ImageBackground
  boardImage: {
    borderRadius: 8,
  },
  // Dark overlay (rgba 0,0,0,0.45) keeps word-cloud + labels legible
  boardOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  // Top row: search pill LEFT, total label CENTER, spacer RIGHT
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 4,
  },
  // Spacer mirrors search pill width so label stays centered
  topRowSpacer: {
    minWidth: 100,
  },
  // Total kudos label — node 6885:9219: Montserrat 400, ~10.4px, #FFFFFF, center
  totalLabel: {
    fontFamily: FONT_FAMILY,
    fontWeight: '400',
    fontSize: 10.4,
    color: '#FFFFFF',
    textAlign: 'center',
    flex: 1,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FONT_FAMILY,
    fontWeight: '400',
    fontSize: 12,
    color: 'rgba(255,255,255,0.50)',
  },
});
