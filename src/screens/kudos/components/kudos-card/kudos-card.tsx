import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { CardActionRow } from './card-action-row';
import { CardPersonRow } from './card-person';
import { CardPhotos } from './card-photos';
import { styles, FONT, COLORS } from './kudos-card.styles';

// ─── Props contract (phases 06/08/10 depend on this interface) ───────────────

export interface KudosCardPerson {
  name: string;
  roleCode: string;
  badge?: string;
  avatarUrl?: string;
}

export interface KudosCardReceiver extends KudosCardPerson {
  /** 0 = no star; 1/2/3 = filled hoa thị (10/20/50 kudos tier) */
  starTier: 0 | 1 | 2 | 3;
}

export interface KudosCardProps {
  /** Kudo id — used as a stable list key (optional; presentational cards omit it). */
  id?: string;
  /** highlight = carousel, 3-line trunc; feed = All-Kudos, 5-line + photos; detail = full body, no truncation, no "Xem chi tiết" */
  variant: 'highlight' | 'feed' | 'detail';
  sender: KudosCardPerson;
  receiver: KudosCardReceiver;
  /** Preformatted timestamp, e.g. "10:00 - 10/30/2025" */
  time: string;
  /** Display UPPERCASE — enforced via textTransform in styles */
  title: string;
  body: string;
  /** Max 5 shown on one line; overflow "…" */
  hashtags: string[];
  /** Formatted with dot separator: 1000 → "1.000" */
  heartCount: number;
  liked: boolean;
  /** True when the card belongs to the current user — heart disabled */
  likeDisabled?: boolean;
  /** Shown in feed + detail variants */
  photoUrls?: string[];
  /** Feed variant: mask sender name/avatar */
  isAnonymous?: boolean;
  onHeart?: () => void;
  onCopyLink?: () => void;
  onDetail?: () => void;
  onHashtagPress?: (tag: string) => void;
  onSenderPress?: () => void;
  onReceiverPress?: () => void;
  onPhotoPress?: (index: number) => void;
}

// ─── Default mock data (from Figma design content — section-styles.md) ───────

export const KUDOS_CARD_MOCK: KudosCardProps = {
  variant: 'feed',
  sender: {
    name: 'Huỳnh Dương Xuân...',
    roleCode: 'CECV10',
    badge: 'Rising Hero',
  },
  receiver: {
    name: 'Dương Xuân Huỳnh...',
    roleCode: 'CECV10',
    badge: 'Legend Hero',
    starTier: 2,
  },
  time: '10:00 - 10/30/2025',
  title: 'IDOL GIỚI TRẺ',
  body: 'Cảm ơn người em bình thường nhưng phi thường :D Cảm ơn sự chăm chỉ, cần mẫn của em đã tạo động lực rất…',
  hashtags: ['#Dedicated', '#Inspring', '#Dedicated', '#Inspring', '#Inspring'],
  heartCount: 1000,
  liked: false,
  photoUrls: [],
  isAnonymous: false,
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Shared KudosCard — used by highlight carousel (phase 06) and all-kudos
 * feed (phases 08/10). Static/presentational: all data via props, all
 * interactions via injected callbacks.
 *
 * Design node: 6885:8424 (component), B.3 instance 6885:9092.
 * TC references: TC_FUN_kudos_card_like, TC_FUN_kudos_card_detail.
 */
export function KudosCard(props: KudosCardProps): React.JSX.Element {
  const {
    variant,
    sender,
    receiver,
    time,
    title,
    body,
    hashtags,
    heartCount,
    liked,
    likeDisabled,
    photoUrls,
    isAnonymous,
    onHeart,
    onCopyLink,
    onDetail,
    onHashtagPress,
    onSenderPress,
    onReceiverPress,
    onPhotoPress,
  } = props;

  // lineHeight 14 — highlight: ~3 lines, feed: ~5 lines (overflow hidden).
  // detail: no cap → full body.
  const truncate = variant !== 'detail';
  const bodyMaxHeight = variant === 'highlight' ? 14 * 3 : 14 * 5;
  const showPhotos = variant === 'feed' || variant === 'detail';
  const visibleTags = hashtags.slice(0, 5);
  const hashtagLine = visibleTags.join(' ');

  return (
    <View style={styles.container}>
      {/* 1. Give/Receive row — node 89:2950 */}
      <CardPersonRow
        sender={sender}
        receiver={receiver}
        isAnonymous={isAnonymous}
        onSenderPress={onSenderPress}
        onReceiverPress={onReceiverPress}
      />

      {/* 2. Hairline divider — node 89:2955 */}
      <View style={styles.divider} />

      {/* 3. Content block — node 89:2956 */}
      <View style={styles.contentBlock}>
        {/* Time — node 89:2957 */}
        <Text style={styles.time}>{time}</Text>

        {/* Title — node 89:2958, always UPPERCASE */}
        <Text style={styles.title}>{title}</Text>

        {/* Body box — node 89:2960. Markdown renders formatted text;
            overflow hidden + maxHeight emulates numberOfLines truncation. */}
        <View
          style={[
            styles.bodyBox,
            truncate && { maxHeight: bodyMaxHeight, overflow: 'hidden' },
          ]}>
          <Markdown style={markdownStyles}>
            {body}
          </Markdown>
        </View>

        {/* Photos strip (feed + detail variants) */}
        {showPhotos && photoUrls && photoUrls.length > 0 ? (
          <CardPhotos photoUrls={photoUrls} onPhotoPress={onPhotoPress} />
        ) : null}

        {/* Hashtags — node 89:2970, 1 line max-5, tap to filter */}
        <TouchableOpacity
          onPress={() => {
            // Pressing the row with no specific tag press navigates to
            // first tag; individual tag press handled inline below
          }}
          disabled={!onHashtagPress}
          accessibilityRole="button"
          accessibilityLabel={hashtagLine}>
          <Text style={styles.hashtags} numberOfLines={1}>
            {visibleTags.map((tag, i) => (
              <Text
                key={`${tag}-${i}`}
                onPress={() => onHashtagPress?.(tag)}>
                {tag}
                {i < visibleTags.length - 1 ? ' ' : ''}
              </Text>
            ))}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 4. Hairline divider — node 89:2971 */}
      <View style={styles.divider} />

      {/* 5. Action row — node 89:2972 */}
      <CardActionRow
        heartCount={heartCount}
        liked={liked}
        likeDisabled={likeDisabled}
        onHeart={onHeart}
        onCopyLink={onCopyLink}
        onDetail={onDetail}
      />
    </View>
  );
}

// ─── Markdown styles — match bodyText design token ────────────────────────────

const markdownStyles = {
  body: {
    fontFamily: FONT,
    fontWeight: '400' as const,
    fontSize: 10,
    lineHeight: 14,
    color: COLORS.dark,
    margin: 0,
    padding: 0,
  },
  paragraph: {
    marginTop: 0,
    marginBottom: 0,
  },
  strong: {
    fontFamily: FONT,
    fontWeight: '700' as const,
  },
  em: {
    fontFamily: FONT,
    fontStyle: 'italic' as const,
  },
  s: {
    textDecorationLine: 'line-through' as const,
  },
  blockquote: {
    borderLeftWidth: 2,
    borderLeftColor: COLORS.cream,
    paddingLeft: 6,
    marginLeft: 0,
  },
  bullet_list: {
    marginTop: 0,
    marginBottom: 0,
  },
  ordered_list: {
    marginTop: 0,
    marginBottom: 0,
  },
  list_item: {
    marginTop: 0,
    marginBottom: 0,
  },
  link: {
    color: COLORS.red,
  },
};
