import React from 'react'
import UserAvatar from './UserAvatar'
import { Chat, User } from '~/types/message'

interface ChatListItemProps {
  chat: Chat
  user: User
  isActive: boolean
  onClick: () => void
}

const ChatListItem: React.FC<ChatListItemProps> = ({ chat, user, isActive, onClick }) => {
  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days} ngày`
    if (hours > 0) return `${hours} giờ`
    if (minutes > 0) return `${minutes} phút`
    return 'Vừa xong'
  }

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${
        isActive
          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
          : 'hover:bg-gray-50 text-gray-900'
      }`}
    >
      <UserAvatar user={user} showStatus={!isActive} />
      <div className='flex-1 min-w-0'>
        <div className='flex justify-between items-start'>
          <h4 className={`font-semibold truncate ${isActive ? 'text-white' : 'text-gray-900'}`}>{user.name}</h4>
          <span className={`text-xs ${isActive ? 'text-blue-100' : 'text-gray-500'}`}>
           {/* {formatTime(chat.lastMessage.timestamp)} */}
          </span>
        </div>
        <div className='flex justify-between items-center mt-1'>
          <p className={`text-sm truncate ${isActive ? 'text-blue-100' : 'text-gray-600'}`}>
            {/* {chat.lastMessage.content} */}
          </p>
          {chat.unreadCount > 0 && (
            <span className='bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center'>
              {chat.unreadCount}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChatListItem
