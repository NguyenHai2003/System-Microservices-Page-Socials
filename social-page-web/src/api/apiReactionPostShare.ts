import { ReactionType } from '~/types/reaction'
import { http } from '~/utils/http'
import { ApiResponse } from '~/types/api'

export const apiReactToPostShare = async (shareId: number, type: ReactionType, token?: string): Promise<void> => {
  try {
    await http.post<ApiResponse<void>>(`/posts/reaction/shares/${shareId}`, null, {
      params: { type },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error('Lỗi khi tương tác bài chia sẻ:', error)
    throw new Error('Tương tác thất bại. Vui lòng thử lại.')
  }
}

export const apiUnReactToPostShare = async (shareId: number, type: ReactionType, token?: string): Promise<void> => {
  try {
    await http.put<ApiResponse<void>>(`/posts/reaction/shares/${shareId}`, null, {
      params: { type },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error('Lỗi khi hủy tương tác bài chia sẻ:', error)
    throw new Error('Hủy tương tác thất bại. Vui lòng thử lại.')
  }
}

export const apiGetReactionsByShareId = async (shareId: number, token?: string): Promise<Map<string, number>> => {
  try {
    const response = await http.get<ApiResponse<Map<string, number>>>(`/posts/reaction/shares/${shareId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return response.data.result
  } catch (error) {
    console.error('Lỗi khi lấy danh sách reaction bài chia sẻ:', error)
    throw new Error('Lấy danh sách reaction thất bại. Vui lòng thử lại.')
  }
}
