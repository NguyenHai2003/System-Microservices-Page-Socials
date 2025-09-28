import { Profile } from '../profile'
import { Contact } from './contact'
import { Detail } from './detail'
import { Education } from './education'
import { FamilyMember } from './familyMember'
import { Relationship } from './relationship'
import { Work } from './work'

type ProfileDetails = {
  profileDetailsId: string
  userId: string
  isFriend: boolean
  profile: Profile
  education: Education[]
  work: Work[]
  contact: Contact
  relationship: Relationship
  familyMember: FamilyMember[]
  detail: Detail
}

export type { ProfileDetails }
