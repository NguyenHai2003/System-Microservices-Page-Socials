import { ApiResponse } from "../types/api";
import { Chat } from "../types/message";
import { http } from "../utils/http";

/**
 * Lấy tất cả conversations của user hiện tại (dựa trên Bearer token)
 */
export const apiGetAllConversations = async (token: string): Promise<{ code: number; result: Chat[] | null }> => {
    try {
      const response = await http.get<ApiResponse<Chat[]>>(
        '/conversations',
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
      console.error('Get all conversations failed:', error)
      return { code: 500, result: null }
    }
  }
  
  /**
   * Tạo mới một conversation
   * @param token Bearer token
   * @param payload Dữ liệu tạo mới conversation (tùy backend)
   */
  export type CreateConversationPayload = {
    participants: string[] // ví dụ: danh sách userId của các thành viên
    groupName?: string
    groupAvatar?: string
    // có thể mở rộng các field khác
  }
  export const apiCreateConversation = async (token: string, payload: CreateConversationPayload): Promise<{ code: number; result: Chat | null }> => {
    try {
      const response = await http.post<ApiResponse<Chat>>(
        '/conversations',
        payload,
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
      console.error('Create conversation failed:', error)
      return { code: 500, result: null }
    }
  }
  
  /**
   * (Optional) Lấy chi tiết một conversation
   */
  export const apiGetConversationDetail = async (token: string, conversationId: string): Promise<{ code: number; result: Chat | null }> => {
    try {
      const response = await http.get<ApiResponse<Chat>>(
        `/conversations/${conversationId}`,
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
      console.error('Get conversation detail failed:', error)
      return { code: 500, result: null }
    }
  }
  