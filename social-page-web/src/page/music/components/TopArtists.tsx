import React from 'react'
import { TrendingUp } from 'lucide-react'

const TopArtists: React.FC = () => {
  const artists = [
    { name: 'Sơn Tùng M-TP', plays: '2.4M', avatar: 'bg-gradient-to-r from-red-500 to-pink-500' },
    { name: 'Hòa Minzy', plays: '1.8M', avatar: 'bg-gradient-to-r from-purple-500 to-indigo-500' },
    { name: 'Đen Vâu', plays: '1.5M', avatar: 'bg-gradient-to-r from-gray-600 to-gray-800' },
    { name: 'Min', plays: '1.2M', avatar: 'bg-gradient-to-r from-pink-500 to-rose-500' }
  ]

  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-green-100'>
      <h2 className='text-xl font-bold text-gray-900 mb-4 flex items-center gap-2'>
        <TrendingUp className='w-5 h-5 text-green-500' />
        Top nghệ sĩ
      </h2>
      <div className='space-y-3'>
        {artists.map((artist, index) => (
          <div
            key={index}
            className='flex items-center gap-3 p-3 hover:bg-green-50 rounded-xl transition-colors cursor-pointer'
          >
            <div className={`w-12 h-12 ${artist.avatar} rounded-full`}></div>
            <div className='flex-1'>
              <h3 className='font-medium text-gray-900'>{artist.name}</h3>
              <p className='text-sm text-gray-600'>{artist.plays} lượt phát</p>
            </div>
            <button className='bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors'>
              Theo dõi
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TopArtists
