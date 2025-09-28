import { http } from '~/utils/http'
import type { ApiResponse } from '~/types/api'
import type { FriendReponse, FriendRequest, FriendRequestResponse } from '~/types/friend'

// Gửi lời mời kết bạn
export const sendFriendRequest = async (
  senderId: string,
  receiverId: string,
  token?: string
): Promise<FriendRequest> => {
  const res = await http.post<ApiResponse<FriendRequest>>(
    '/friends/request',
    { senderId, receiverId },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
  return res.data.result
}

// Chấp nhận lời mời kết bạn
export const acceptFriendRequest = async (
  requestId: string,
  receiverId: string,
  token?: string
): Promise<FriendRequest> => {
  const res = await http.post<ApiResponse<FriendRequest>>(
    '/friends/request/accept',
    { requestId, receiverId },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
  return res.data.result
}

// Từ chối lời mời kết bạn
export const rejectFriendRequest = async (
  requestId: string,
  receiverId: string,
  token?: string
): Promise<FriendRequest> => {
  const res = await http.post<ApiResponse<FriendRequest>>(
    '/friends/request/reject',
    { requestId, receiverId },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
  return res.data.result
}

// Lấy danh sách bạn bè
export const apiGetFriends = async (token?: string): Promise<FriendReponse[]> => {
  const res = await http.get<ApiResponse<FriendReponse[]>>(`/friends`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  return res.data.result
}

// Lấy danh sách lời mời kết bạn đang chờ
export const getPendingFriendRequests = async (token?: string): Promise<FriendRequestResponse[]> => {
  const res = await http.get<ApiResponse<FriendRequestResponse[]>>(`/friends/requests/pending`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  return res.data.result
}

// Hủy kết bạn
export const removeFriend = async (userId: string, friendId: string, token?: string): Promise<boolean> => {
  const res = await http.delete<ApiResponse<boolean>>(`/friends/${userId}/remove/${friendId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  return res.data.result
}

// Kiểm tra 2 người có là bạn không
export const apiIsFriend = async (userId: string, friendId: string, token?: string): Promise<boolean> => {
  const res = await http.get<ApiResponse<boolean>>(`/friends/${userId}/is-friend/${friendId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  return res.data.result
}

type FriendStatusResponse = {
  senderId: string
  receiverId: string
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'NONE'
}

export const checkFriendRequestStatus = async (
  senderId: string,
  receiverId: string,
  token?: string
): Promise<FriendStatusResponse> => {
  const res = await http.get<FriendStatusResponse>(`/friends/status`, {
    params: { senderId, receiverId },
    headers: { Authorization: `Bearer ${token}` }
  })
  return res.data
}
