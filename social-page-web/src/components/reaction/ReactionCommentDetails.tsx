import { useEffect, useState } from 'react'
import { Dialog } from '@headlessui/react'
import clsx from 'clsx'
import { getReactionsByComment } from '~/api/apiReaction'
import { ReactionSummaryResponse, ReactionType } from '~/types/reaction'
import { X } from 'lucide-react'
import { emojiMap, ReactionTabs } from '~/constance/reactionTab'

type ReactionCommentDetailsProps = {
  commentId: number
  token?: string
  onClose: () => void
  commentContent: string
  authorName?: string
  authorAvatarUrl?: string
}

const ReactionCommentDetails: React.FC<ReactionCommentDetailsProps> = ({
  commentId,
  token,
  onClose,
  commentContent,
  authorName,
  authorAvatarUrl
}) => {
  const [selectedTab, setSelectedTab] = useState<ReactionType | 'ALL'>('ALL')
  const [summary, setSummary] = useState<ReactionSummaryResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchReactions = async () => {
      try {
        setLoading(true)
        console.log(token)
        const result = await getReactionsByComment(commentId, token)
        console.log(result)
        setSummary(result)
      } catch (error) {
        console.error('Không thể tải cảm xúc comment:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchReactions()
  }, [commentId, token])

  const filteredUsers =
    selectedTab === 'ALL'
      ? summary?.users || []
      : summary?.users.filter((user) => user.reactionType === selectedTab) || []

  return (
    <Dialog open={true} onClose={onClose} className='fixed inset-0 z-50 flex items-center justify-center'>
      <div className='fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm' aria-hidden='true' />
      <div className='z-50 w-full max-w-4xl bg-white rounded-2xl p-6 mx-4 sm:mx-auto max-h-[85vh] overflow-y-auto shadow-2xl border border-pink-200 relative'>
        {/* Close Button */}
        <button
          onClick={onClose}
          className='absolute top-4 right-4 text-gray-500 hover:text-gray-700'
          aria-label='Đóng'
        >
          <X className='w-5 h-5' />
        </button>

        <Dialog.Title className='text-2xl font-bold text-center mb-6 text-pink-600'>
          Chi tiết cảm xúc bình luận
        </Dialog.Title>

        {/* Comment Info */}
        <div className='flex items-start gap-3 p-4 mb-6 rounded-lg border bg-gray-50'>
          {authorAvatarUrl && (
            <img src={authorAvatarUrl} alt={authorName} className='w-10 h-10 rounded-full object-cover border shadow' />
          )}
          <div>
            {authorName && <p className='font-medium text-gray-800'>{authorName}</p>}
            <p className='text-gray-700'>{commentContent}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className='flex overflow-x-auto no-scrollbar gap-2 justify-center mb-6 px-2'>
          {ReactionTabs.map(({ type, label, iconUrl }) => (
            <button
              key={type}
              onClick={() => setSelectedTab(type)}
              className={clsx(
                'flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all whitespace-nowrap',
                type === selectedTab
                  ? 'bg-pink-500 text-white border-pink-500 shadow-sm'
                  : 'border-gray-300 text-gray-600 hover:bg-pink-50'
              )}
            >
              <img src={iconUrl} alt={label} className='w-5 h-5' />
              <span>{label}</span>
              {type !== 'ALL' && summary?.counts && <span>({summary.counts[type as ReactionType] ?? 0})</span>}
            </button>
          ))}
        </div>

        {/* User List */}
        <div className='space-y-4'>
          {loading ? (
            <div className='space-y-3'>
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className='flex items-center gap-3 px-3 py-2 rounded-md border border-gray-200 animate-pulse bg-white'
                >
                  <div className='w-10 h-10 rounded-full bg-gray-200' />
                  <div className='flex-1 space-y-1'>
                    <div className='w-32 h-3.5 bg-gray-200 rounded' />
                    <div className='w-20 h-3 bg-gray-200 rounded' />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredUsers.length > 0 ? (
            filteredUsers.map((user, index) => (
              <div
                key={index}
                className='flex items-center gap-4 p-3 rounded-lg hover:bg-pink-50 transition border border-gray-100'
              >
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className='w-12 h-12 rounded-full object-cover border shadow'
                />
                <div>
                  <p className='text-sm font-medium text-gray-800 mb-2'>{user.fullName}</p>
                  <div className='flex items-center gap-1 text-xs text-gray-500'>
                    <img src={emojiMap[user.reactionType]} alt={user.reactionType} className='w-4 h-4' />
                    <span>{user.reactionType.toLowerCase()}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className='text-center text-gray-500 text-sm'>Không có ai trong mục này</p>
          )}
        </div>
      </div>
    </Dialog>
  )
}

export default ReactionCommentDetails
