import twemoji from 'twemoji'

interface EmojiProps {
  emoji: string
  size?: number
}

export default function Emoji({ emoji, size = 28 }: EmojiProps) {
  return (
    <span
      style={{ width: size, height: size, display: 'inline-block' }}
      dangerouslySetInnerHTML={{
        __html: twemoji.parse(emoji, { folder: 'svg', ext: '.svg' })
      }}
    />
  )
}
