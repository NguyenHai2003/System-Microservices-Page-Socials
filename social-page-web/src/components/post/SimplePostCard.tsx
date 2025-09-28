import { Lock } from 'lucide-react'
import { Post } from '~/types/post'
import formatTimeAgo from '~/utils/formatTime'

interface SimplePostCardProps {
  post: Post
}

const SimplePostCard: React.FC<SimplePostCardProps> = ({ post }) => {
  const isAnonymous = post.visibility === 'ANONYMOUS'
  const avatarContent = post.authorAvatarUrl ? (
    <img src={post.authorAvatarUrl} alt={post.authorName} className='w-full h-full object-cover rounded-full' />
  ) : (
    'U'
  )

  return (
    <div className='bg-white/95 rounded-2xl p-6 shadow-lg border border-pink-100 backdrop-blur-sm hover:shadow-xl transition-all duration-300'>
      {/* Header */}
      <div className='flex items-center gap-4 mb-4'>
        <div
          className={`w-12 h-12 ${
            isAnonymous
              ? 'bg-gradient-to-r from-purple-400 to-indigo-400'
              : 'bg-gradient-to-r from-pink-400 to-rose-400'
          } rounded-full flex items-center justify-center text-white font-bold overflow-hidden`}
        >
          {avatarContent}
        </div>
        <div>
          <h4 className='text-gray-900 font-semibold flex items-center gap-2'>
            {isAnonymous ? 'Người dùng ẩn danh' : post.authorName}
            {isAnonymous && <Lock size={14} className='text-purple-500' />}
          </h4>
          <p className='text-gray-500 text-sm'>{formatTimeAgo(post.createdAt)}</p>
        </div>
      </div>

      {/* Nội dung */}
      {post.title && <h3 className='text-lg font-semibold text-gray-800 mb-2'>{post.title}</h3>}
      <p className='text-gray-700 mb-4 leading-relaxed'>{post.content}</p>

      {/* Hashtags */}
      <div className='flex flex-wrap gap-2 mb-4'>
        {post.hashtags.map((tag) => (
          <span
            key={tag}
            className={`${
              isAnonymous ? 'text-purple-600 bg-purple-100' : 'text-pink-600 bg-pink-100'
            } px-3 py-1 rounded-full text-sm font-medium`}
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Ảnh */}
      {post.imageUrls?.length > 0 && (
        <div className='grid grid-cols-3 gap-2 mb-4 rounded-xl overflow-hidden'>
          {post.imageUrls.slice(0, 6).map((url, index) => (
            <div key={index} className='relative aspect-square overflow-hidden rounded-lg'>
              <img
                src={url}
                alt={`Ảnh ${index + 1}`}
                className='w-full h-full object-cover'
                onError={(e) => (e.currentTarget.src = 'https://placehold.co/100x100/E0E0E0/666666?text=Image')}
              />
              {index === 5 && post.imageUrls.length > 6 && (
                <div className='absolute inset-0 bg-black/60 flex items-center justify-center text-white text-lg font-semibold'>
                  +{post.imageUrls.length - 6}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Voice */}
      {post.voiceUrl && (
        <div className='mb-2'>
          <audio controls src={post.voiceUrl} className='w-full rounded-lg' />
          {post.voiceDuration && <p className='text-gray-500 text-sm mt-1'>Thời lượng: {post.voiceDuration} giây</p>}
        </div>
      )}
    </div>
  )
}

export default SimplePostCard
