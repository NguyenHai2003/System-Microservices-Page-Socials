import { http } from '~/utils/http'
import type { ApiResponse } from '~/types/api'
import type { ReactionType, ReactionSummaryResponse } from '~/types/reaction'

// Gửi reaction lên bài viết
export const apiReactToPost = async (postId: number, type: ReactionType, token?: string): Promise<void> => {
  try {
    await http.post<ApiResponse<void>>(`/posts/reaction/${postId}`, null, {
      params: { type },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error('Lỗi khi tương tác bài viết:', error)
    throw new Error('Tương tác thất bại. Vui lòng thử lại.')
  }
}

// Bỏ reaction lên bài viết
export const apiUnReactToPost = async (postId: number, type: ReactionType, token?: string): Promise<void> => {
  try {
    await http.put<ApiResponse<void>>(`/posts/reaction/${postId}`, null, {
      params: { type },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error('Lỗi khi gỡ tương tác bài viết:', error)
    throw new Error('Gỡ tương tác thất bại. Vui lòng thử lại.')
  }
}

// Gửi reaction lên comment bài viết
export const apiReactToComment = async (commentId: number, type: ReactionType, token?: string): Promise<void> => {
  try {
    await http.post<ApiResponse<void>>(`/posts/reaction/comments/${commentId}`, null, {
      params: { type },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error('Lỗi khi tương tác bài viết:', error)
    throw new Error('Tương tác thất bại. Vui lòng thử lại.')
  }
}

// Lấy reactions summary cho nhiều post
export const getReactionsByPosts = async (postIds: number[], token?: string) => {
  try {
    const res = await http.get<ApiResponse<Record<number, { counts: Record<string, number> }>>>(`/posts/reaction`, {
      params: { ids: postIds.join(',') }, // -> ids=10,11,12
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi lấy thống kê cảm xúc:', error)
    throw new Error('Không thể lấy dữ liệu cảm xúc.')
  }
}

// Lấy tổng hợp các loại cảm xúc theo comment
export const getReactionsByComment = async (commentId: number, token?: string): Promise<ReactionSummaryResponse> => {
  try {
    const res = await http.get<ApiResponse<ReactionSummaryResponse>>(`/posts/reaction/comments/${commentId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi lấy thống kê cảm xúc comment:', error)
    throw new Error('Không thể lấy dữ liệu cảm xúc comment.')
  }
}
