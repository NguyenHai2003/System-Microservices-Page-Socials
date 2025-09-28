import { Track } from '~/types/track'

interface TrackListProps {
  tracks: Track[]
  onTrackSelect: (track: Track) => void
  title?: string
}

const TrackList: React.FC<TrackListProps> = ({ tracks, onTrackSelect, title }) => {
  return (
    <div className='mt-6 bg-white rounded-2xl p-6 shadow-sm border border-green-100'>
      {title && <h2 className='text-xl font-bold text-gray-900 mb-4'>{title}</h2>}
      <ul className='space-y-4 overflow-y-auto max-h-[480px] pr-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100'>
        {tracks.map((track) => (
          <li
            key={track.id}
            className='flex items-center gap-4 cursor-pointer hover:bg-green-50 p-2 rounded-xl'
            onClick={() => onTrackSelect(track)}
          >
            <img
              src={track.image || '/default-track.jpg'}
              alt={track.name}
              className='w-12 h-12 rounded-lg object-cover bg-gray-100'
            />
            <div className='flex-1'>
              <p className='font-medium text-gray-900'>{track.name}</p>
              <p className='text-sm text-gray-600'>
                {track.artist} • {track.album}
              </p>
            </div>
            <p className='text-sm text-gray-500'>{track.duration}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TrackList
