import { ApiResponse } from '~/types/api'
import { http } from '~/utils/http'

// Chặn người dùng
export const blockUser = async (blockerId: string, blockedId: string, token?: string): Promise<void> => {
  try {
    await http.post<ApiResponse<null>>('/block', null, {
      params: { blockerId, blockedId },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error('Block user failed:', error)
    throw new Error('Chặn người dùng thất bại. Vui lòng thử lại.')
  }
}

// Bỏ chặn người dùng
export const unblockUser = async (blockerId: string, blockedId: string, token?: string): Promise<void> => {
  try {
    await http.delete<ApiResponse<null>>('/block', {
      params: { blockerId, blockedId },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error('Unblock user failed:', error)
    throw new Error('Bỏ chặn người dùng thất bại. Vui lòng thử lại.')
  }
}

// Kiểm tra chặn
export const isUserBlocked = async (user1: string, user2: string, token?: string): Promise<boolean> => {
  try {
    const res = await http.get<ApiResponse<boolean>>('/block/check', {
      params: { user1, user2 },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result
  } catch (error) {
    console.error('Check block status failed:', error)
    throw new Error('Không thể kiểm tra trạng thái chặn. Vui lòng thử lại.')
  }
}
