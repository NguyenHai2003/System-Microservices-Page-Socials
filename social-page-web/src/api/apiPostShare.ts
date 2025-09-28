import { http } from '~/utils/http'
import type { ApiResponse } from '~/types/api'
import type { SharedPost } from '~/types/post'
import type { PostShareRequest } from '~/types/postShare'

// Lấy các bài viết đã chia sẻ bởi user
export const getSharedPosts = async (token?: string): Promise<SharedPost[]> => {
  try {
    const res = await http.get<ApiResponse<SharedPost[]>>(`/posts/shares/user`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi lấy bài viết đã chia sẻ:', error)
    throw new Error('Không thể lấy danh sách bài viết chia sẻ.')
  }
}

// Chia sẻ bài viết
export const sharePost = async (postId: number, data?: PostShareRequest, token?: string): Promise<string> => {
  try {
    const res = await http.post<ApiResponse<string>>(`/posts/shares/${postId}`, data, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi chia sẻ bài viết:', error)
    throw new Error('Chia sẻ bài viết thất bại.')
  }
}
