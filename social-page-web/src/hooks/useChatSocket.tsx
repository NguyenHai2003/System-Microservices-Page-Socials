import { useState, useRef, useEffect, useCallback } from 'react'
import SockJS from 'sockjs-client'
import Stomp from 'stompjs'

export type MessageEvent = {
  type: 'received' | 'sent' | 'read' | 'deleted',
  message: any,
}

export default function useChatSocket(token: string) {
  const [connected, setConnected] = useState(false)
  const [lastFrame, setLastFrame] = useState<string>()
  const [events, setEvents] = useState<MessageEvent[]>([])
  const stompClientRef = useRef<any>(null)

  const connect = useCallback(() => {
    if (!token || token === 'Bearer ...') return;
    const socket = new SockJS('http://localhost:8086/ws-chat')
    const stompClient = Stomp.over(socket)
    stompClientRef.current = stompClient
    stompClient.connect(
      { Authorization: token },
      function (frame?: any) {
        setConnected(true)
        setLastFrame(frame ? frame.command : undefined)
        stompClient.subscribe('/user/queue/messages', (msg: any) => {
          const message = JSON.parse(msg.body)
          setEvents(evts => [{ type: 'received', message }, ...evts])
        })
      },
      function (err: any) {
        setConnected(false)
        setLastFrame(String(err))
      }
    )
  }, [token])

  const disconnect = useCallback(() => {
    if (stompClientRef.current) {
      stompClientRef.current.disconnect(() => {})
      setConnected(false)
    }
  }, [])

  useEffect(() => {
    // Auto-connect on mount/token change
    connect()
    return () => {
      disconnect()
    }
  }, [token, connect, disconnect])

  // sendMessage, markRead, deleteMessage giữ nguyên
  const sendMessage = useCallback((conversationId: string, text: string) => {
    if (!stompClientRef.current?.connected) return
    stompClientRef.current.send('/app/chat.send', { Authorization: token }, JSON.stringify({ conversationId, text }))
    setEvents(evts => [{ type: 'sent', message: { conversationId, text, timestamp: new Date() } }, ...evts])
  }, [token])

  const markRead = useCallback((conversationId: string, messageId: string) => {
    if (!stompClientRef.current?.connected) return
    stompClientRef.current.send('/app/chat.markRead', { Authorization: token }, JSON.stringify({ conversationId, messageId }))
    setEvents(evts => [{ type: 'read', message: { conversationId, messageId } }, ...evts])
  }, [token])

  const deleteMessage = useCallback((conversationId: string, messageId: string) => {
    if (!stompClientRef.current?.connected) return
    stompClientRef.current.send('/app/chat.delete', { Authorization: token }, JSON.stringify({ conversationId, messageId }))
    setEvents(evts => [{ type: 'deleted', message: { conversationId, messageId } }, ...evts])
  }, [token])

  return {
    connected,
    lastFrame,
    sendMessage,
    markRead,
    deleteMessage,
    events,
    connect,
    disconnect,
  }
}
