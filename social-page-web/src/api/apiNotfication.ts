import { ApiResponse } from '~/types/api'
import { Notification } from '~/types/notification'
import { http } from '~/utils/http'

// Lấy danh sách thông báo (có phân trang và lọc unread)
export const getNotifications = async (
  page = 0,
  size = 10,
  onlyUnread = false,
  token?: string
): Promise<Notification[]> => {
  try {
    const res = await http.get<ApiResponse<{ content: Notification[] }>>('/notifications', {
      params: { page, size, onlyUnread },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result.content
  } catch (error) {
    console.error('Get notifications failed:', error)
    throw new Error('Không thể tải thông báo. Vui lòng thử lại.')
  }
}

// Đánh dấu đã đọc
export const markAsRead = async (notificationIds: number[], token?: string): Promise<void> => {
  try {
    await http.put<ApiResponse<null>>('/notifications/read', notificationIds, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error('Mark as read failed:', error)
    throw new Error('Không thể đánh dấu đã đọc. Vui lòng thử lại.')
  }
}

// Xoá thông báo
export const deleteNotification = async (notificationId: number, token?: string): Promise<void> => {
  try {
    await http.delete<ApiResponse<null>>(`/notifications/${notificationId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error('Delete notification failed:', error)
    throw new Error('Xoá thông báo thất bại. Vui lòng thử lại.')
  }
}
