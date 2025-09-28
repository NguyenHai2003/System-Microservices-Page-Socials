import React from 'react'
import { Music, Settings, Link } from 'lucide-react'
import { useSpotifyLogin } from '~/hooks/spotify/useSpotifyLogin'

interface MusicHeaderProps {
  isConnected: boolean
  jwtToken: string
}

const MusicHeader: React.FC<MusicHeaderProps> = ({ isConnected, jwtToken }) => {
  const { loginWithSpotify, loading } = useSpotifyLogin()

  return (
    <div className='bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-6 shadow-lg text-white mb-6'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-4'>
          <div className='w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm'>
            <Music className='w-8 h-8' />
          </div>
          <div>
            <h1 className='text-3xl font-bold mb-1'>Spotify Music</h1>
            <p className='text-green-100'>{isConnected ? 'Đã kết nối với Spotify' : 'Kết nối để nghe nhạc'}</p>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          {!isConnected && (
            <button
              onClick={() => jwtToken && loginWithSpotify(jwtToken)}
              disabled={loading || !jwtToken}
              className='bg-white text-green-600 px-6 py-3 rounded-xl font-semibold hover:bg-green-50 transition-colors flex items-center gap-2'
            >
              <Link className='w-5 h-5' />
              {loading ? 'Đang kết nối...' : 'Kết nối Spotify'}
            </button>
          )}
          <button className='bg-white/20 hover:bg-white/30 text-white p-3 rounded-xl transition-colors'>
            <Settings className='w-5 h-5' />
          </button>
        </div>
      </div>
    </div>
  )
}

export default MusicHeader
