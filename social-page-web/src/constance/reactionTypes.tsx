import { ReactionType } from '~/types/reaction'

export const reactionEmoji: { type: ReactionType; label: string; emoji: string }[] = [
  { type: 'LIKE', label: 'Thích', emoji: '👍🏻' },
  { type: 'LOVE', label: 'Yêu', emoji: '💖' },
  { type: 'HAHA', label: 'Haha', emoji: '🤣' },
  { type: 'WOW', label: 'Wow', emoji: '🤯' },
  { type: 'SAD', label: 'Buồn', emoji: '😭' },
  { type: 'ANGRY', label: 'Dỗi', emoji: '👿' }
]
