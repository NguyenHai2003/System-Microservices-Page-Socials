import { useState, useEffect } from 'react'
import NotificationHeader from './components/NotificationHeader'
import NotificationFilters from './components/NotificationFilters'
import NotificationItem from './components/NotificationItem'
import { Bell } from 'lucide-react'
import { getNotifications } from '~/api/apiNotfication'
import { useAppSelector, useAppDispatch } from '~/hooks/redux'
import { setNotifications, markAllRead, markRead, removeNotification } from '~/store/slices/notification'

export default function Notifications() {
  const [activeFilter, setActiveFilter] = useState('all')
  const dispatch = useAppDispatch()
  const notifications = useAppSelector((state) => state.notification.notifications)
  const { accessToken } = useAppSelector((state) => state.user)

  const unreadCount = notifications.filter((n) => !n.isRead).length

  // Lọc thông báo theo bộ lọc
  const filteredNotifications = notifications.filter((notification) => {
    if (activeFilter === 'all') return true
    if (activeFilter === 'interactions') return notification.type === 'INTERACTION'
    if (activeFilter === 'friends') return notification.type === 'FRIEND'
    if (activeFilter === 'system') return notification.type === 'SYSTEM'
    return true
  })

  // Tải danh sách thông báo ban đầu
  const fetchNotifications = async () => {
    try {
      const data = await getNotifications(0, 10, activeFilter === 'unread', accessToken || '')
      dispatch(setNotifications(data)) // Cập nhật store thay vì setState local
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    }
  }

  // Tải thông báo khi component mount hoặc khi bộ lọc thay đổi
  useEffect(() => {
    fetchNotifications()
  }, [activeFilter])

  // Đánh dấu tất cả đã đọc
  const handleMarkAllRead = () => {
    dispatch(markAllRead())
  }

  // Đánh dấu 1 thông báo đã đọc
  const handleRead = (id: number) => {
    dispatch(markRead(id))
  }

  // Xóa thông báo (ví dụ khi user chấp nhận/ từ chối)
  const handleAction = (id: number, action: 'accept' | 'decline') => {
    if (action === 'accept' || action === 'decline') {
      dispatch(removeNotification(id))
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-white via-blue-50 to-blue-50'>
      <div className='max-w-8xl mx-auto'>
        <NotificationHeader
          unreadCount={unreadCount}
          onMarkAllRead={handleMarkAllRead}
          onSettings={() => console.log('Settings clicked')}
        />

        <NotificationFilters activeFilter={activeFilter} onFilterChange={setActiveFilter} />

        <div className='space-y-3 mt-4'>
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onRead={handleRead}
                onAction={handleAction}
              />
            ))
          ) : (
            <div className='bg-white rounded-2xl p-12 text-center shadow-sm border border-pink-100'>
              <div className='w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4'>
                <Bell className='w-8 h-8 text-gray-400' />
              </div>
              <h3 className='text-lg font-medium text-gray-900 mb-2'>Không có thông báo</h3>
              <p className='text-gray-600'>Chưa có thông báo nào trong danh mục này</p>
            </div>
          )}
        </div>

        {filteredNotifications.length > 0 && (
          <div className='mt-6 text-center'>
            <button
              className='text-pink-500 hover:text-pink-600 font-medium text-sm transition-colors'
              onClick={fetchNotifications}
            >
              Xem thêm thông báo cũ
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
