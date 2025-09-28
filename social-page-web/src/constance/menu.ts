import { LucideIcon } from 'lucide-react'

export interface MenuItem {
  id: string
  icon: LucideIcon
  label: string
  badge: number | null
  path: string
}
