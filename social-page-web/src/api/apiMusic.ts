import { spotify } from '~/utils/spotify'
import { http } from '~/utils/http'

export const getToken = async (accessToken: string, userId: string) => {
  const res = await http.get(`/music/token?userId=${encodeURIComponent(userId)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  })
  return res.data
}

export const getUserPlaylists = async (accessToken: string, limit = 10, offset = 0) => {
  const res = await spotify.get(`/me/playlists`, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    },
    params: {
      limit,
      offset
    }
  })

  return res.data
}

export const getPlaylistTracks = async (playlistId: string, accessToken: string) => {
  const res = await spotify.get(`/playlists/${playlistId}/tracks`, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  })

  return res.data
}

export const playTrack = async (deviceId: string, accessToken: string, uris: string[]) => {
  const res = await spotify.put(
    `/me/player/play?device_id=${deviceId}`,
    { uris },
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  )

  return res.data
}

export const pauseTrack = async (deviceId: string, accessToken: string) => {
  const res = await spotify.put(
    `/me/player/pause?device_id=${deviceId}`,
    {},
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  )

  return res.data
}

export const skipToNext = async (deviceId: string, accessToken: string) => {
  const res = await spotify.post(
    `/me/player/next?device_id=${deviceId}`,
    {},
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  )

  return res.data
}

export const skipToPrevious = async (deviceId: string, accessToken: string) => {
  const res = await spotify.post(
    `/me/player/previous?device_id=${deviceId}`,
    {},
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  )

  return res.data
}
