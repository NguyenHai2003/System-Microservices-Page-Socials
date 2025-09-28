import { useEffect, useState } from 'react'
import { Dialog } from '@headlessui/react'
import clsx from 'clsx'
import { X } from 'lucide-react'
import { ReactionType } from '~/types/reaction'
import { emojiMap, ReactionTabs } from '~/constance/reactionTab'
import { getReactionsByPosts } from '~/api/apiReaction'

type ReactionDetailsProps = {
  postId: number
  token?: string
  onClose: () => void
}

type UserReaction = {
  reactionType: ReactionType
  avatarUrl: string
  fullName: string
  userId: string
}

type ReactionData = {
  counts: Record<string, number>
  users: UserReaction[]
}

const ReactionDetails: React.FC<ReactionDetailsProps> = ({ postId, token, onClose }) => {
  const [selectedTab, setSelectedTab] = useState<ReactionType | 'ALL'>('ALL')
  const [reactionData, setReactionData] = useState<ReactionData>({ counts: {}, users: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchReactions = async () => {
      try {
        setLoading(true)
        const result = await getReactionsByPosts([postId], token)
        setReactionData({
          counts: result[postId]?.counts || {},
          users: result[postId]?.users || []
        })
      } catch (error) {
        console.error('Không thể tải cảm xúc:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchReactions()
  }, [postId, token])

  const filteredUsers =
    selectedTab === 'ALL' ? reactionData.users : reactionData.users.filter((user) => user.reactionType === selectedTab)

  return (
    <Dialog open={true} onClose={onClose} className='fixed inset-0 z-50 flex items-center justify-center'>
      <div className='fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm' aria-hidden='true' />
      <div className='z-50 w-full max-w-lg bg-white rounded-2xl p-6 mx-4 sm:mx-auto max-h-[80vh] overflow-y-auto shadow-2xl border border-pink-200 relative'>
        <button
          onClick={onClose}
          className='absolute top-4 right-4 text-gray-500 hover:text-gray-700'
          aria-label='Đóng'
        >
          <X className='w-5 h-5' />
        </button>

        <Dialog.Title className='text-2xl font-bold text-center mb-6 text-pink-600'>Thống kê cảm xúc</Dialog.Title>

        <div className='flex flex-wrap gap-2 justify-center mb-6 px-2'>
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
              {type !== 'ALL' && <span>({reactionData.counts[type] || 0})</span>}
            </button>
          ))}
        </div>

        <div className='space-y-3'>
          {loading ? (
            <p className='text-center text-gray-500 text-sm'>Đang tải...</p>
          ) : filteredUsers.length > 0 ? (
            filteredUsers.map((user, index) => (
              <div
                key={`${user.userId}-${index}`}
                className='flex items-center gap-3 px-4 py-2 border rounded-lg hover:bg-pink-50'
              >
                <img
                  src={user.avatarUrl || 'https://placehold.co/40x40/E0E0E0/666666?text=U'}
                  alt={user.fullName}
                  className='w-10 h-10 rounded-full object-cover'
                />
                <div className='flex-1'>
                  <p className='text-gray-800 font-medium'>{user.fullName}</p>
                  <p className='text-gray-500 text-sm'>{user.userId}</p>
                </div>
                <img src={emojiMap[user.reactionType]} alt={user.reactionType} className='w-6 h-6' />
              </div>
            ))
          ) : (
            <p className='text-center text-gray-500 text-sm'>Chưa có cảm xúc nào</p>
          )}
        </div>
      </div>
    </Dialog>
  )
}

export default ReactionDetails
