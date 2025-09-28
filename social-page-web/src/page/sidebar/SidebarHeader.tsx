import React from 'react'
import { Search, Heart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppSelector } from '~/hooks/redux'

interface SidebarHeaderProps {
  searchQuery: string
  setSearchQuery: (query: string) => void
}

const SidebarHeader: React.FC<SidebarHeaderProps> = ({ searchQuery, setSearchQuery }) => {
  const { userData } = useAppSelector((state) => state.user)
  const navigate = useNavigate()

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      handleSearch()
    }
  }

  return (
    <div className='p-6 border-pink-100'>
      <div className='flex items-center space-x-3 mb-6'>
        <div className='w-12 h-12 bg-gradient-to-r from-pink-400 to-rose-500 rounded-full flex items-center justify-center shadow-lg'>
          <Heart className='text-white animate-pulse' size={24} />
        </div>
        <div className='transition-all duration-500'>
          <h1 className='text-2xl font-bold bg-gradient-to-r from-pink-500 to-rose-600 bg-clip-text text-transparent'>
            LoLSocial
          </h1>
          <div className='flex items-center gap-2'>
            <span className='w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-md' />
            <p className='text-sm font-semibold text-gray-800'>
              <span className='text-gray-500 font-bold'>{userData?.fullName}</span>
            </p>
          </div>
        </div>
      </div>
      <div className='relative'>
        <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400' size={20} />
        <input
          type='text'
          placeholder='Tìm kiếm...'
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          className='w-full bg-white border-2 border-pink-200 rounded-xl pl-12 pr-10 py-3 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent transition-all text-gray-700 font-medium shadow-sm hover:border-pink-300'
        />
        <button
          onClick={handleSearch}
          className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-pink-500 transition-colors'
        >
          <Search size={20} />
        </button>
      </div>
    </div>
  )
}

export default SidebarHeader
