type Friend = {
  requestId: string
  senderId: string
  receiverId: string
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'NONE'
  createdAt: number
  updatedAt: number
}

type Friendship = {
  friendshipId: string
  userId1: string
  userId2: string
  createdAt: number
}

type FriendRequest = {
  requestId: string
  receiverId: string
}

type FriendRequestResponse = {
  requestId: string
  senderId: string
  senderName: string
  senderAvatarUrl: string
  receiverId: string
  status: string
  createdAt: number
  updatedAt: number
}

type FriendReponse = {
  friendId: string
  fullName: string
  avatarUrl: string
  createdAt: number
  status?: 'ONLINE' | 'OFFLINE' | 'IDLE' | 'AWAY' | 'UNKNOWN'
  minutesOffline?: number | null
}

export type { Friend, Friendship, FriendRequest, FriendRequestResponse, FriendReponse }
