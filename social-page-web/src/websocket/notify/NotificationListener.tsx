import { useEffect } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import notificationSound from '~/assets/sounds/notification.mp3'
import { Notification } from '~/types/notification'
import { showNotificationToast } from '~/utils/alerts'
import { useAppSelector } from '~/hooks/redux'
import { useDispatch } from 'react-redux'
import { addNotification } from '~/store/slices/notification'

export default function NotificationListener() {
  const { accessToken } = useAppSelector((state) => state.user)
  const dispatch = useDispatch()

  useEffect(() => {
    if (!accessToken) return

    const stompClient = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8083/ws-notifications'),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      connectHeaders: {
        Authorization: 'Bearer ' + accessToken
      }
    })

    const playSound = () => {
      const audio = new Audio(notificationSound)
      audio.play().catch(() => {})
    }

    stompClient.onConnect = () => {
      console.log('STOMP connected')

      stompClient.subscribe('/user/queue/notifications', (message) => {
        console.log('Received notification:', message.body)
        const notification: Notification = JSON.parse(message.body)
        playSound()
        showNotificationToast('🔔 Thông báo mới!', notification.content)
        dispatch(addNotification(notification)) // cập nhật redux store
      })

      stompClient.subscribe('/user/queue/friend-notifications', (message) => {
        console.log('Received friend notification:', message.body)
        const notification: Notification = JSON.parse(message.body)
        playSound()
        showNotificationToast('🔔 Thông báo mới!', notification.content)
        dispatch(addNotification(notification)) // cập nhật redux store
      })
    }

    stompClient.onStompError = (frame) => {
      console.error('STOMP error:', frame.headers['message'], frame.body)
    }

    stompClient.activate()

    return () => {
      stompClient.deactivate()
    }
  }, [accessToken, dispatch])

  return null
}
