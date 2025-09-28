import React, { useState, useRef, useEffect } from 'react'
import { Search, Phone, Video, MoreHorizontal, ArrowLeft } from 'lucide-react'
import { Chat, Message} from '~/types/message'
import UserAvatar from './components/UserAvatar'
import MessageBubble from './components/MessageBubble'
import MessageInput from './components/MessageInput'
import ChatListItem from './components/ChatListItem'
import MessageHeader from './components/MessageHeader'
import { apiGetAllConversations } from '~/api/apiConversation'
import { useAppSelector } from '~/hooks/redux'
import { apiGetProfilesByUserIds } from '~/api/apiUser'
import { apiGetAllMessages } from '~/api/apiMessage'

function convertRawMessageToMessage(m: any): Message {
  return {
    id: m.idMessage,
    senderId: m.senderId,
    receiverId: m.receiverId ?? '', 
    content: m.text ?? '[Đã mã hóa]',
    cipherText: m.cipherText,
    timestamp: m.timestamp, 
    isReadBy: m.isReadBy ?? [],
    deletedBy: m.deletedBy ?? [],
    encryptedKeys: m.encryptedKeys ?? {},
    encryptionAlg: m.encryptionAlg ?? '',
  }
}

function normalizeChats(data: any[]): Chat[] {
  return data.map((c) => ({
    id: c.idConversation || c.id,
    participants: c.participants,
    lastMessage: c.lastMessage
      ? convertRawMessageToMessage(c.lastMessage)
      : null,
    unreadCount: typeof c.unreadCount === 'number' ? c.unreadCount : 0,
    isGroup: typeof c.group === 'boolean'
      ? c.group
      : (c.isGroup ?? false),
    groupName: c.groupName ?? undefined,
  }))
}


const MessagingPage: React.FC = () => {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null)
  const [messageInput, setMessageInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [loadingMessages, setLoadingMessages] = useState(false);
  const { userData, accessToken } = useAppSelector((state) => state.user)
  const [chats, setChats] = useState<Chat[]>([]); 
  const [userProfiles, setUserProfiles] = useState<Record<string, { fullName: string, avatarUrl: string }>>({});

  useEffect(() => {
    if (!accessToken) {
      setChats([]);
      return;
    }
    apiGetAllConversations(accessToken)
      .then(res => {
        if (res && res.code === 200 && Array.isArray(res.result)) {
          setChats(normalizeChats(res.result));
        } else {
          setChats([]);
        }
      })
      .catch(() => setChats([]));
  }, [accessToken]);
  console.log(accessToken)
  console.log(chats)
  console.log('userProfiles', userProfiles);

  useEffect(() => {
    if (!accessToken || !userData?.userId || chats.length === 0) return;
    // Lấy tất cả userId khác mình
    const allUserIds = Array.from(new Set(
      chats.flatMap(chat => chat.participants.filter(id => id !== userData.userId))
    ));
    if (allUserIds.length === 0) return;
  
    apiGetProfilesByUserIds(allUserIds, accessToken)
      .then(profiles => {
        // { userId: {fullName, avatarUrl}, ... }
        const userMap = Object.fromEntries(profiles.map((p: { userId: any; fullName: any; avatarUrl: any }) => [p.userId, { fullName: p.fullName, avatarUrl: p.avatarUrl }]));
        setUserProfiles(userMap);
      })
      .catch(() => setUserProfiles({}));
  }, [chats, accessToken, userData]);
    

  useEffect(() => {
    if (!selectedChatId || !accessToken) {
      setMessages([]);
      return;
    }
    setLoadingMessages(true);
    apiGetAllMessages(accessToken, selectedChatId)
      .then(res => {
        if (res.code === 200 && Array.isArray(res.result)) {
          // Chuyển đổi toàn bộ mảng messages
          const converted = res.result.map(convertRawMessageToMessage);
          console.log(converted)
          setMessages(converted);
        } else {
          setMessages([]);
        }
      })
      .catch(() => setMessages([]))
      .finally(() => setLoadingMessages(false));
  }, [selectedChatId, accessToken]);


  // const chats: Chat[] = [
  //   {
  //     id: '1',
  //     participants: ['1', 'me'],
  //     lastMessage: mockMessages[mockMessages.length - 1],
  //     unreadCount: 2,
  //     isGroup: false
  //   },
  //   {
  //     id: '2',
  //     participants: ['2', 'me'],
  //     lastMessage: {
  //       id: '5',
  //       senderId: '2',
  //       receiverId: 'me',
  //       content: 'Được rồi, hẹn gặp bạn sau!',
  //       type: 'text',
  //       timestamp: new Date(Date.now() - 1000 * 60 * 60),
  //       status: 'read'
  //     },
  //     unreadCount: 0,
  //     isGroup: false
  //   },
  //   {
  //     id: '3',
  //     participants: ['3', 'me'],
  //     lastMessage: {
  //       id: '6',
  //       senderId: 'me',
  //       receiverId: '3',
  //       content: 'Cảm ơn bạn nhiều!',
  //       type: 'text',
  //       timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
  //       status: 'delivered'
  //     },
  //     unreadCount: 0,
  //     isGroup: false
  //   }
  // ]

  const selectedChat = selectedChatId ? chats.find(chat => chat.id === selectedChatId) : null;
  const otherUserId = selectedChat?.participants.find(id => id !== userData?.userId);
  const selectedUser = otherUserId
    ? {
      id: otherUserId,
      name: userProfiles[otherUserId]?.fullName ?? otherUserId,
      avatar: userProfiles[otherUserId]?.avatarUrl ?? '',
      status: 'offline' as 'offline', // Có thể update nếu backend trả về status
    }
  : null;


  const filteredChats = chats.filter((chat) => {
    const otherUserId = chat.participants.find(id => id !== userData?.userId) || 'unknown';
    const profile = userProfiles[otherUserId];
    if (searchQuery && profile) {
      return profile.fullName.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });
  

  const handleSendMessage = () => {
    if (messageInput.trim() && selectedUser) {
      const newMessage: Message = {
        id: Date.now().toString(),
        senderId: userData?.userId ?? 'me',
        receiverId: selectedUser.id,
        content: messageInput.trim(),
        cipherText: '',
        timestamp: Date.now(), 
        isReadBy: [],
        deletedBy: [],
        encryptedKeys: {},
        encryptionAlg: '',
      }      
      setMessages([...messages, newMessage])
      setMessageInput('')
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  return (
    <div className='h-screen bg-white flex'>
      {selectedChat && selectedUser ? (
        <div className='flex-1 flex flex-col'>
          <div className='p-4 border-b border-gray-200 bg-white'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <button
                  onClick={() => setSelectedChatId(null)}
                  className='p-2 text-gray-500 hover:text-pink-500 hover:bg-pink-50 rounded-full transition-colors'
                >
                  <ArrowLeft size={20} />
                </button>
                <UserAvatar user={selectedUser} size='lg' />
                <div>
                  <h2 className='font-semibold text-gray-900'>{selectedUser.name}</h2>
                  <p className='text-sm text-gray-500'>Offline</p>
                </div>
              </div>
              <div className='flex gap-2'>
                <button className='p-2 text-gray-500 hover:text-pink-500 hover:bg-pink-50 rounded-full transition-colors'>
                  <Phone size={20} />
                </button>
                <button className='p-2 text-gray-500 hover:text-pink-500 hover:bg-pink-50 rounded-full transition-colors'>
                  <Video size={20} />
                </button>
                <button className='p-2 text-gray-500 hover:text-pink-500 hover:bg-pink-50 rounded-full transition-colors'>
                  <MoreHorizontal size={20} />
                </button>
              </div>
            </div>
          </div>

          <div className='flex-1 overflow-y-auto p-4 bg-pink-50/30'>
            <div className='max-w-4xl mx-auto'>
            {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.senderId === userData?.userId} // hoặc 'me'
            user={message.senderId !== userData?.userId ? selectedUser : undefined}
          />
        ))}

                      <div ref={messagesEndRef} />
            </div>
          </div>

          <MessageInput value={messageInput} onChange={setMessageInput} onSend={handleSendMessage} />
        </div>
      ) : (
        <div className='flex-1 flex flex-col bg-white'>
          <div className='border-b border-gray-200'>
            <MessageHeader />
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400' size={18} />
              <input
                type='text'
                placeholder='Tìm kiếm cuộc trò chuyện...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='w-full pl-10 pr-4 py-2 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent'
              />
            </div>
          </div>

          <div className='flex-1 overflow-y-auto p-2'>
            <div className='space-y-1'>
              {filteredChats.map((chat) => {
                const otherUserId = chat.participants.find(id => id !== userData?.userId) || 'unknown';
                const profile = userProfiles[otherUserId];
                const user = {
                  id: otherUserId,
                  name: profile?.fullName ?? otherUserId,
                  avatar: profile?.avatarUrl ?? '',
                  status: 'offline' as 'offline',
                };
                return (
                  <ChatListItem
                    key={chat.id}
                    chat={chat}
                    user={user}
                    isActive={selectedChatId === chat.id}
                    onClick={() => setSelectedChatId(chat.id)}
                  />
                );
              })}
            </div>

          </div>
        </div>
      )}
    </div>
  )
}

export default MessagingPage
