import { Bell, Check, MoreVertical, UserPlus, Heart, Share, AlertTriangle, MessageCircle } from 'lucide-react'
import { Notification } from '~/types/notification'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/vi'

dayjs.extend(relativeTime)
dayjs.locale('vi')

interface NotificationItemProps {
  notification: Notification
  onRead: (id: number) => void
  onAction: (id: number, action: 'accept' | 'decline') => void
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onRead, onAction }) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'INTERACTION':
      case 'like':
        return <Heart className='w-5 h-5 text-red-500' />
      case 'share':
        return <Share className='w-5 h-5 text-blue-500' />
      case 'comment':
        return <MessageCircle className='w-5 h-5 text-blue-500' />
      case 'friend':
      case 'FRIEND':
        return <UserPlus className='w-5 h-5 text-green-500' />
      case 'SYSTEM':
        return <AlertTriangle className='w-5 h-5 text-yellow-500' />
      default:
        return <Bell className='w-5 h-5 text-gray-500' />
    }
  }

  const getActionButton = () => {
    if (notification.type === 'FRIEND' || notification.type === 'friend') {
      return (
        <div className='flex gap-2'>
          <button
            onClick={() => onAction(notification.id, 'accept')}
            className='bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-LG text-sm transition-colors'
          >
            Chấp nhận
          </button>
          <button
            onClick={() => onAction(notification.id, 'decline')}
            className='bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded-LG text-sm transition-colors'
          >
            Từ chối
          </button>
        </div>
      )
    }
    return null
  }

  // Format thời gian: dưới 7 ngày thì fromNow, trên 7 ngày thì dd/MM/yyyy HH:mm
  const formattedTime = dayjs(notification.createdAt).isAfter(dayjs().subtract(7, 'day'))
    ? dayjs(notification.createdAt).fromNow()
    : dayjs(notification.createdAt).format('DD/MM/YYYY HH:mm')

  return (
    <div
      className={`bg-white rounded-xl p-4 shadow-sm border transition-all duration-200 hover:shadow-md ${
        notification.isRead ? 'border-gray-200' : 'border-pink-200 bg-gradient-to-r from-pink-50 to-rose-50'
      }`}
    >
      <div className='flex items-start gap-3'>
        <div className={`w-10 h-10 ${notification.userId} rounded-full flex-shrink-0 shadow-sm`}></div>
        <div className='flex-1 min-w-0'>
          <div className='flex items-start justify-between gap-2'>
            <div className='flex-1'>
              <div className='flex items-center gap-2 mb-1'>
                {getIcon()}
                {!notification.isRead && <div className='w-2 h-2 bg-pink-500 rounded-full'></div>}
              </div>
              <p className='text-gray-600 text-sm mb-2'>{notification.content}</p>
              <div className='flex items-center gap-3'>
                <span className='text-gray-500 text-xs'>{formattedTime}</span>
                {getActionButton()}
              </div>
            </div>
            <div className='flex items-center gap-1'>
              {!notification.isRead && (
                <button
                  onClick={() => onRead(notification.id)}
                  className='text-pink-500 hover:text-pink-600 p-1 rounded'
                  title='Đánh dấu đã đọc'
                >
                  <Check className='w-4 h-4' />
                </button>
              )}
              <button className='text-gray-400 hover:text-gray-600 p-1 rounded'>
                <MoreVertical className='w-4 h-4' />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotificationItem
