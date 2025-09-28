import { PublicField } from './publicField'

type Contact = {
  email?: PublicField<string>
  website?: PublicField<string>
  socialLinks?: {
    [key: string]: PublicField<string>
  }
}

export type { Contact }
