import { ChevronRight, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { apiGetFriends } from '~/api/apiFriend'
import { useAppSelector } from '~/hooks/redux'
import { usePresence } from '~/websocket/presence/PresenceProvider'
import { FriendReponse } from '~/types/friend'

const FriendsList = () => {
  const [friends, setFriends] = useState<FriendReponse[]>([])
  const [showAll, setShowAll] = useState(false)
  const { accessToken } = useAppSelector((state) => state.user)
  const { connect, isConnected } = usePresence()

  useEffect(() => {
    // Kết nối WebSocket khi component mount
    if (accessToken && !isConnected) {
      connect()
    }
  }, [accessToken, connect, isConnected])

  useEffect(() => {
    const fetchFriends = async () => {
      if (!accessToken) return
      try {
        const data = await apiGetFriends(accessToken)
        setFriends(data)
      } catch (error) {
        console.error('Lỗi khi tải danh sách bạn bè:', error)
      }
    }

    fetchFriends()
  }, [accessToken])

  const displayedFriends = showAll ? friends : friends.slice(0, 6)

  const getStatusText = (friend: FriendReponse) => {
    switch (friend.status) {
      case 'ONLINE':
        return 'Đang kết nối'
      case 'IDLE':
      case 'AWAY':
        return friend.minutesOffline != null ? `Rời đi ${friend.minutesOffline} phút trước` : 'Rời đi'
      case 'OFFLINE':
        return friend.minutesOffline != null ? `Mất kết nối ${friend.minutesOffline} phút trước` : 'Mất kết nối'
      case 'UNKNOWN':
      default:
        return 'Không rõ'
    }
  }

  // Hàm lấy màu trạng thái
  const getStatusColor = (status: string | undefined) => {
    switch (status) {
      case 'ONLINE':
      case 'TYPING':
        return 'bg-green-500'
      case 'IDLE':
      case 'AWAY':
        return 'bg-yellow-500'
      case 'OFFLINE':
        return 'bg-gray-500'
      case 'UNKNOWN':
      default:
        return 'bg-gray-300'
    }
  }

  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-pink-100'>
      <div className='flex items-center justify-between mb-4'>
        <h2 className='text-lg font-semibold text-gray-900 flex items-center gap-2'>
          <Users className='w-5 h-5 text-pink-500' />
          Bạn bè
          <span className='bg-pink-100 text-pink-700 text-xs font-medium px-2 py-1 rounded-full'>{friends.length}</span>
        </h2>
      </div>

      <div className='grid grid-cols-2 gap-3'>
        {displayedFriends.map((friend) => (
          <div
            key={friend.friendId}
            className='bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-4 text-center border border-pink-100/50 hover:shadow-md transition-shadow relative'
          >
            {/* Chỉ báo trạng thái */}
            <div
              className={`absolute top-2 right-2 w-3 h-3 rounded-full ${getStatusColor(friend.status)}`}
              title={friend.status || 'Không rõ'}
            />

            <div className='w-12 h-12 mx-auto mb-2'>
              <img
                src={friend.avatarUrl.toString()}
                alt={friend.fullName.toString()}
                className='w-12 h-12 rounded-full object-cover shadow-sm'
                onError={(e) => {
                  e.currentTarget.src =
                    'https://tse3.mm.bing.net/th/id/OIF.cZNMVa1XJsXr1YKVIPOxWA?r=0&rs=1&pid=ImgDetMain&o=7&rm=3'
                }}
              />
            </div>

            <h3 className='text-gray-900 font-medium text-sm mb-1'>{friend.fullName}</h3>
            <p className='text-xs text-gray-600'>{getStatusText(friend)}</p>
          </div>
        ))}
      </div>

      {friends.length > 6 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className='w-full mt-4 text-pink-500 hover:text-pink-600 text-sm font-medium flex items-center justify-center gap-1 transition-colors'
        >
          {showAll ? 'Thu gọn' : `Xem thêm ${friends.length - 6} bạn bè`}
          <ChevronRight className={`w-4 h-4 transition-transform ${showAll ? 'rotate-90' : ''}`} />
        </button>
      )}
    </div>
  )
}

export default FriendsList
