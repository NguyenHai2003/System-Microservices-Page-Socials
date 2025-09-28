import { PublicField } from './publicField'

type Detail = {
  quote?: PublicField<string>
  nickname?: PublicField<string>
  bloodType?: PublicField<string>
  religion?: PublicField<string>
  languages?: PublicField<string[]>
}

export type { Detail }
