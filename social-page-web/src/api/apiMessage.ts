import { ApiResponse } from '../types/api'
import { Message } from '../types/message'
import { http } from '../utils/http'

/**
 * Lấy tất cả message của một conversation.
 * @param token Bearer token
 * @param conversationId ID cuộc trò chuyện
 */
export const apiGetAllMessages = async (token: string, conversationId: string): Promise<{ code: number; result: Message[] | null }> => {
  try {
    const response = await http.get<ApiResponse<Message[]>>(
      `/messages/all-messages/${conversationId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
    )
    return {
      code: response.data.code,
      result: response.data.result
    }
  } catch (error) {
    console.error('Get all messages failed:', error)
    return { code: 500, result: null }
  }
}

/**
 * Gửi message mới (qua REST API, dùng cho trường hợp gửi bình thường ngoài websocket)
 * @param token Bearer token
 * @param messagePayload Thông tin tin nhắn
 */
export type SendMessagePayload = {
  conversationId: string
  text: string
  // add more fields if needed (attachments, etc.)
}
export const apiSendMessage = async (token: string, messagePayload: SendMessagePayload): Promise<{ code: number; result: Message | null }> => {
  try {
    const response = await http.post<ApiResponse<Message>>(
      '/messages/send',
      messagePayload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
    )
    return {
      code: response.data.code,
      result: response.data.result
    }
  } catch (error) {
    console.error('Send message failed:', error)
    return { code: 500, result: null }
  }
}

/**
 * Đánh dấu message là đã đọc (REST API)
 */
export const apiMarkMessageRead = async (token: string, messageId: string): Promise<{ code: number }> => {
  try {
    const response = await http.post<ApiResponse<null>>(
      `/messages/mark-read/${messageId}`,
      null,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
    )
    return { code: response.data.code }
  } catch (error) {
    console.error('Mark message read failed:', error)
    return { code: 500 }
  }
}

/**
 * Xóa message (REST API)
 */
export const apiDeleteMessage = async (token: string, messageId: string): Promise<{ code: number }> => {
  try {
    const response = await http.delete<ApiResponse<null>>(
      `/messages/delete/${messageId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
    )
    return { code: response.data.code }
  } catch (error) {
    console.error('Delete message failed:', error)
    return { code: 500 }
  }
}
