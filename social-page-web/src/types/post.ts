import { CommentResponse } from './comment'
import { PostVisibility } from './postVisibility'

type Post = {
  postId: number
  userId: string
  authorName: string
  authorAvatarUrl?: string
  title?: string
  content: string
  voiceUrl?: string
  voiceDuration?: number
  imageUrls: string[]
  hashtags: string[]
  visibility: PostVisibility
  reactionCount: number
  comments: CommentResponse[]
  typeId?: number
  createdAt: number
  updatedAt: number
}

type SharedPost = Post & {
  shareId: number
  contentShare: String
  shareCreateAt: number
}

export type { Post, SharedPost }
