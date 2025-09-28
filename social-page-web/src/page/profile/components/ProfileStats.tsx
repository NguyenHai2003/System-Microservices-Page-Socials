// components/ProfileStats.tsx
import React from 'react'

const ProfileStats: React.FC = () => (
  <div className='flex items-center justify-around py-4 border-t border-gray-200'>
    <div className='text-center'>
      <div className='text-2xl font-semibold text-gray-900'>89</div>
      <div className='text-xs text-gray-500 mt-0.5'>Bài viết</div>
    </div>
    <div className='text-center'>
      <div className='text-2xl font-semibold text-gray-900'>8.2K</div>
      <div className='text-xs text-gray-500 mt-0.5'>Người theo dõi</div>
    </div>
    <div className='text-center'>
      <div className='text-2xl font-semibold text-gray-900'>1.2K</div>
      <div className='text-xs text-gray-500 mt-0.5'>Đang theo dõi</div>
    </div>
  </div>
)

export default ProfileStats
