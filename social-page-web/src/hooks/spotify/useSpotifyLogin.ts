import { jwtDecode } from 'jwt-decode'
import { useState } from 'react'
import { http } from '~/utils/http'

export const useSpotifyLogin = () => {
  const [loading, setLoading] = useState(false)

  const loginWithSpotify = async (token: string) => {
    try {
      if (!token || token.split('.').length !== 3) {
        throw new Error('Token không hợp lệ hoặc bị thiếu')
      }
      setLoading(true)

      const { sub: userId } = jwtDecode<{ sub: string }>(token)
      //   const decoded = jwtDecode<{ sub: string }>(token)
      //   const userId = decoded.sub

      const response = await http.post(`/music/login?userId=${encodeURIComponent(userId)}`, null, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const loginUrl = response.data.result
      window.location.href = loginUrl
    } catch (error) {
      console.error('Spotify login error:', error)
      alert('Lỗi khi kết nối Spotify. Thử lại sau.')
    } finally {
      setLoading(false)
    }
  }

  return { loginWithSpotify, loading }
}
