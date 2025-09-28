import React from 'react'

const popularPosts = [
  'Làm sao để tăng tương tác trên mạng xã hội?',
  'Top 5 ứng dụng GenZ yêu thích năm 2025',
  'Mạng xã hội và sức khỏe tinh thần',
  'Tips chụp ảnh selfie đẹp hơn',
  'Sự bùng nổ của AI trong sáng tạo nội dung'
]

const PopularPosts: React.FC = () => (
  <div className='bg-white/90 rounded-2xl p-6 shadow-md border border-pink-100 mt-8'>
    <h3 className='text-lg font-semibold text-gray-800 mb-4'>🔥 Bài viết phổ biến</h3>
    <ul className='space-y-3 list-disc list-inside text-pink-600'>
      {popularPosts.map((title, idx) => (
        <li key={idx} className='hover:underline cursor-pointer'>
          {title}
        </li>
      ))}
    </ul>
  </div>
)

export default PopularPosts
