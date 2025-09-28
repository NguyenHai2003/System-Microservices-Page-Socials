import React, { useState } from 'react'
import { X, Lock } from 'lucide-react'
import { Post } from '~/types/post'
import { sharePost } from '~/api/apiPostShare'
import formatTimeAgo from '~/utils/formatTime'
import { showAlertError, showAlertSuccess } from '~/utils/alerts'

interface SharePostModalProps {
  post: Post
  token?: string
  onClose: () => void
  onShared?: () => void
}

const SharePostModal: React.FC<SharePostModalProps> = ({ post, token, onClose, onShared }) => {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  const isAnonymous = post.visibility === 'ANONYMOUS'

  const avatarContent = post.authorAvatarUrl ? (
    <img src={post.authorAvatarUrl} alt={post.authorName} className='w-full h-full object-cover rounded-full' />
  ) : (
    'U'
  )

  const handleShare = async () => {
    try {
      setLoading(true)
      await sharePost(post.postId, { content }, token)
      setLoading(false)
      showAlertSuccess('Chia sẻ thành công rồi nà 😲')
      if (onShared) onShared()
      onClose()
    } catch (error) {
      console.error(error)
      showAlertError('Ồ không...Lỗi khi chia sẻ rồi 😲')
      setLoading(false)
    }
  }

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50'>
      <div className='bg-white rounded-xl shadow-lg w-full max-w-lg p-6 relative'>
        {/* Nút đóng */}
        <button className='absolute top-3 right-3 text-gray-500 hover:text-gray-700' onClick={onClose}>
          <X size={20} />
        </button>

        {/* Tiêu đề */}
        <h2 className='text-lg font-semibold mb-4'>Chia sẻ bài viết</h2>

        {/* Bài viết gốc */}
        <div className='bg-gray-50 border rounded-lg p-4 mb-4'>
          {/* Header tác giả */}
          <div className='flex items-center gap-3 mb-3'>
            <div
              className={`w-10 h-10 ${isAnonymous ? 'bg-gradient-to-r from-purple-400 to-indigo-400' : 'bg-gradient-to-r from-pink-400 to-rose-400'} rounded-full flex items-center justify-center text-white font-bold overflow-hidden`}
            >
              {avatarContent}
            </div>
            <div>
              <p className='font-semibold text-gray-800 flex items-center gap-1'>
                {isAnonymous ? 'Người dùng ẩn danh' : post.authorName}
                {isAnonymous && <Lock size={14} className='text-purple-500' />}
              </p>
              <span className='text-sm text-gray-500'>{formatTimeAgo(post.createdAt)}</span>
            </div>
          </div>

          {/* Tiêu đề & nội dung */}
          <p className='font-medium'>{post.title || 'Bài viết không có tiêu đề'}</p>
          {post.content && <p className='text-gray-600 text-sm mt-1 line-clamp-3'>{post.content}</p>}

          {/* Ảnh bài viết */}
          {post.imageUrls && post.imageUrls.length > 0 && (
            <img
              src={post.imageUrls[0]}
              alt='Ảnh bài viết'
              className='mt-2 rounded-lg w-full h-40 object-cover'
              onError={(e) => (e.currentTarget.src = `https://placehold.co/200x150/E0E0E0/666666?text=Image`)}
            />
          )}
        </div>

        {/* Ô nhập nội dung chia sẻ */}
        <textarea
          className='w-full border rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-pink-400'
          rows={4}
          placeholder='Viết gì đó về bài viết này...'
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        {/* Nút chia sẻ */}
        <button
          onClick={handleShare}
          disabled={loading}
          className='bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg w-full font-medium disabled:opacity-50'
        >
          {loading ? 'Đang chia sẻ...' : 'Chia sẻ'}
        </button>
      </div>
    </div>
  )
}

export default SharePostModal
