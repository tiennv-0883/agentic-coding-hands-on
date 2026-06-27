/**
 * Maps a KudosView (data layer) to KudosCardProps (UI component).
 * All callbacks are injected here so section components stay presentational.
 */
import type { KudosView } from '../../data/kudos-types';
import type { KudosCardProps } from './components/kudos-card';

export interface KudosCardHandlers {
  onHeart: (kudoId: string) => void;
  onCopyLink: (kudoId: string) => void;
  onDetail: (kudoId: string) => void;
  onHashtagPress: (tag: string, hashtagMap: Record<string, string>) => void;
  onSenderPress: (sunnerId: string) => void;
  onReceiverPress: (sunnerId: string) => void;
  hashtagMap: Record<string, string>;
}

export function mapKudosViewToCard(
  view: KudosView,
  variant: 'highlight' | 'feed',
  handlers: KudosCardHandlers,
): KudosCardProps {
  return {
    variant,
    sender: {
      name: view.sender.name,
      roleCode: view.sender.roleCode,
      badge: view.sender.badge,
      avatarUrl: view.sender.avatarUrl,
    },
    receiver: {
      name: view.receiver.name,
      roleCode: view.receiver.roleCode,
      badge: view.receiver.badge,
      avatarUrl: view.receiver.avatarUrl,
      starTier: view.receiver.starTier,
    },
    time: view.time,
    title: view.title,
    body: view.body,
    hashtags: view.hashtags,
    heartCount: view.heartCount,
    liked: view.liked,
    likeDisabled: view.likeDisabled,
    photoUrls: view.photoUrls,
    isAnonymous: view.isAnonymous,
    onHeart: view.likeDisabled
      ? undefined
      : () => handlers.onHeart(view.kudoId),
    onCopyLink: () => handlers.onCopyLink(view.kudoId),
    onDetail: () => handlers.onDetail(view.kudoId),
    onHashtagPress: (tag: string) =>
      handlers.onHashtagPress(tag, handlers.hashtagMap),
    onSenderPress: () => handlers.onSenderPress(view.senderSunnerId),
    onReceiverPress: () => handlers.onReceiverPress(view.receiverSunnerId),
  };
}
