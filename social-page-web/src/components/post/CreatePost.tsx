import React, { useState, useEffect } from 'react'
import { Camera, Smile, Music } from 'lucide-react'
import { useAppSelector } from '~/hooks/redux'
import { searchHashtags } from '~/api/apiHashtag'
import { apiCreatePost } from '~/api/apiPost'
import { FaHashtag } from 'react-icons/fa6'
import { showToastError, showToastSuccess } from '~/utils/alerts'

interface CreatePostProps {
  isAnonymous?: boolean
}

const CreatePost: React.FC<CreatePostProps> = ({ isAnonymous = false }) => {
  const { userData, accessToken } = useAppSelector((state) => state.user)
  const [postTitle, setPostTitle] = useState('')
  const [postContent, setPostContent] = useState('')
  const [allHashtags, setAllHashtags] = useState<string[]>([])
  const [selectedHashtags, setSelectedHashtags] = useState<string[]>([])
  const [hashtagInput, setHashtagInput] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (hashtagInput.trim()) {
        searchHashtags(hashtagInput.trim(), accessToken || '')
          .then(setAllHashtags)
          .catch(() => setAllHashtags([]))
      } else {
        setAllHashtags([])
      }
    }, 300)

    return () => clearTimeout(delayDebounce)
  }, [hashtagInput, accessToken])

  const addHashtag = (tag: string) => {
    if (!selectedHashtags.includes(tag)) {
      setSelectedHashtags([...selectedHashtags, tag])
    }
    setHashtagInput('')
    setAllHashtags([])
  }

  const removeHashtag = (tag: string) => {
    setSelectedHashtags(selectedHashtags.filter((t) => t !== tag))
  }

  const handlePost = async () => {
    const newPost = {
      title: postTitle.trim(),
      content: postContent.trim(),
      hashtags: selectedHashtags,
      visibility: isAnonymous ? 'ANONYMOUS' : 'PUBLIC'
    }

    setLoading(true)
    try {
      const post = await apiCreatePost(newPost, accessToken || '')
      console.log('Post created:', post)
      setPostTitle('')
      setPostContent('')
      setSelectedHashtags([])
      showToastSuccess('Đăng bài thành công rồi ní ơi')
    } catch (err) {
      console.error(err)
      showToastError('Huhu có lỗi xảy ra khi đăng bài rồi')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='bg-white/95 rounded-2xl p-6 shadow-lg border border-pink-100 backdrop-blur-sm'>
      {/* Loading Overlay */}
      {loading && (
        <div className='fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50 flex-col'>
          <div className='loader' />
          <p className='text-pink-600 mt-4 font-medium'>Đang xử lý, chờ mình xí nhé...</p>
        </div>
      )}
      <div className='flex items-center gap-4 mb-4'>
        <div className='w-12 h-12 rounded-full overflow-hidden'>
          {userData?.avatarUrl ? (
            <img src={userData.avatarUrl} alt='avatar' className='w-full h-full object-cover' />
          ) : (
            <div
              className={`w-full h-full ${isAnonymous ? 'bg-gradient-to-r from-purple-400 to-indigo-400' : 'bg-gradient-to-r from-pink-400 to-rose-400'} flex items-center justify-center text-white font-bold text-lg`}
            >
              {isAnonymous ? '?' : '😁'}
            </div>
          )}
        </div>

        <div>
          <h3 className='text-gray-800 font-semibold text-lg'>
            {isAnonymous ? 'Tạo bài viết ẩn danh' : 'Tạo bài viết mới'}
          </h3>
          <p className='text-gray-500 text-sm'>
            {isAnonymous ? 'Chia sẻ ẩn danh một cách an toàn' : 'Chia sẻ những điều thú vị hôm nay'}
          </p>
        </div>
      </div>

      <input
        type='text'
        placeholder='Tiêu đề bài viết...'
        className={`w-full mb-4 p-3 rounded-xl border border-gray-200 focus:ring-2 ${
          isAnonymous ? 'focus:ring-purple-400' : 'focus:ring-pink-400'
        } outline-none transition-all duration-200`}
        value={postTitle}
        onChange={(e) => setPostTitle(e.target.value)}
        disabled={loading}
      />

      <textarea
        className={`w-full ${isAnonymous ? 'bg-purple-50/50 focus:ring-purple-400' : 'bg-pink-50/50 focus:ring-pink-400'} rounded-xl p-4 resize-none focus:ring-2 placeholder:text-gray-400 border-none outline-none transition-all duration-200`}
        rows={4}
        placeholder={isAnonymous ? 'Chia sẻ suy nghĩ của bạn một cách ẩn danh...' : 'Bạn đang nghĩ gì?'}
        value={postContent}
        onChange={(e) => setPostContent(e.target.value)}
        disabled={loading}
      />

      {/* Hashtag selector */}
      <div className='mt-4'>
        <div className='flex items-center gap-2 mb-3'>
          <FaHashtag size={18} />
          <input
            value={hashtagInput}
            onChange={(e) => setHashtagInput(e.target.value)}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ',') && hashtagInput.trim()) {
                e.preventDefault()
                addHashtag(hashtagInput.trim().replace(/^#/, ''))
              }
            }}
            placeholder='Thêm hashtag...'
            className='flex-1 border-b focus:outline-none bg-transparent placeholder:text-sm'
            disabled={loading}
          />
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div>
            <p className='text-sm font-semibold text-gray-600 mb-1'>Gợi ý hashtag</p>
            {allHashtags.length > 0 ? (
              <div className='flex flex-wrap gap-2'>
                {allHashtags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => addHashtag(tag)}
                    className='px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 transition text-sm'
                  >
                    {tag}
                  </button>
                ))}
              </div>
            ) : (
              <p className='text-xs text-gray-400 italic'>Không có gợi ý</p>
            )}
          </div>

          <div>
            <p className='text-sm font-semibold text-gray-600 mb-1'>Đã chọn</p>
            {selectedHashtags.length > 0 ? (
              <div className='flex flex-wrap gap-2'>
                {selectedHashtags.map((tag) => (
                  <span key={tag} className='flex items-center gap-1 px-2 py-1 bg-pink-100 rounded-full text-sm'>
                    {tag}
                    <button onClick={() => removeHashtag(tag)} className='text-gray-500 hover:text-red-400'>
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className='text-xs text-gray-400 italic'>Chưa chọn hashtag nào</p>
            )}
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className='flex justify-between items-center mt-6'>
        <div className='flex gap-4 text-gray-600'>
          <button
            className={`flex items-center gap-2 ${isAnonymous ? 'hover:text-purple-500' : 'hover:text-pink-500'} transition-colors duration-200`}
            disabled={loading}
          >
            <Camera size={18} /> Ảnh
          </button>
          <button
            className={`flex items-center gap-2 ${isAnonymous ? 'hover:text-purple-500' : 'hover:text-pink-500'} transition-colors duration-200`}
            disabled={loading}
          >
            <Smile size={18} /> Cảm xúc
          </button>
          <button
            className={`flex items-center gap-2 ${isAnonymous ? 'hover:text-purple-500' : 'hover:text-pink-500'} transition-colors duration-200`}
            disabled={loading}
          >
            <Music size={18} /> Âm nhạc
          </button>
        </div>
        <button
          disabled={!postContent.trim() || !postTitle.trim()}
          onClick={handlePost}
          className={`px-6 py-2 ${
            isAnonymous
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700'
              : 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700'
          } text-white rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isAnonymous ? 'Đăng ẩn danh' : 'Đăng bài'}
        </button>
      </div>
    </div>
  )
}

export default CreatePost
