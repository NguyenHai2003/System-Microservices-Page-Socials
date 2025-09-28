type CommentResponse = {
  commentId: number
  postId: number
  shareId: number
  userId: string
  authorName: string
  authorAvatarUrl: string
  content: string
  imageUrl: string
  reactionCount: number
  replies: CommentResponse[]
  createdAt: number
  updatedAt: number
}

type CommentRequest = {
  postId?: number
  userId?: string
  content: string
  imageUrl?: string
}

export type { CommentRequest, CommentResponse }
