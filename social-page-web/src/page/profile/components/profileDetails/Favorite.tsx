// components/ASbceinoottu.tsx
import { Gamepad2, Music } from 'lucide-react'
import React from 'react'

const FavoriteSection: React.FC = () => (
  <div className='bg-white rounded-xl shadow-sm p-6'>
    <div className='space-y-8'>
      <div>
        <h3 className='text-xl font-semibold text-gray-900 mb-4'>Giới thiệu</h3>
        <p className='text-gray-700 leading-relaxed'>
          Mình là một người yêu thích khám phá cuộc sống, đam mê game, âm nhạc và nhiếp ảnh. Thích chia sẻ những khoảnh
          khắc vui vẻ, trải nghiệm mới mẻ và kết nối với mọi người. Khi rảnh rỗi, mình thường chơi game, nghe nhạc, đi
          du lịch hoặc thưởng thức cà phê với bạn bè.
        </p>
      </div>

      <div>
        <h3 className='text-lg font-semibold text-gray-900 mb-4'>Sở thích</h3>
        <div className='flex flex-wrap gap-2'>
          {['Gaming', 'Âm nhạc', 'Nhiếp ảnh', 'Du lịch', 'Cà phê', 'Phim ảnh', 'Đọc sách', 'Thể thao'].map((hobby) => (
            <span key={hobby} className='px-4 py-2 bg-purple-100 text-purple-800 rounded-full text-sm font-medium'>
              {hobby}
            </span>
          ))}
        </div>
      </div>

      <div>
        <h3 className='text-lg font-semibold text-gray-900 mb-4'>Game yêu thích</h3>
        <div className='space-y-6'>
          <div className='flex space-x-4'>
            <div className='w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center'>
              <Gamepad2 className='w-6 h-6 text-purple-600' />
            </div>
            <div className='flex-1'>
              <h4 className='font-medium text-gray-900'>Mobile Legends</h4>
              <p className='text-sm text-gray-600'>Rank: Mythic • 2000+ trận thắng</p>
              <p className='text-sm text-gray-700 mt-1'>Main Marksman, thích chơi team và rank với bạn bè</p>
            </div>
          </div>
          <div className='flex space-x-4'>
            <div className='w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center'>
              <Gamepad2 className='w-6 h-6 text-blue-600' />
            </div>
            <div className='flex-1'>
              <h4 className='font-medium text-gray-900'>Liên Quân Mobile</h4>
              <p className='text-sm text-gray-600'>Rank: Master • 1500+ trận thắng</p>
              <p className='text-sm text-gray-700 mt-1'>Chơi đa vị trí, thích thử nghiệm tướng mới</p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className='text-lg font-semibold text-gray-900 mb-4'>Âm nhạc yêu thích</h3>
        <div className='space-y-4'>
          <div className='flex space-x-4'>
            <div className='w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center'>
              <Music className='w-6 h-6 text-pink-600' />
            </div>
            <div className='flex-1'>
              <h4 className='font-medium text-gray-900'>Nhạc Việt</h4>
              <p className='text-sm text-gray-700'>Sơn Tùng M-TP, Đức Phúc, Hoàng Thùy Linh</p>
            </div>
          </div>
          <div className='flex space-x-4'>
            <div className='w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center'>
              <Music className='w-6 h-6 text-green-600' />
            </div>
            <div className='flex-1'>
              <h4 className='font-medium text-gray-900'>K-Pop</h4>
              <p className='text-sm text-gray-700'>BTS, BLACKPINK, TWICE</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)

export default FavoriteSection
