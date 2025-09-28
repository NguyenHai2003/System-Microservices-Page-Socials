type ReactionType = 'LIKE' | 'LOVE' | 'HAHA' | 'WOW' | 'SAD' | 'ANGRY'

// Response trả về từ backend dạng: { LIKE: 10, LOVE: 3, ... }
type ReactionUser = {
  reactionType: ReactionType
  avatarUrl: string
  fullName: string
}

type ReactionSummaryResponse = {
  counts: Record<ReactionType, number>
  users: ReactionUser[]
}

export type { ReactionType, ReactionSummaryResponse }
