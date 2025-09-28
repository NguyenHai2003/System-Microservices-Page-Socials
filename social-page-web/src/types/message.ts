//import { LucideIcon } from 'lucide-react'

type UserStatus = "online" | "offline" | "away";
export interface User {
  id: string
  name: string
  avatar: string
   status: UserStatus;
  lastSeen?: string
}

// export interface Message {
//   id: string
//   senderId: string
//   receiverId: string
//   content: string
//   type: 'text' | 'image' | 'file' | 'voice'
//   timestamp: Date
//   status: 'sent' | 'delivered' | 'read'
//   replyTo?: string
// }

export type MessageStatus = 'sent' | 'delivered' | 'read' | undefined;

export type Message = {
  id: string
  senderId: string
  receiverId?: string
  content: string | null
  cipherText: string
  timestamp: number | Date
  isReadBy: string[]
  deletedBy: string[]
  encryptedKeys: Record<string, string>
  encryptionAlg: string
  status?: MessageStatus   
}



export interface Chat {
  id: string
  participants: string[]
  lastMessage: Message | null    // <-- Sửa chỗ này!
  unreadCount: number
  isGroup: boolean
  groupName?: string
}

interface RawMessage {
  idMessage: string
  senderId: string
  receiverId?: string
  conversationId: string
  text: string | null
  cipherText: string
  encryptionAlg: string
  timestamp: number
  status?: 'sent' | 'delivered' | 'read'
}


export const mockUsers: User[] = [
  { id: '1', name: 'Nguyễn Minh Anh', avatar: 'MA', status: 'online' },
  { id: '2', name: 'Trần Văn Bảo', avatar: 'TB', status: 'away', lastSeen: '5 phút trước' },
  { id: '3', name: 'Lê Thị Cẩm', avatar: 'LC', status: 'offline', lastSeen: '2 giờ trước' },
  { id: '4', name: 'Phạm Đức Duy', avatar: 'PD', status: 'online' },
  { id: '5', name: 'Hoàng Thị Emi', avatar: 'HE', status: 'away', lastSeen: '1 giờ trước' }
]

// export const mockMessages: Message[] = [
//   {
//     id: '1',
//     senderId: '1',
//     receiverId: 'me',
//     content: 'Chào bạn! Bạn có khỏe không?',
//     type: 'text',
//     timestamp: new Date(Date.now() - 1000 * 60 * 30),
//     status: 'read'
//   },
//   {
//     id: '2',
//     senderId: 'me',
//     receiverId: '1',
//     content: 'Chào Anh! Mình khỏe, cảm ơn bạn. Bạn thế nào?',
//     type: 'text',
//     timestamp: new Date(Date.now() - 1000 * 60 * 25),
//     status: 'read'
//   },
//   {
//     id: '3',
//     senderId: '1',
//     receiverId: 'me',
//     content: 'Mình cũng ổn. Hôm nay có dự án mới thú vị lắm!',
//     type: 'text',
//     timestamp: new Date(Date.now() - 1000 * 60 * 20),
//     status: 'read'
//   },
//   {
//     id: '4',
//     senderId: 'me',
//     receiverId: '1',
//     content: 'Thật sao? Kể mình nghe đi!',
//     type: 'text',
//     timestamp: new Date(Date.now() - 1000 * 60 * 15),
//     status: 'delivered'
//   },
//   {
//     id: '5',
//     senderId: '2',
//     receiverId: 'me',
//     content: 'Được rồi, hẹn gặp bạn sau!',
//     type: 'text',
//     timestamp: new Date(Date.now() - 1000 * 60 * 60),
//     status: 'read'
//   },
//   {
//     id: '6',
//     senderId: 'me',
//     receiverId: '3',
//     content: 'Cảm ơn bạn nhiều!',
//     type: 'text',
//     timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
//     status: 'delivered'
//   }
// ]
