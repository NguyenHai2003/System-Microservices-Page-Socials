import { Bell, Settings } from 'lucide-react'

interface NotificationHeaderProps {
  unreadCount: number
  onMarkAllRead: () => void
  onSettings: () => void
}
//, Check
const NotificationHeader = ({ unreadCount, onMarkAllRead, onSettings }: NotificationHeaderProps) => {
  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-pink-100 mb-6'>
      <div className='flex items-center justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg'>
            <Bell className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 mb-1'>Thông báo</h1>
            <p className='text-gray-600'>
              {unreadCount > 0 ? `${unreadCount} thông báo chưa đọc` : 'Tất cả thông báo đã đọc'}
            </p>
          </div>
        </div>

        <div className='flex gap-2 items-center'>
          {unreadCount > 0 && (
            <button
              onClick={onMarkAllRead}
              className='bg-pink-100 hover:bg-pink-200 text-sm font-medium px-4 py-2 rounded-lg transition-colors'
            >
              Đánh dấu tất cả đã đọc
            </button>
          )}
          <button
            onClick={onSettings}
            className='p-2 text-gray-500 hover:text-pink-500 hover:bg-pink-50 rounded-full transition-colors'
          >
            <Settings size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default NotificationHeader
