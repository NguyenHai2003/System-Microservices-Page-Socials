// notificationSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Notification } from '~/types/notification'

interface NotificationState {
  notifications: Notification[]
}

const initialState: NotificationState = {
  notifications: []
}

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setNotifications(state, action: PayloadAction<Notification[]>) {
      state.notifications = action.payload
    },
    addNotification(state, action: PayloadAction<Notification>) {
      state.notifications.unshift(action.payload)
    },
    markAllRead(state) {
      state.notifications = state.notifications.map((n) => ({ ...n, isRead: true }))
    },
    markRead(state, action: PayloadAction<number>) {
      const id = action.payload
      const index = state.notifications.findIndex((n) => n.id === id)
      if (index !== -1) state.notifications[index].isRead = true
    },
    removeNotification(state, action: PayloadAction<number>) {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload)
    }
  }
})

export const { addNotification, setNotifications, markAllRead, markRead, removeNotification } =
  notificationSlice.actions
export default notificationSlice.reducer
