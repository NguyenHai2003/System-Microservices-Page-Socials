import { useState } from 'react'
import { Heart, Check } from 'lucide-react'

// Component gợi ý kết bạn
const FriendSuggestions = () => {
  const suggestions = [
    { id: 1, name: 'Minh Thư', avatar: 'bg-gradient-to-r from-pink-400 to-rose-400', mutualFriends: 12 },
    { id: 2, name: 'Đức Anh', avatar: 'bg-gradient-to-r from-blue-400 to-indigo-400', mutualFriends: 8 },
    { id: 3, name: 'Linh Chi', avatar: 'bg-gradient-to-r from-purple-400 to-pink-400', mutualFriends: 15 },
    { id: 4, name: 'Quang Huy', avatar: 'bg-gradient-to-r from-green-400 to-teal-400', mutualFriends: 5 },
    { id: 5, name: 'Thanh Hoa', avatar: 'bg-gradient-to-r from-orange-400 to-red-400', mutualFriends: 9 },
    { id: 6, name: 'Quốc Khoa', avatar: 'bg-gradient-to-r from-orange-400 to-red-400', mutualFriends: 9 }
  ]

  const [addedFriends, setAddedFriends] = useState<number[]>([])

  const handleAddFriend = (friendId: number) => {
    setAddedFriends((prev) => [...prev, friendId])
  }

  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-pink-100'>
      <div className='flex items-center justify-between mb-4'>
        <h2 className='text-lg font-semibold text-gray-900 flex items-center gap-2'>
          <Heart className='w-5 h-5 text-pink-500' />
          Gợi ý kết bạn
        </h2>
        <button className='text-pink-500 text-sm font-medium hover:text-pink-600 transition-colors'>Xem tất cả</button>
      </div>

      <div className='flex gap-4 overflow-x-auto pb-2 scrollbar-hide'>
        {suggestions.map((friend) => (
          <div
            key={friend.id}
            className='flex-shrink-0 w-40 bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-4 text-center border border-pink-100/50'
          >
            <div className={`w-16 h-16 ${friend.avatar} rounded-full mx-auto mb-3 shadow-md`}></div>
            <h3 className='font-medium text-gray-900 text-sm mb-1'>{friend.name}</h3>
            <p className='text-xs text-gray-600 mb-3'>{friend.mutualFriends} bạn chung</p>

            {addedFriends.includes(friend.id) ? (
              <button className='w-full bg-green-100 text-green-700 text-xs font-medium py-2 px-3 rounded-lg flex items-center justify-center gap-1'>
                <Check className='w-3 h-3' />
                Đã gửi
              </button>
            ) : (
              <button
                onClick={() => handleAddFriend(friend.id)}
                className='w-full bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium py-2 px-3 rounded-lg transition-colors'
              >
                Kết bạn
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default FriendSuggestions
