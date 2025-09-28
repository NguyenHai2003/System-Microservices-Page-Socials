import { CommentRequest, CommentResponse } from '~/types/comment'
import { http } from '~/utils/http'
import { ApiResponse } from '~/types/api'

export const apiGetPostShareComments = async (shareId: number, token?: string): Promise<CommentResponse[]> => {
  try {
    const response = await http.get<ApiResponse<CommentResponse[]>>(`/posts/comments/shares/${shareId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return response.data.result
  } catch (error) {
    console.error('Lỗi khi lấy danh sách bình luận bài chia sẻ:', error)
    throw new Error('Lấy danh sách bình luận thất bại. Vui lòng thử lại.')
  }
}

export const apiCreatePostShareComment = async (
  shareId: number,
  request: CommentRequest,
  token?: string
): Promise<CommentResponse> => {
  try {
    const response = await http.post<ApiResponse<CommentResponse>>(`/posts/comments/shares/${shareId}`, request, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return response.data.result
  } catch (error) {
    console.error('Lỗi khi tạo bình luận bài chia sẻ:', error)
    throw new Error('Tạo bình luận thất bại. Vui lòng thử lại.')
  }
}

export const apiUpdatePostShareComment = async (
  commentId: number,
  request: CommentRequest,
  token?: string
): Promise<CommentResponse> => {
  try {
    const response = await http.put<ApiResponse<CommentResponse>>(`/posts/comments/shares/${commentId}`, request, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return response.data.result
  } catch (error) {
    console.error('Lỗi khi cập nhật bình luận bài chia sẻ:', error)
    throw new Error('Cập nhật bình luận thất bại. Vui lòng thử lại.')
  }
}

export const apiDeletePostShareComment = async (commentId: number, token?: string): Promise<void> => {
  try {
    await http.delete<ApiResponse<void>>(`/posts/comments/shares/${commentId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error('Lỗi khi xóa bình luận bài chia sẻ:', error)
    throw new Error('Xóa bình luận thất bại. Vui lòng thử lại.')
  }
}
