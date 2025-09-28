import { http } from '~/utils/http'
import type { ApiResponse } from '~/types/api'
import type { CommentRequest, CommentResponse } from '~/types/comment'

export const getComments = async (postId: number, token?: string): Promise<CommentResponse[]> => {
  try {
    const res = await http.get<ApiResponse<CommentResponse[]>>(`/posts/comments/${postId}?limit=5`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi lấy bình luận:', error)
    throw new Error('Không thể tải danh sách bình luận.')
  }
}

export const getAllComments = async (postId: number, token?: string): Promise<CommentResponse[]> => {
  try {
    const res = await http.get<ApiResponse<CommentResponse[]>>(`/posts/comments/${postId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi lấy tất cả bình luận:', error)
    throw new Error('Không thể tải danh sách bình luận.')
  }
}

export const getCommentsByPostIds = async (
  postIds: number[],
  token: string
): Promise<Record<number, CommentResponse[]>> => {
  try {
    const res = await http.post('/posts/comments/all', postIds, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data.result
  } catch (error: any) {
    console.error('Failed to fetch comments by postIds:', error)
    throw new Error(error.response?.data?.message || 'Không thể tải comments, vui lòng thử lại.')
  }
}

export const createComment = async (postId: number, data: CommentRequest, token?: string): Promise<CommentResponse> => {
  try {
    const res = await http.post<ApiResponse<CommentResponse>>(`/posts/comments/${postId}`, data, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi tạo bình luận:', error)
    throw new Error('Tạo bình luận thất bại.')
  }
}

export const updateComment = async (
  commentId: number,
  data: CommentRequest,
  token?: string
): Promise<CommentResponse> => {
  try {
    const res = await http.put<ApiResponse<CommentResponse>>(`/posts/comments/${commentId}`, data, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi cập nhật bình luận:', error)
    throw new Error('Cập nhật bình luận thất bại.')
  }
}

export const deleteComment = async (commentId: number, token?: string): Promise<void> => {
  try {
    await http.delete<ApiResponse<void>>(`/posts/comments/${commentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
  } catch (error) {
    console.error('Lỗi khi xóa bình luận:', error)
    throw new Error('Xóa bình luận thất bại.')
  }
}

export const getReplyComments = async (commentId: number, token?: string): Promise<CommentResponse[]> => {
  try {
    const res = await http.get<ApiResponse<CommentResponse[]>>(`/posts/comments/reply/${commentId}?limit=5`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi lấy reply comment:', error)
    throw new Error('Không thể tải danh sách reply.')
  }
}

export const getAllReplyComments = async (commentId: number, token?: string): Promise<CommentResponse[]> => {
  try {
    const res = await http.get<ApiResponse<CommentResponse[]>>(`/posts/comments/reply/${commentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi lấy tất cả reply comment:', error)
    throw new Error('Không thể tải danh sách reply.')
  }
}

export const createReplyComment = async (
  commentId: number,
  data: CommentRequest,
  token?: string
): Promise<CommentResponse> => {
  try {
    const res = await http.post<ApiResponse<CommentResponse>>(`/posts/comments/reply/${commentId}`, data, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi tạo reply comment:', error)
    throw new Error('Tạo reply comment thất bại.')
  }
}

export const updateReplyComment = async (
  replyId: number,
  data: CommentRequest,
  token?: string
): Promise<CommentResponse> => {
  try {
    const res = await http.put<ApiResponse<CommentResponse>>(`/posts/comments/reply/${replyId}`, data, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data.result
  } catch (error) {
    console.error('Lỗi khi cập nhật reply comment:', error)
    throw new Error('Cập nhật reply comment thất bại.')
  }
}

export const deleteReplyComment = async (replyId: number, token?: string): Promise<void> => {
  try {
    await http.delete<ApiResponse<void>>(`/posts/comments/reply/${replyId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
  } catch (error) {
    console.error('Lỗi khi xóa reply comment:', error)
    throw new Error('Xóa reply comment thất bại.')
  }
}
