import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { useAppSelector } from '~/hooks/redux'
import throttle from 'lodash.throttle'

interface PresenceEvent {
  userId: string
  eventType: 'TYPING' | 'ONLINE' | 'OFFLINE' | 'IDLE' | 'AWAY' | 'PONG'
  timestamp: number
}

interface PresenceContextType {
  userStatuses: Record<string, string>
  isConnected: boolean
  userId: string | null
  accessToken: string | null
  connect: () => void
  disconnect: () => void
}

const PresenceContext = createContext<PresenceContextType | undefined>(undefined)

export const PresenceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stompClient, setStompClient] = useState<Client | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [userStatuses, setUserStatuses] = useState<Record<string, string>>({})
  const { userData, accessToken } = useAppSelector((state) => state.user)
  const userId = userData?.userId ?? null
  const inactivityTimeout = useRef<NodeJS.Timeout | null>(null)

  const MAX_IDLE_TIME = 60000 // 60 giây

  const connect = useCallback(() => {
    if (!userId || !accessToken) {
      console.error('Vui lòng đăng nhập lại.')
      window.location.href = '/login'
      return
    }

    const socket = new SockJS('http://localhost:8089/ws-presence')
    const client = new Client({
      webSocketFactory: () => socket,
      connectHeaders: { Authorization: `Bearer ${accessToken}` },
      onConnect: () => {
        setIsConnected(true)
        setStompClient(client)
        console.log('Đã kết nối WebSocket.')

        client.subscribe('/topic/presence', (event) => {
          const data: PresenceEvent = JSON.parse(event.body)
          setUserStatuses((prev) => ({
            ...prev,
            [data.userId]: data.eventType
          }))
        })

        client.subscribe(`/topic/presence/${userId}/ping`, () => {
          console.log(`Nhận PING từ server (${userId})`)
          throttledSendPong()
          resetInactivityTimer()
        })
      },
      onStompError: (error) => {
        console.error(`Lỗi kết nối STOMP: ${error}`)
        setIsConnected(false)
      }
    })

    client.activate()
  }, [userId, accessToken])

  const disconnect = useCallback(() => {
    if (stompClient) {
      stompClient.deactivate()
      setStompClient(null)
      setIsConnected(false)
      console.log('Đã ngắt kết nối WebSocket.')
    }
  }, [stompClient])

  const sendPong = useCallback(() => {
    if (stompClient && stompClient.active && userId) {
      const pong: PresenceEvent = {
        userId,
        eventType: 'PONG',
        timestamp: Date.now()
      }
      stompClient.publish({ destination: '/app/presence', body: JSON.stringify(pong) })
      console.log(`Đã gửi PONG (${userId})`)
    }
  }, [stompClient, userId])

  const throttledSendPong = useCallback(
    throttle(() => {
      sendPong()
    }, 10000), // Giới hạn gửi mỗi 10s
    [sendPong]
  )

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimeout.current) clearTimeout(inactivityTimeout.current)
    inactivityTimeout.current = setTimeout(() => {
      console.log('Không hoạt động quá lâu. Ngắt kết nối.')
      disconnect()
    }, MAX_IDLE_TIME)
  }, [disconnect])

  const handleUserInteraction = useCallback(
    (source: string) => {
      console.log(`Tương tác: ${source}`)
      throttledSendPong()
      resetInactivityTimer()
    },
    [throttledSendPong, resetInactivityTimer]
  )

  const handleDomEvent = useCallback(
    (e: Event) => {
      handleUserInteraction(e.type)
    },
    [handleUserInteraction]
  )

  const handleVisibilityChange = useCallback(() => {
    if (document.visibilityState === 'visible' && document.hasFocus()) {
      handleUserInteraction('visibility')
    }
  }, [handleUserInteraction])

  useEffect(() => {
    if (isConnected) {
      const events = ['click', 'keydown', 'mousemove', 'scroll']
      events.forEach((event) => {
        document.addEventListener(event, handleDomEvent)
      })
      document.addEventListener('visibilitychange', handleVisibilityChange)

      return () => {
        events.forEach((event) => {
          document.removeEventListener(event, handleDomEvent)
        })
        document.removeEventListener('visibilitychange', handleVisibilityChange)
        if (inactivityTimeout.current) clearTimeout(inactivityTimeout.current)
      }
    }
  }, [isConnected, handleDomEvent, handleVisibilityChange])

  return (
    <PresenceContext.Provider
      value={{
        userStatuses,
        isConnected,
        userId,
        accessToken,
        connect,
        disconnect
      }}
    >
      {children}
    </PresenceContext.Provider>
  )
}

export const usePresence = () => {
  const context = useContext(PresenceContext)
  if (!context) {
    throw new Error('usePresence must be used within a PresenceProvider')
  }
  return context
}
