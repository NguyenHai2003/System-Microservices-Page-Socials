import { RelationshipStatus } from '~/page/enums/RelationshipStatus'

type Relationship = {
  status?: RelationshipStatus
  partnerName?: string
  startDate?: string
  isPublic?: boolean
}

export type { Relationship }
