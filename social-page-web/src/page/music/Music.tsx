import React, { useEffect, useState } from 'react'
import MusicHeader from './components/MusicHeader'
import MusicPlayer from './components/MusicPlayer'
import Playlist from './components/Playlist'
//import RecentlyPlayed from './components/RecentlyPlayed'
import TopArtists from './components/TopArtists'
import { Music2, ArrowLeft } from 'lucide-react'
import { useLocation, Link } from 'react-router-dom'
import { getUserPlaylists, getPlaylistTracks, playTrack, getToken } from '~/api/apiMusic'
import { SpotifyPlaylistItem, SpotifyPlaylistTrackItem } from '~/types/playlistItem'
import { Track } from '~/types/track'
import TrackList from './components/TrackList'

const Music: React.FC = () => {
  const [jwtToken, setJwtToken] = useState('')
  const [spotifyToken, setSpotifyToken] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [playlistItems, setPlaylistItems] = useState<SpotifyPlaylistItem[]>([])
  const [selectedPlaylistTracks, setSelectedPlaylistTracks] = useState<Track[]>([])
  const [selectedPlaylist, setSelectedPlaylist] = useState<SpotifyPlaylistItem | null>(null)
  const [player, setPlayer] = useState<Spotify.Player | null>(null) // Thêm state cho Spotify Player
  const [deviceId, setDeviceId] = useState<string | null>(null)
  const [isPlayerReady, setIsPlayerReady] = useState(false)
  const [currentIndex, setCurrentIndex] = useState<number>(-1)

  const location = useLocation()
  //const recentTracks: Track[] = []

  useEffect(() => {
    if (!spotifyToken) return

    window.onSpotifyWebPlaybackSDKReady = () => {
      const player = new window.Spotify.Player({
        name: 'React Spotify Player',
        getOAuthToken: (cb) => {
          cb(spotifyToken)
        },
        volume: 0.5
      })
      player.addListener('ready', ({ device_id }) => {
        console.log('Spotify Player đã sẵn sàng với Device ID:', device_id)
        setDeviceId(device_id)
        setIsPlayerReady(true)
      })

      player.addListener('not_ready', ({ device_id }) => {
        console.log('Device ID không còn sẵn sàng:', device_id)
        setDeviceId(null)
        setIsPlayerReady(false)
      })

      player.addListener('player_state_changed', (state) => {
        if (!state) return
        setIsPlaying(!state.paused)
        if (state.track_window.current_track) {
          const track = state.track_window.current_track
          setCurrentTrack({
            id: track.id!,
            name: track.name,
            artist: track.artists.map((a) => a.name).join(', '),
            album: track.album.name,
            duration: millisToMinutesAndSeconds(track.duration_ms),
            image: track.album.images?.[0]?.url || '',
            uri: track.uri
          })
        }
      })

      player.connect()
      setPlayer(player)

      return () => {
        player.disconnect()
      }
    }

    const script = document.createElement('script')
    script.src = 'https://sdk.scdn.co/spotify-player.js'
    script.async = true
    document.body.appendChild(script)

    return () => {
      if (player) {
        player.disconnect()
        setPlayer(null)
      }
      document.body.removeChild(script)
      delete window.onSpotifyWebPlaybackSDKReady
    }
  }, [spotifyToken])

  const handlePlayPause = () => {
    if (player) {
      player.togglePlay()
    }
  }

  const handleTrackSelect = async (track: Track) => {
    if (!player || !deviceId || !isPlayerReady) {
      console.error('Player hoặc Device ID chưa sẵn sàng')
      return
    }

    const index = selectedPlaylistTracks.findIndex((t) => t.id === track.id)
    setCurrentIndex(index)
    setCurrentTrack(track)
    setIsPlaying(true)

    try {
      await playTrack(deviceId, spotifyToken, [track.uri])
      console.log('Đang phát bài hát:', track.name)
    } catch (err) {
      console.error('Lỗi khi phát bài hát:', err)
    }
  }

  const handleChangeTrack = (newIndex: number) => {
    if (newIndex < 0 || newIndex >= selectedPlaylistTracks.length) return
    const track = selectedPlaylistTracks[newIndex]
    setCurrentIndex(newIndex)
    handleTrackSelect(track)
  }

  const handleDisconnect = () => {
    localStorage.removeItem('spotifyAccessToken')
    setSpotifyToken('')
    setIsConnected(false)
    setPlaylistItems([])
    setCurrentTrack(null)
    if (player) {
      player.disconnect()
      setPlayer(null)
    }
  }

  const handlePlaylistSelect = async (playlist: SpotifyPlaylistItem) => {
    try {
      const res = await getPlaylistTracks(playlist.id, spotifyToken)
      if (!res.items || !Array.isArray(res.items)) throw new Error('Dữ liệu track không hợp lệ')

      const tracks: Track[] = res.items.map((item: SpotifyPlaylistTrackItem) => {
        const track = item.track
        return {
          id: track.id,
          name: track.name,
          artist: track.artists.map((a) => a.name).join(', '),
          album: track.album.name,
          duration: millisToMinutesAndSeconds(track.duration_ms),
          image: track.album.images?.[0]?.url || '',
          uri: track.uri
        }
      })

      setSelectedPlaylistTracks(tracks)
      setSelectedPlaylist(playlist)
    } catch (err) {
      console.error('Lỗi khi lấy bài hát của playlist:', err)
    }
  }

  const millisToMinutesAndSeconds = (ms: number): number => {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    return minutes * 60 + seconds
  }

  useEffect(() => {
    if (currentTrack) {
      localStorage.setItem('currentTrack', JSON.stringify(currentTrack))
      localStorage.setItem('currentIndex', currentIndex.toString())
      localStorage.setItem('isPlaying', isPlaying ? 'true' : 'false')
      localStorage.setItem('playlistTracks', JSON.stringify(selectedPlaylistTracks))
    }
  }, [currentTrack, currentIndex, isPlaying, selectedPlaylistTracks])

  useEffect(() => {
    const savedTrack = localStorage.getItem('currentTrack')
    const savedIndex = localStorage.getItem('currentIndex')
    const savedIsPlaying = localStorage.getItem('isPlaying')
    const savedPlaylistTracks = localStorage.getItem('playlistTracks')

    if (savedTrack && savedPlaylistTracks) {
      setCurrentTrack(JSON.parse(savedTrack))
      setCurrentIndex(parseInt(savedIndex || '0', 10))
      setIsPlaying(savedIsPlaying === 'true')
      setSelectedPlaylistTracks(JSON.parse(savedPlaylistTracks))
    }
  }, [])

  useEffect(() => {
    if (!spotifyToken) return

    getUserPlaylists(spotifyToken, 10, 0)
      .then((res) => {
        if (!res || !res.items || !Array.isArray(res.items)) {
          throw new Error('Dữ liệu playlist không hợp lệ')
        }
        setPlaylistItems(res.items)
      })
      .catch((err) => console.error('Lỗi lấy playlist từ Spotify:', err))
  }, [spotifyToken])

  useEffect(() => {
    const fetchSpotifyToken = async () => {
      const params = new URLSearchParams(location.search)
      const isSuccess = params.get('status') === 'success'
      const userId = params.get('user')
      const token = localStorage.getItem('accessToken')

      if (token) {
        setJwtToken(token)
      } else {
        console.warn('JWT token không tìm thấy trong localStorage')
      }

      const savedSpotifyToken = localStorage.getItem('spotifyAccessToken')
      if (savedSpotifyToken) {
        setSpotifyToken(savedSpotifyToken)
        setIsConnected(true)
      }

      // Nếu đã có spotifyToken hoặc chưa thành công hoặc thiếu userId thì không fetch
      if (spotifyToken || !isSuccess || !userId) return

      try {
        const data = await getToken(token!, userId) // token! vì đã kiểm tra ở trên
        const spotifyAccessToken = data.accessToken
        if (!spotifyAccessToken) throw new Error('No token received')
        setSpotifyToken(spotifyAccessToken)
        setIsConnected(true)
        localStorage.setItem('spotifyAccessToken', spotifyAccessToken)
      } catch (err) {
        console.error('Lỗi lấy token hoặc playlist:', err)
      }
    }

    fetchSpotifyToken()
  }, [location.search, spotifyToken])

  return (
    <div className='min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4'>
      <div className='max-w-6xl mx-auto'>
        <MusicHeader isConnected={isConnected} jwtToken={jwtToken} />

        {isConnected ? (
          <>
            <div className='flex justify-end mb-4'>
              <button
                onClick={() => {
                  handleDisconnect()
                }}
                className='text-sm bg-red-100 hover:bg-red-200 text-red-700 font-medium px-4 py-2 rounded-xl transition-colors'
              >
                Ngắt kết nối Spotify
              </button>
            </div>
            {currentTrack && (
              <div className='sticky top-0 z-50 bg-white shadow-lg border-b border-gray-200 mb-6'>
                <MusicPlayer
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  onPlayPause={handlePlayPause}
                  player={player}
                  playlist={selectedPlaylistTracks}
                  currentIndex={currentIndex}
                  onChangeTrack={handleChangeTrack}
                />
              </div>
            )}
            <div className='grid lg:grid-cols-3 gap-6'>
              <div className='lg:col-span-2'>
                {selectedPlaylist ? (
                  <>
                    <div className='flex items-center justify-between mb-4'>
                      <h2 className='text-xl font-bold text-gray-900'>{selectedPlaylist.name}</h2>
                      <button
                        onClick={() => {
                          setSelectedPlaylist(null)
                          setSelectedPlaylistTracks([])
                        }}
                        className='flex items-center gap-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-4 py-2 rounded-xl transition-colors'
                      >
                        <ArrowLeft className='w-4 h-4' />
                        Quay lại
                      </button>
                    </div>
                    <TrackList
                      tracks={selectedPlaylistTracks}
                      onTrackSelect={handleTrackSelect}
                      title='Bài hát trong playlist'
                    />
                  </>
                ) : (
                  <Playlist title='Playlist từ Spotify' playlists={playlistItems} onSelect={handlePlaylistSelect} />
                )}
              </div>
              <div className='space-y-6'>
                {/* <RecentlyPlayed tracks={recentTracks} onTrackSelect={handleTrackSelect} /> */}
                <TopArtists />
              </div>
            </div>
          </>
        ) : (
          <div className='bg-white rounded-2xl p-12 text-center shadow-sm border border-green-100'>
            <div className='w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6'>
              <Music2 className='w-12 h-12 text-gray-400' />
            </div>
            <h3 className='text-2xl font-bold text-gray-900 mb-4'>Kết nối với Spotify</h3>
            <p className='text-gray-600 mb-6 max-w-md mx-auto'>
              Kết nối tài khoản Spotify của bạn để nghe nhạc, tạo playlist và chia sẻ với bạn bè
            </p>
            <Link
              to='/connect'
              className='bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-xl font-semibold transition-colors flex items-center gap-2 mx-auto'
            >
              Kết nối ngay
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default Music
