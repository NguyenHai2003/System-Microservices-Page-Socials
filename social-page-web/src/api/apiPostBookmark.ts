import { http } from '~/utils/http'
import type { ApiResponse } from '~/types/api'
import type { Post } from '~/types/post'

// Lấy danh sách bài viết đã lưu bởi user
export const getBookmarkedPosts = async (userId: string, token?: string): Promise<Post[]> => {
  try {
    const res = await http.get<ApiResponse<Post[]>>(`/posts/bookmark/user/${userId}`, {
      headers: token ? { Authorization: token } : undefined
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi lấy bài viết bookmark:', error)
    throw new Error('Không thể lấy danh sách bài viết đã lưu.')
  }
}

// Lưu bài viết
export const bookmarkPost = async (postId: number, token?: string): Promise<void> => {
  try {
    await http.post<ApiResponse<string>>(`/posts/bookmark/${postId}`, null, {
      headers: token ? { Authorization: token } : undefined
    })
  } catch (error) {
    console.error('Lỗi khi lưu bài viết:', error)
    throw new Error('Lưu bài viết thất bại.')
  }
}
