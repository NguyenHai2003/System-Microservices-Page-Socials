import { ReactionType } from '~/types/reaction'

// Twemoji CDN links
export const ReactionTabs: {
  type: 'ALL' | ReactionType
  label: string
  iconUrl: string
}[] = [
  {
    type: 'ALL',
    label: 'Tất cả',
    iconUrl: 'https://twemoji.maxcdn.com/v/latest/svg/1f465.svg' // 👥
  },
  {
    type: 'LIKE',
    label: 'Thích',
    iconUrl: 'https://twemoji.maxcdn.com/v/latest/72x72/1f44d.png' // 👍
  },
  {
    type: 'LOVE',
    label: 'Yêu',
    iconUrl: 'https://twemoji.maxcdn.com/v/latest/svg/2764.svg' // ❤️
  },
  {
    type: 'HAHA',
    label: 'Haha',
    iconUrl: 'https://twemoji.maxcdn.com/v/latest/svg/1f606.svg' // 😆
  },
  {
    type: 'WOW',
    label: 'Wow',
    iconUrl: 'https://twemoji.maxcdn.com/v/latest/svg/1f62e.svg' // 😲
  },
  {
    type: 'SAD',
    label: 'Buồn',
    iconUrl: 'https://twemoji.maxcdn.com/v/latest/svg/1f622.svg' // 😢
  },
  {
    type: 'ANGRY',
    label: 'Dỗi',
    iconUrl: 'https://twemoji.maxcdn.com/v/latest/svg/1f620.svg' // 😠
  }
]

export const emojiMap: Record<ReactionType, string> = {
  LIKE: 'https://twemoji.maxcdn.com/v/latest/72x72/1f44d.png',
  LOVE: 'https://twemoji.maxcdn.com/v/latest/72x72/2764.png',
  HAHA: 'https://twemoji.maxcdn.com/v/latest/72x72/1f606.png',
  WOW: 'https://twemoji.maxcdn.com/v/latest/72x72/1f62e.png',
  SAD: 'https://twemoji.maxcdn.com/v/latest/72x72/1f622.png',
  ANGRY: 'https://twemoji.maxcdn.com/v/latest/72x72/1f620.png'
}
