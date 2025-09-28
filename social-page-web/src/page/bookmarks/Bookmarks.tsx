import React, { useState } from 'react'
import { Post } from '~/types/post'
import BookmarkHeader from './components/BookmarkHeader'
import PostCard from '~/components/post/PostCard'

const Bookmarks: React.FC = () => {
  // Sample bookmarked posts data
  const [bookmarkedPosts] = useState<Post[]>([
    {
      postId: 1,
      userId: 'user_1',
      authorName: 'Nguyen Van A',
      authorAvatarUrl: 'https://picsum.photos/50/50?random=1',
      title: undefined,
      content: 'Hôm nay là một ngày tuyệt vời để học React và Tailwind CSS! 🎉',
      voiceUrl: undefined,
      voiceDuration: undefined,
      imageUrls: ['https://picsum.photos/300/300?random=1'],
      hashtags: ['#React', '#TailwindCSS', '#WebDev'],
      visibility: 'PUBLIC', // hoặc 'PRIVATE' tùy bạn định nghĩa PostVisibility
      reactionCount: 15,
      comments: [],
      typeId: undefined,
      createdAt: new Date('2025-07-08T10:30:00').getTime(),
      updatedAt: new Date('2025-07-08T10:30:00').getTime()
    },
    {
      postId: 2,
      userId: 'user_anon',
      authorName: 'Anonymous',
      authorAvatarUrl: undefined,
      title: undefined,
      content: 'Chia sẻ kinh nghiệm thiết kế UI/UX đẹp mắt với màu trắng hồng.',
      voiceUrl: undefined,
      voiceDuration: undefined,
      imageUrls: [
        'https://picsum.photos/300/300?random=2',
        'https://picsum.photos/300/300?random=3',
        'https://picsum.photos/300/300?random=4'
      ],
      hashtags: ['#UIUX', '#Design', '#Frontend'],
      visibility: 'PUBLIC',
      reactionCount: 22,
      comments: [],
      typeId: undefined,
      createdAt: new Date('2025-07-07T14:20:00').getTime(),
      updatedAt: new Date('2025-07-07T14:20:00').getTime()
    },
    {
      postId: 3,
      userId: 'user_2',
      authorName: 'Tran Thi B',
      authorAvatarUrl: 'https://picsum.photos/50/50?random=2',
      title: undefined,
      content: 'TypeScript đang thay đổi cách tôi viết code. Thật tuyệt vời! 🚀',
      voiceUrl: undefined,
      voiceDuration: undefined,
      imageUrls: [],
      hashtags: ['#TypeScript', '#Programming', '#Code'],
      visibility: 'PUBLIC',
      reactionCount: 30,
      comments: [],
      typeId: undefined,
      createdAt: new Date('2025-07-06T09:15:00').getTime(),
      updatedAt: new Date('2025-07-06T09:15:00').getTime()
    }
  ])

  // State for tracking liked posts
  const [likedPosts, setLikedPosts] = useState<number[]>([])

  // Handle like/unlike
  const handleLike = (postId: number) => {
    setLikedPosts((prev) => (prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]))
  }

  return (
    <div className='min-h-screen bg-gradient-to-b from-pink-50 to-white py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-7xl mx-auto'>
        {/* Header */}
        <BookmarkHeader />

        {/* Posts Grid */}
        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {bookmarkedPosts.map((post) => (
            <PostCard key={post.postId} post={post} liked={likedPosts.includes(post.postId)} onLike={handleLike} />
          ))}
        </div>

        {/* Empty State */}
        {bookmarkedPosts.length === 0 && (
          <div className='text-center py-12'>
            <div className='text-5xl mb-4'>📭</div>
            <h3 className='text-xl font-semibold text-gray-900 mb-2'>Chưa có bài viết nào được lưu</h3>
            <p className='text-gray-600'>Hãy bắt đầu lưu các bài viết yêu thích của bạn để xem lại sau!</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Bookmarks
