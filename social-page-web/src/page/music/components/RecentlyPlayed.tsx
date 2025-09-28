import React from 'react'
import { Music, Clock } from 'lucide-react'

interface Track {
  name: string
  artist: string
}

interface RecentlyPlayedProps {
  tracks: Track[]
  onTrackSelect: (track: Track) => void
}

const RecentlyPlayed: React.FC<RecentlyPlayedProps> = ({ tracks, onTrackSelect }) => {
  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-green-100'>
      <h2 className='text-xl font-bold text-gray-900 mb-4 flex items-center gap-2'>
        <Clock className='w-5 h-5 text-green-500' />
        Nghe gần đây
      </h2>
      <div className='grid grid-cols-2 gap-3'>
        {tracks.map((track, index) => (
          <div
            key={index}
            onClick={() => onTrackSelect(track)}
            className='flex items-center gap-3 p-3 hover:bg-green-50 rounded-xl transition-colors cursor-pointer'
          >
            <div className='w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center'>
              <Music className='w-5 h-5 text-white' />
            </div>
            <div className='flex-1 min-w-0'>
              <h3 className='font-medium text-gray-900 text-sm truncate'>{track.name}</h3>
              <p className='text-xs text-gray-600 truncate'>{track.artist}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RecentlyPlayed
