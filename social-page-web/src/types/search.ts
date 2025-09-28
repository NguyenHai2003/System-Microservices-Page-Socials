import { Post } from './post'

export enum SearchType {
  ALL = 'ALL',
  POST = 'POST',
  USER = 'USER'
}

export interface SearchResult {
  users: UserSearchResult[]
  posts: Post[]
  totalCount: number
}

export interface UserSearchResult {
  userId: string
  fullName: string
  email: string | null
  phone: string
  address: string
  dob: string
  avatar: string
}
