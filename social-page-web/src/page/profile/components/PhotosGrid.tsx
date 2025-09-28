// components/PhotosGrid.tsx
import { Heart, MessageCircle } from 'lucide-react'
import React from 'react'
import { Post } from '~/types/post'

const PhotosGrid: React.FC<{ posts: Post[] }> = ({ posts }) => (
  <div className='bg-white rounded-xl shadow-sm p-6'>
    <div className='flex items-center justify-between mb-6'>
      <h3 className='text-lg font-semibold text-gray-900'>Ảnh</h3>
      <button className='text-blue-600 hover:text-blue-700 font-medium'>Xem tất cả ảnh</button>
    </div>
    <div className='grid grid-cols-3 gap-2'>
      {posts.map((post) => (
        <div key={post.postId} className='relative group cursor-pointer'>
          <img
            src={post.imageUrls[0]}
            alt='Photo'
            className='w-full h-32 object-cover rounded-lg group-hover:opacity-90 transition-opacity'
          />
          <div className='absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center'>
            <div className='text-white text-center'>
              <div className='flex items-center justify-center space-x-4'>
                <span className='flex items-center space-x-1'>
                  <Heart className='w-4 h-4' />
                  <span className='text-sm'>{post.reactionCount}</span>
                </span>
                <span className='flex items-center space-x-1'>
                  <MessageCircle className='w-4 h-4' />
                  <span className='text-sm'>{post.comments.length}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
)

export default PhotosGrid
