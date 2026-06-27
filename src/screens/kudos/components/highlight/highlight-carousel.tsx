import React, { useCallback, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from '../../../../i18n/i18n-context';
import {
  KudosCard,
  KudosCardProps,
} from '../kudos-card';
import { CarouselSideArrow } from './carousel-side-arrow';

const FONT = 'Montserrat';

// Card width + horizontal margins match design node 6885:9092 (~273px card in 335px container)
// Side cards peek at ~20px each side → card width = screen_content - peek*2
const CARD_WIDTH = 273;
const CARD_MARGIN = 8; // gap between cards
const SIDE_PEEK = 20; // faded card visible on each side

interface HighlightCarouselProps {
  items: KudosCardProps[];
  /** Controlled active index; if omitted, component manages its own state */
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Passed through to each KudosCard */
  onCardHeart?: (index: number) => void;
  onCardCopyLink?: (index: number) => void;
  onCardDetail?: (index: number) => void;
  onCardHashtagPress?: (tag: string) => void;
}

/**
 * Horizontal paged carousel for Highlight Kudos cards.
 * Design nodes: 6885:9090 (carousel), 6885:9098 (pagination).
 * TC_FUN_038: paging snap; side cards faded (opacity ~0.5); prev/next arrows + "n/N" label.
 * Empty state: centered VN text when items=[].
 *
 * Uses ScrollView with pagingEnabled + snapToInterval for sub-page snapping.
 * Controlled or uncontrolled via activeIndex/onIndexChange.
 */
export function HighlightCarousel({
  items,
  activeIndex: controlledIndex,
  onIndexChange,
  onCardHeart,
  onCardCopyLink,
  onCardDetail,
  onCardHashtagPress,
}: HighlightCarouselProps): React.JSX.Element {
  const { t } = useTranslation();
  const [internalIndex, setInternalIndex] = useState(0);
  const [viewportW, setViewportW] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const activeIndex = controlledIndex ?? internalIndex;
  const total = items.length;

  // Side padding that centers the active card in the viewport.
  // paddingHorizontal = (viewport - cardWidth) / 2  → card 0 sits centered,
  // and every card i (offset i*step) lands centered too.
  const sidePad =
    viewportW > 0 ? Math.max(SIDE_PEEK, (viewportW - CARD_WIDTH) / 2) : SIDE_PEEK;

  const setIndex = useCallback(
    (i: number) => {
      setInternalIndex(i);
      onIndexChange?.(i);
    },
    [onIndexChange],
  );

  const scrollToIndex = useCallback(
    (i: number) => {
      const clamped = Math.max(0, Math.min(i, total - 1));
      scrollRef.current?.scrollTo({
        x: clamped * (CARD_WIDTH + CARD_MARGIN * 2),
        animated: true,
      });
      setIndex(clamped);
    },
    [total, setIndex],
  );

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = e.nativeEvent.contentOffset.x;
      const step = CARD_WIDTH + CARD_MARGIN * 2;
      const newIndex = Math.round(offsetX / step);
      if (newIndex !== activeIndex) {
        setIndex(newIndex);
      }
    },
    [activeIndex, setIndex],
  );

  if (total === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{t('kudos.highlight.empty')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      {/* Card scroll area + side arrow overlays (nodes 6885:9096 / 6885:9094) */}
      <View style={styles.carouselArea}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        // snapToInterval = card stride; centering done by the dynamic side padding
        snapToInterval={CARD_WIDTH + CARD_MARGIN * 2}
        snapToAlignment="start"
        decelerationRate="fast"
        onLayout={e => setViewportW(e.nativeEvent.layout.width)}
        onMomentumScrollEnd={handleScroll}
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: sidePad }]}
        accessibilityRole="list"
        accessibilityLabel={`Highlight Kudos carousel, ${total} items`}>
        {items.map((item, i) => {
          const isActive = i === activeIndex;
          return (
            <View
              key={i}
              style={styles.cardWrapper}
              // Side cards are no longer opacity-dimmed — the left/right gradient
              // overlays (nodes 6885:9096 / 6885:9094) provide the edge fade.
              accessibilityElementsHidden={!isActive}
              importantForAccessibility={isActive ? 'yes' : 'no-hide-descendants'}>
              <KudosCard
                {...item}
                variant="highlight"
                onHeart={onCardHeart ? () => onCardHeart(i) : item.onHeart}
                onCopyLink={
                  onCardCopyLink ? () => onCardCopyLink(i) : item.onCopyLink
                }
                onDetail={onCardDetail ? () => onCardDetail(i) : item.onDetail}
                onHashtagPress={onCardHashtagPress ?? item.onHashtagPress}
              />
            </View>
          );
        })}
      </ScrollView>

        {/* Left arrow overlay — node 6885:9096 */}
        <CarouselSideArrow
          side="left"
          onPress={() => scrollToIndex(activeIndex - 1)}
          disabled={activeIndex === 0}
        />
        {/* Right arrow overlay — node 6885:9094 */}
        <CarouselSideArrow
          side="right"
          onPress={() => scrollToIndex(activeIndex + 1)}
          disabled={activeIndex === total - 1}
        />
      </View>

      {/* Pagination — node 6885:9098 */}
      <View style={styles.pagination}>
        {/* Prev arrow */}
        <TouchableOpacity
          style={[styles.arrowBtn, activeIndex === 0 && styles.arrowDisabled]}
          onPress={() => scrollToIndex(activeIndex - 1)}
          disabled={activeIndex === 0}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Previous kudos">
          <Text style={styles.arrowText}>‹</Text>
        </TouchableOpacity>

        {/* "n/N" label */}
        <Text style={styles.pageLabel}>
          {activeIndex + 1}/{total}
        </Text>

        {/* Next arrow */}
        <TouchableOpacity
          style={[
            styles.arrowBtn,
            activeIndex === total - 1 && styles.arrowDisabled,
          ]}
          onPress={() => scrollToIndex(activeIndex + 1)}
          disabled={activeIndex === total - 1}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Next kudos">
          <Text style={styles.arrowText}>›</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 12,
  },
  // Relative anchor for the absolute side-arrow overlays
  carouselArea: {
    position: 'relative',
  },
  // Horizontal scroll — paddingHorizontal applied inline (dynamic centering)
  scrollContent: {
    gap: CARD_MARGIN * 2,
    alignItems: 'center',
  },
  // Each card slot — fixed width so snap works correctly
  cardWrapper: {
    width: CARD_WIDTH,
  },
  // Empty state — centered in the carousel height
  emptyContainer: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
  },
  // Pagination row — node 6885:9098: plain chevrons + "n/N" label, gap 32, centered
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  // Arrow — plain chevron glyph (no button chrome in design), light hit area
  arrowBtn: {
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowDisabled: {
    opacity: 0.3,
  },
  // Chevron ‹ › — white, lighter than the gold page label
  arrowText: {
    fontFamily: FONT,
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  // "n/N" page counter — node 93:2086: Montserrat 700, 14, lineHeight 20, ls 0.25, cream
  pageLabel: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.25,
    color: '#FFEA9E',
    textAlign: 'center',
  },
});
