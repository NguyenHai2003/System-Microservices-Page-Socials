import { Flame } from 'lucide-react'

// Component header trending
const TrendingHeader = () => {
  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-pink-100 mb-6'>
      <div className='flex items-center gap-4'>
        <div className='w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-lg'>
          <Flame className='w-8 h-8 text-white' />
        </div>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 mb-1'>Trending</h1>
          <p className='text-gray-600'>Khám phá những gì đang hot nhất hiện tại</p>
        </div>
      </div>
    </div>
  )
}

export default TrendingHeader
