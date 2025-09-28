type Notification = {
  id: number
  userId: string
  type: string
  content: string
  isRead: boolean
  createdAt: string
  relatedEntityId: string
  relatedEntityType: string
}

export type { Notification }
