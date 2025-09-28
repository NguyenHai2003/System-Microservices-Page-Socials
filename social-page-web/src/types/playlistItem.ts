interface SpotifyPlaylistItem {
  id: string
  name: string
  images: { url: string }[]
  owner: {
    id: string
    display_name: string
  }
  tracks: {
    total: number
    href: string
  }
}

export type { SpotifyPlaylistItem }

interface SpotifyPlaylistTrackItem {
  added_at: string
  is_local: boolean
  track: {
    id: string
    name: string
    duration_ms: number
    uri: string
    album: {
      name: string
      images: { url: string }[]
    }
    artists: {
      name: string
    }[]
  }
}
export type { SpotifyPlaylistTrackItem }
