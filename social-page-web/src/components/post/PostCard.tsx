import { useEffect, useState } from 'react'
import { Heart, Lock, MessageCircle, Share2, MoreHorizontal } from 'lucide-react'
import { Post } from '~/types/post'
import { useAppSelector } from '~/hooks/redux'
import ReactionDetails from '../reaction/ReactionDetails'
import CommentSection from '../comment/CommentSection'
import { apiReactToPost, apiUnReactToPost } from '~/api/apiReaction'
import { ReactionType } from '~/types/reaction'
import SharePostModal from '~/page/newfeed/sharepost/SharePostModal'
import { CommentResponse } from '~/types/comment'
import formatTimeAgo from '~/utils/formatTime'
import { reactionEmoji } from '~/constance/reactionTypes'
import Emoji from '../emoji/Emoji'
import { Menu } from '@headlessui/react'
import { useNavigate } from 'react-router-dom'
import { apiGetPublicProfileDetails } from '~/api/apiProfileDetails/apiProfileDetails'

export enum PostVisibility {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  FRIENDS_ONLY = 'FRIENDS_ONLY',
  ANONYMOUS = 'ANONYMOUS'
}

interface PostCardProps {
  post: Post
  liked: boolean
  reactionSummary: Record<string, number>
  userReaction?: ReactionType
  comments: CommentResponse[]
  commentCount: number
  onCommentAdded: (comment: CommentResponse) => void
  onLike: (id: number) => void
  onCommentDeleted: (commentId: number) => void
}

const PostCard: React.FC<PostCardProps> = ({
  post,
  liked,
  reactionSummary,
  userReaction,
  comments,
  commentCount,
  onLike,
  onCommentAdded,
  onCommentDeleted
}) => {
  const [showReactionModal, setShowReactionModal] = useState(false)
  const [showReactionsPicker, setShowReactionsPicker] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [hoverTimer, setHoverTimer] = useState<ReturnType<typeof setTimeout> | null>(null)
  const { accessToken } = useAppSelector((state) => state.user)
  const [localComments, setLocalComments] = useState<CommentResponse[]>(comments)
  const [currentReaction, setCurrentReaction] = useState<ReactionType | null>(userReaction || null)
  const [localReactionSummary, setLocalReactionSummary] = useState<Record<string, number>>(reactionSummary)

  const isAnonymous = post.visibility === PostVisibility.ANONYMOUS
  const avatarContent = post.authorAvatarUrl ? (
    <img src={post.authorAvatarUrl} alt={post.authorName} className='w-full h-full object-cover rounded-full' />
  ) : (
    'U'
  )

  useEffect(() => {
    setLocalComments((prev) => {
      const all = [...prev, ...comments]
      const unique = all.filter((c, index, self) => index === self.findIndex((cc) => cc.commentId === c.commentId))
      return unique
    })
  }, [comments])

  useEffect(() => {
    setCurrentReaction(userReaction || null)
  }, [userReaction])

  useEffect(() => {
    setLocalReactionSummary(reactionSummary)
  }, [reactionSummary])

  const handleReactToPost = async (type: ReactionType) => {
    // giảm reaction cũ nếu có
    if (currentReaction) {
      setLocalReactionSummary((prev) => ({
        ...prev,
        [currentReaction]: Math.max((prev[currentReaction] || 1) - 1, 0)
      }))
    }

    // tăng reaction mới
    setLocalReactionSummary((prev) => ({
      ...prev,
      [type]: (prev[type] || 0) + 1
    }))

    setCurrentReaction(type)
    setShowReactionsPicker(false)

    try {
      await apiReactToPost(post.postId, type, accessToken || '')
    } catch (error) {
      console.error(error)
    }
  }

  const handleCurrentReactionClick = async () => {
    if (!currentReaction) {
      onLike(post.postId)
      return
    }

    // trừ đi reaction hiện tại
    setLocalReactionSummary((prev) => ({
      ...prev,
      [currentReaction]: Math.max((prev[currentReaction] || 1) - 1, 0)
    }))
    setCurrentReaction(null)

    try {
      await apiUnReactToPost(post.postId, currentReaction, accessToken || '')
    } catch (error) {
      console.error(error)
    }
  }

  const handleCommentUpdated = (updatedComment: CommentResponse) => {
    setLocalComments((prev) => prev.map((c) => (c.commentId === updatedComment.commentId ? updatedComment : c)))
  }

  const totalReactions = Object.values(localReactionSummary).reduce((sum, count) => sum + count, 0)

  const handleSavePost = () => console.log('Lưu bài viết')
  const handleReportPost = () => console.log('Báo cáo bài viết')
  const handleBlockUser = () => console.log('Chặn người dùng đăng bài')

  const navigate = useNavigate()
  const handleClickAuthor = async () => {
    const res = await apiGetPublicProfileDetails({ accessToken: accessToken || '', userId: post.userId })
    if (res.code === 200 && res.result) {
      navigate(`/profile/${post.userId}`, { state: res.result }) // truyền dữ liệu public profile
    }
  }

  return (
    <div className='bg-white/95 rounded-2xl p-6 shadow-lg border border-pink-100 backdrop-blur-sm hover:shadow-xl transition-all duration-300'>
      {/* Header */}
      <div className='flex items-center gap-4 mb-4 relative'>
        <div
          className={`w-12 h-12 ${
            isAnonymous
              ? 'bg-gradient-to-r from-purple-400 to-indigo-400'
              : 'bg-gradient-to-r from-pink-400 to-rose-400'
          } rounded-full flex items-center justify-center text-white font-bold overflow-hidden`}
        >
          {avatarContent}
        </div>
        <div>
          <h4 className='text-gray-900 font-semibold flex items-center gap-2' onClick={handleClickAuthor}>
            {isAnonymous ? 'Người dùng ẩn danh' : post.authorName}
            {isAnonymous && <Lock size={14} className='text-purple-500' />}
          </h4>
          <p className='text-gray-500 text-sm'>{formatTimeAgo(post.createdAt)}</p>
        </div>
        <div className='ml-auto'>
          <Menu as='div' className='relative'>
            <Menu.Button className='p-1 rounded-full hover:bg-gray-200 transition'>
              <MoreHorizontal size={20} />
            </Menu.Button>
            <Menu.Items className='absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50'>
              <Menu.Item>
                {({ active }) => (
                  <button
                    className={`w-full text-left px-4 py-2 text-sm ${active ? 'bg-gray-100' : ''}`}
                    onClick={handleSavePost}
                  >
                    Lưu bài viết
                  </button>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <button
                    className={`w-full text-left px-4 py-2 text-sm ${active ? 'bg-gray-100' : ''}`}
                    onClick={handleReportPost}
                  >
                    Báo cáo
                  </button>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <button
                    className={`w-full text-left px-4 py-2 text-sm ${active ? 'bg-gray-100' : ''}`}
                    onClick={handleBlockUser}
                  >
                    Chặn người dùng
                  </button>
                )}
              </Menu.Item>
            </Menu.Items>
          </Menu>
        </div>
      </div>

      {/* Nội dung */}
      {post.title && <h3 className='text-lg font-semibold text-gray-800 mb-2'>{post.title}</h3>}
      <p className='text-gray-700 mb-4 leading-relaxed'>{post.content}</p>
      <div className='flex flex-wrap gap-2 mb-4'>
        {post.hashtags.map((tag) => (
          <span
            key={tag}
            className={`${
              isAnonymous ? 'text-purple-600 bg-purple-100' : 'text-pink-600 bg-pink-100'
            } px-3 py-1 rounded-full text-sm font-medium`}
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Ảnh */}
      {post.imageUrls?.length > 0 && (
        <div className='grid grid-cols-3 gap-2 mb-4 rounded-xl overflow-hidden'>
          {post.imageUrls.slice(0, 6).map((url, index) => (
            <div key={index} className='relative aspect-square overflow-hidden rounded-lg'>
              <img
                src={url}
                alt={`Ảnh ${index + 1}`}
                className='w-full h-full object-cover'
                onError={(e) => (e.currentTarget.src = `https://placehold.co/100x100/E0E0E0/666666?text=Image`)}
              />
              {index === 5 && post.imageUrls.length > 6 && (
                <div className='absolute inset-0 bg-black/60 flex items-center justify-center text-white text-lg font-semibold'>
                  +{post.imageUrls.length - 6}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Voice */}
      {post.voiceUrl && (
        <div className='mb-4'>
          <audio controls src={post.voiceUrl} className='w-full rounded-lg' />
          {post.voiceDuration && <p className='text-gray-500 text-sm mt-1'>Thời lượng: {post.voiceDuration} giây</p>}
        </div>
      )}

      {/* Actions */}
      <div className='flex items-center gap-6 border-t pt-4 border-pink-100'>
        {/* Reaction */}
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
              onClick={handleCurrentReactionClick}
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
            <span onClick={() => setShowReactionModal(true)} className='cursor-pointer select-none text-sm ml-1'>
              {totalReactions}
            </span>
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

        {/* Comment */}
        <div className='flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-colors duration-200 cursor-pointer'>
          <MessageCircle size={18} /> {commentCount}
        </div>

        {/* Share */}
        <div
          className='flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-colors duration-200 cursor-pointer'
          onClick={() => setShowShareModal(true)}
        >
          <Share2 size={18} /> Chia sẻ
        </div>
      </div>

      {/* Modal chia sẻ */}
      {showShareModal && (
        <SharePostModal
          post={post}
          token={accessToken || undefined}
          onClose={() => setShowShareModal(false)}
          onShared={() => console.log('Đã chia sẻ thành công')}
        />
      )}

      {/* Modal reactions */}
      {showReactionModal && (
        <ReactionDetails
          postId={post.postId}
          token={accessToken || undefined}
          onClose={() => setShowReactionModal(false)}
        />
      )}

      {/* Comments */}
      <CommentSection
        comments={localComments}
        postId={post.postId}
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

export default PostCard
