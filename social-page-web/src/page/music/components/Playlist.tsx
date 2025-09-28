import React from 'react'
import { Play } from 'lucide-react'
import { SpotifyPlaylistItem } from '~/types/playlistItem'

interface PlaylistProps {
  title: string
  playlists: SpotifyPlaylistItem[]
  onSelect: (playlist: SpotifyPlaylistItem) => void
}

const Playlist: React.FC<PlaylistProps> = ({ title, playlists, onSelect }) => {
  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-green-100'>
      <h2 className='text-xl font-bold text-gray-900 mb-4'>{title}</h2>
      <div className='space-y-3'>
        {playlists.map((playlist) => (
          <div
            key={playlist.id}
            onClick={() => onSelect(playlist)}
            className='flex items-center gap-4 p-3 hover:bg-green-50 rounded-xl transition-colors cursor-pointer'
          >
            <img
              src={playlist.images?.[0]?.url || '/default-playlist.jpg'}
              alt={playlist.name}
              className='w-12 h-12 rounded-lg object-cover bg-gray-100'
            />
            <div className='flex-1'>
              <h3 className='font-medium text-gray-900'>{playlist.name}</h3>
              <p className='text-sm text-gray-600'>Tạo bởi {playlist.owner.display_name}</p>
            </div>
            <div className='text-right'>
              <p className='text-sm text-gray-500'>{playlist.tracks.total} bài</p>
              <div className='flex items-center gap-1 mt-1'>
                <Play className='w-3 h-3 text-gray-400' />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Playlist
