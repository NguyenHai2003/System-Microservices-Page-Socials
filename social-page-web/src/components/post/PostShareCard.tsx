import React, { useState, useEffect } from 'react'
import { Heart, MessageCircle, MoreHorizontal, Lock } from 'lucide-react'
import { ReactionType } from '~/types/reaction'
import { CommentResponse } from '~/types/comment'
import { useAppSelector } from '~/hooks/redux'
import formatTimeAgo from '~/utils/formatTime'
import Emoji from '../emoji/Emoji'
import { reactionEmoji } from '~/constance/reactionTypes'
import CommentSection from '../comment/CommentSection'
import { Menu } from '@headlessui/react'
import { SharedPost } from '~/types/post'
import { apiReactToPostShare, apiUnReactToPostShare } from '~/api/apiReactionPostShare'

interface PostShareCardProps {
  postShare: SharedPost
  sharedByName?: string
  liked: boolean
  userReactionType: ReactionType | null
  comments: CommentResponse[]
  commentCount: number
  reactionSummary: Record<string, number>
  onCommentAdded: (comment: CommentResponse) => void
  onLike: (id: number) => void
  onCommentDeleted: (commentId: number) => void
}

const PostShareCard: React.FC<PostShareCardProps> = ({
  postShare,
  sharedByName,
  liked,
  userReactionType,
  comments,
  commentCount,
  reactionSummary,
  onCommentAdded,
  onLike,
  onCommentDeleted
}) => {
  const [showReactionsPicker, setShowReactionsPicker] = useState(false)
  const [hoverTimer, setHoverTimer] = useState<ReturnType<typeof setTimeout> | null>(null)
  const { accessToken, userData } = useAppSelector((state) => state.user)
  const [localComments, setLocalComments] = useState<CommentResponse[]>(comments)
  const [currentReaction, setCurrentReaction] = useState<ReactionType | null>(userReactionType)

  useEffect(() => {
    setLocalComments((prev) => {
      const all = [...prev, ...comments]
      const unique = all.filter((c, index, self) => index === self.findIndex((cc) => cc.commentId === c.commentId))
      return unique
    })
  }, [comments])

  const isAnonymous = postShare.visibility === 'ANONYMOUS'
  const avatarContent = postShare.authorAvatarUrl ? (
    <img
      src={postShare.authorAvatarUrl}
      alt={postShare.authorName}
      className='w-full h-full object-cover rounded-full'
    />
  ) : (
    'U'
  )

  const handleReactToPost = async (type: ReactionType) => {
    setCurrentReaction(type)
    setShowReactionsPicker(false)
    try {
      await apiReactToPostShare(postShare.shareId, type, accessToken || '')
      onLike(postShare.shareId)
    } catch (error) {
      console.error('Lỗi gửi cảm xúc:', error)
    }
  }

  const handleCurrentReactionClick = async () => {
    if (!currentReaction) return
    try {
      await apiUnReactToPostShare(postShare.shareId, currentReaction, accessToken || '')
      setCurrentReaction(null)
      onLike(postShare.shareId)
    } catch (error) {
      console.error('Lỗi hủy cảm xúc:', error)
    }
  }

  const handleCommentAdded = async (comment: CommentResponse) => {
    setLocalComments((prev) => [comment, ...prev])
    onCommentAdded(comment)
  }

  const handleCommentUpdated = async (updatedComment: CommentResponse) => {
    setLocalComments((prev) => prev.map((c) => (c.commentId === updatedComment.commentId ? updatedComment : c)))
  }

  const handleCommentDeleted = async (commentId: number) => {
    setLocalComments((prev) => prev.filter((c) => c.commentId !== commentId))
    onCommentDeleted(commentId)
  }

  const totalReactions = Object.values(reactionSummary).reduce((sum, count) => sum + count, 0)
  const displayedReactionCount =
    totalReactions + (currentReaction && !userReactionType ? 1 : 0) - (!currentReaction && userReactionType ? 1 : 0)

  return (
    <div className='bg-white/95 rounded-2xl p-6 shadow-lg border border-pink-100 backdrop-blur-sm hover:shadow-xl transition-all duration-300'>
      {sharedByName && sharedByName !== 'Bạn' && (
        <div className='text-sm text-gray-500 mb-2'>{sharedByName} đã chia sẻ</div>
      )}
      <div className='flex items-center gap-4 mb-4 relative'>
        <div
          className={`w-12 h-12 ${isAnonymous ? 'bg-gradient-to-r from-purple-400 to-indigo-400' : 'bg-gradient-to-r from-pink-400 to-rose-400'} rounded-full flex items-center justify-center text-white font-bold overflow-hidden`}
        >
          {sharedByName === 'Bạn' ? (
            userData?.avatarUrl ? (
              <img
                src={userData.avatarUrl}
                alt={userData.fullName}
                className='w-full h-full object-cover rounded-full'
              />
            ) : (
              userData?.fullName?.charAt(0).toUpperCase() || 'U'
            )
          ) : (
            avatarContent
          )}
        </div>
        <div>
          <h4 className='text-gray-900 font-semibold flex items-center gap-2'>
            {sharedByName === 'Bạn'
              ? userData?.fullName || 'Bạn'
              : isAnonymous
                ? 'Người dùng ẩn danh'
                : postShare.authorName}
            {isAnonymous && <Lock size={14} className='text-purple-500' />}
          </h4>
          <p className='text-gray-500 text-sm'>{formatTimeAgo(postShare.shareCreateAt)}</p>
        </div>
        <div className='ml-auto'>
          <Menu as='div' className='relative'>
            <Menu.Button className='p-1 rounded-full hover:bg-gray-200 transition'>
              <MoreHorizontal size={20} />
            </Menu.Button>
            <Menu.Items className='absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50'>
              <Menu.Item>
                {({ active }) => (
                  <button className={`w-full text-left px-4 py-2 text-sm ${active ? 'bg-gray-100' : ''}`}>
                    Lưu bài viết
                  </button>
                )}
              </Menu.Item>
            </Menu.Items>
          </Menu>
        </div>
      </div>
      {postShare.contentShare && <p className='text-gray-700 mb-4 leading-relaxed'>{postShare.contentShare}</p>}
      {postShare.userId && (
        <div className='border border-gray-200 rounded-xl bg-gray-50 p-4 mb-4'>
          <div className='flex items-center gap-3 mb-3'>
            <img
              src={postShare.authorAvatarUrl}
              alt={postShare.authorName}
              className='w-10 h-10 rounded-full object-cover'
            />
            <div>
              <p className='font-semibold text-gray-800 text-sm'>{postShare.authorName}</p>
              <p className='text-xs text-gray-500'>{formatTimeAgo(postShare.createdAt)}</p>
            </div>
          </div>
          {postShare.title && <h4 className='font-semibold text-gray-800 text-sm mb-1'>{postShare.title}</h4>}
          <p className='text-gray-700 text-sm'>{postShare.content}</p>
        </div>
      )}
      <div className='flex items-center gap-6 border-t pt-4 border-pink-100'>
        <div
          className='relative inline-block'
          onMouseEnter={() => {
            if (hoverTimer) clearTimeout(hoverTimer)
            setShowReactionsPicker(true)
          }}
          onMouseLeave={() => {
            const timer = setTimeout(() => setShowReactionsPicker(false), 300)
            setHoverTimer(timer)
          }}
        >
          <div className='flex items-center gap-1'>
            <button
              onClick={currentReaction ? handleCurrentReactionClick : () => onLike(postShare.shareId)}
              className={`flex items-center gap-2 ${
                currentReaction ? (isAnonymous ? 'text-purple-600' : 'text-pink-600') : 'text-gray-600'
              } hover:text-pink-600 transition-colors duration-200`}
            >
              {currentReaction ? (
                <Emoji emoji={reactionEmoji.find((r) => r.type === currentReaction)?.emoji || '👍'} size={20} />
              ) : (
                <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
              )}
            </button>
            <span className='cursor-pointer select-none text-sm ml-1'>{displayedReactionCount}</span>
          </div>
          {showReactionsPicker && (
            <div className='absolute bottom-full left-0 mb-2 flex gap-2 p-2 bg-white shadow-md rounded-xl border border-gray-200 z-50'>
              {reactionEmoji.map((reaction) => (
                <button
                  key={reaction.type}
                  onClick={() => handleReactToPost(reaction.type)}
                  className='hover:scale-110 transition-transform duration-150'
                  title={reaction.label}
                >
                  <Emoji emoji={reaction.emoji} size={28} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className='flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-colors duration-200 cursor-pointer'>
          <MessageCircle size={18} /> {commentCount}
        </div>
      </div>
      {/* Comments */}
      <CommentSection
        comments={localComments}
        postId={postShare.shareId}
        showCommentInput={true}
        commentCount={commentCount}
        onCommentAdded={onCommentAdded}
        onReplyAdded={(newReply) =>
          setLocalComments((prev) =>
            prev.map((c) =>
              c.commentId === newReply.commentId ? { ...c, replies: [...(c.replies || []), newReply] } : c
            )
          )
        }
        onCommentUpdated={handleCommentUpdated}
        onCommentDeleted={onCommentDeleted}
      />
    </div>
  )
}

export default PostShareCard
