import { Clock, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { acceptFriendRequest, getPendingFriendRequests, rejectFriendRequest } from '~/api/apiFriend'
import { useAppSelector } from '~/hooks/redux'
import { FriendRequestResponse } from '~/types/friend'

const FriendRequests = () => {
  const [requests, setRequests] = useState<FriendRequestResponse[]>([])
  const [showAll, setShowAll] = useState(false)
  const { userData, accessToken } = useAppSelector((state) => state.user)

  useEffect(() => {
    const fetchRequests = async () => {
      if (!accessToken) return
      try {
        const res = await getPendingFriendRequests(accessToken)
        setRequests(res)
      } catch (err) {
        console.error('Lỗi khi tải lời mời kết bạn:', err)
      }
    }

    fetchRequests()
  }, [accessToken])

  const handleAccept = async (requestId: string) => {
    try {
      await acceptFriendRequest(requestId, userData?.userId || '', accessToken || '')
      setRequests((prev) => prev.filter((req) => req.requestId !== requestId))
    } catch (err) {
      console.error('Lỗi khi chấp nhận lời mời:', err)
    }
  }

  const handleDecline = async (requestId: string) => {
    try {
      await rejectFriendRequest(requestId, accessToken || '')
      setRequests((prev) => prev.filter((req) => req.requestId !== requestId))
    } catch (err) {
      console.error('Lỗi khi từ chối lời mời:', err)
    }
  }

  const displayedRequests = showAll ? requests : requests.slice(0, 2)

  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-pink-100'>
      <div className='flex items-center justify-between mb-4'>
        <h2 className='text-lg font-semibold text-gray-900 flex items-center gap-2'>
          <Clock className='w-5 h-5 text-pink-500' />
          Lời mời kết bạn
          {requests.length > 0 && (
            <span className='bg-pink-100 text-pink-700 text-xs font-medium px-2 py-1 rounded-full'>
              {requests.length}
            </span>
          )}
        </h2>
      </div>

      <div className='space-y-3'>
        {displayedRequests.map((request) => (
          <div
            key={request.requestId}
            className='flex items-center gap-3 p-3 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl border border-pink-100/50'
          >
            <div className='w-12 h-12'>
              <img
                src={request.senderAvatarUrl}
                alt={request.senderName}
                className='w-12 h-12 rounded-full object-cover shadow-sm'
                onError={(e) => (e.currentTarget.src = '/images/default-avatar.png')}
              />
            </div>
            <div className='flex-1'>
              <h3 className='font-medium text-gray-900 text-sm'>{request.senderName}</h3>
              <p className='text-xs text-gray-600'>5 bạn chung</p>
            </div>
            <div className='flex gap-2'>
              <button
                onClick={() => handleAccept(request.requestId)}
                className='bg-blue-500 hover:bg-blue-600 text-white text-sm px-4 py-1 rounded-lg transition-colors'
              >
                Chấp nhận
              </button>
              <button
                onClick={() => handleDecline(request.requestId)}
                className='bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm px-4 py-1 rounded-lg transition-colors'
              >
                Từ chối
              </button>
            </div>
          </div>
        ))}
      </div>

      {requests.length > 2 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className='w-full mt-4 text-pink-500 hover:text-pink-600 text-sm font-medium flex items-center justify-center gap-1 transition-colors'
        >
          {showAll ? 'Thu gọn' : `Xem thêm ${requests.length - 2} lời mời`}
          <ChevronRight className={`w-4 h-4 transition-transform ${showAll ? 'rotate-90' : ''}`} />
        </button>
      )}
    </div>
  )
}

export default FriendRequests
