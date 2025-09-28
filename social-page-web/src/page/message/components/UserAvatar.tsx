import React from 'react'
import { User } from '~/types/message'

interface UserAvatarProps {
  user: User
  size?: 'sm' | 'md' | 'lg'
  showStatus?: boolean
}

const UserAvatar: React.FC<UserAvatarProps> = ({ user, size = 'md', showStatus = true }) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base'
  }

  const statusColors = {
    online: 'bg-green-500',
    away: 'bg-yellow-500',
    offline: 'bg-gray-400'
  }

  return (
    <div className='relative'>
      <div
        className={`${sizeClasses[size]} bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold`}
      ></div>
      {showStatus && (
        <div
          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 ${statusColors[user.status]} rounded-full border-2 border-white`}
        />
      )}
    </div>
  )
}

export default UserAvatar
