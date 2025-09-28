import React from 'react'
import { Check, CheckCheck } from 'lucide-react'
import UserAvatar from './UserAvatar'
import { Message, User } from '~/types/message'

interface MessageBubbleProps {
  message: Message
  isOwn: boolean
  user?: User
}

function formatTime(timestamp: any) {
  if (!timestamp) return '';
  const date = new Date(Number(timestamp));
  if (isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}


const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn, user }) => {

  const getStatusIcon = () => {
    switch (message.status) {
      case 'sent':
        return <Check size={14} className='text-gray-400' />
      case 'delivered':
        return <CheckCheck size={14} className='text-gray-400' />
      case 'read':
        return <CheckCheck size={14} className='text-blue-500' />
      default:
        return null
    }
  }

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`flex items-end gap-2 max-w-[70%] ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
        {!isOwn && user && <UserAvatar user={user} size='sm' showStatus={false} />}
        <div
          className={`relative px-4 py-2 rounded-2xl ${
            isOwn
              ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-br-sm'
              : 'bg-gray-100 text-gray-900 rounded-bl-sm'
          }`}
        >
          <p className='text-sm leading-relaxed'>{message.content}</p>
          <div className={`flex items-center gap-1 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
            <span className={`text-xs ${isOwn ? 'text-blue-100' : 'text-gray-500'}`}>
              {formatTime(message.timestamp)}
            </span>
            {isOwn && getStatusIcon()}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MessageBubble
