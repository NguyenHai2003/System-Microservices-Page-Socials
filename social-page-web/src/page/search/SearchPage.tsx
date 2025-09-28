import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import UserCard from './UserCard'
import { SearchResult, SearchType } from '~/types/search'
import { apiSearch } from '~/api/apiSearch'
import SearchTabs from './SearchTabs'
import { useAppSelector } from '~/hooks/redux'
import PostCard from '~/components/post/PostCard'

const SearchPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('query') || ''
  const [activeTab, setActiveTab] = useState<SearchType>(SearchType.ALL)
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null)
  const { accessToken } = useAppSelector((state) => state.user)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchResults = async () => {
      if (!query) return
      setIsLoading(true)
      try {
        const data = await apiSearch(query, activeTab, 10, 0, accessToken || '')
        setSearchResults(data)
        console.log(data)
        setError(null)
      } catch (err) {
        setError('Không thể tải kết quả tìm kiếm')
      } finally {
        setIsLoading(false)
      }
    }
    fetchResults()
  }, [query, activeTab, accessToken])

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className='flex justify-center items-center h-64'>
          <Loader2 className='w-8 h-8 text-pink-500 animate-spin' />
        </div>
      )
    }

    if (error) {
      return <div className='text-red-500 text-center'>{error}</div>
    }

    if (!searchResults || searchResults.totalCount === 0) {
      return <div className='text-gray-500 text-center'>Không tìm thấy kết quả</div>
    }

    if (activeTab === SearchType.ALL) {
      return (
        <div className='space-y-8'>
          {searchResults.users.length > 0 && (
            <div>
              <h2 className='text-xl font-semibold text-pink-600 mb-4 border-b border-pink-200 pb-2'>Người dùng</h2>
              <div className='space-y-4'>
                {searchResults.users.map((user) => (
                  <UserCard key={user.userId} user={user} />
                ))}
              </div>
            </div>
          )}
          {searchResults.posts.length > 0 && (
            <div>
              <h2 className='text-xl font-semibold text-pink-600 mb-4 border-b border-pink-200 pb-2'>Bài viết</h2>
              <div className='space-y-4'>
                {searchResults.posts.map((post) => (
                  <PostCard
                    key={post.postId}
                    post={{
                      postId: Number(post.postId),
                      authorName: post.authorName || 'Ẩn danh',
                      authorAvatarUrl: post.authorAvatarUrl,
                      title: post.title,
                      content: post.content,
                      hashtags: post.hashtags,
                      imageUrls: post.imageUrls || [],
                      voiceUrl: post.voiceUrl,
                      voiceDuration: post.voiceDuration,
                      visibility: post.visibility,
                      createdAt: post.createdAt
                    }}
                    liked={false} // Giả sử chưa like, cần API để xác định trạng thái
                    reactionSummary={{ LIKE: post.reactionCount }} // API chỉ cung cấp tổng reactionCount
                    comments={post.comments || []}
                    commentCount={post.comments?.length || 0}
                    onCommentAdded={(comment) => {
                      // Cập nhật local state nếu cần
                    }}
                    onLike={(id) => {
                      // Xử lý like post
                    }}
                    onCommentDeleted={(commentId) => {
                      // Xử lý xóa comment
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )
    }

    if (activeTab === SearchType.USER) {
      return (
        <div className='space-y-4'>
          {searchResults.users.map((user) => (
            <UserCard key={user.userId} user={user} />
          ))}
        </div>
      )
    }

    if (activeTab === SearchType.POST) {
      return (
        <div className='space-y-4'>
          {searchResults.posts.map((post) => (
            <PostCard
              key={post.postId}
              post={{
                postId: Number(post.postId),
                authorName: post.authorName || 'Ẩn danh',
                authorAvatarUrl: post.authorAvatarUrl,
                title: post.title,
                content: post.content,
                hashtags: post.hashtags,
                imageUrls: post.imageUrls || [],
                voiceUrl: post.voiceUrl,
                voiceDuration: post.voiceDuration,
                visibility: post.visibility,
                createdAt: post.createdAt
              }}
              liked={false}
              reactionSummary={{ LIKE: post.reactionCount }}
              comments={post.comments || []}
              commentCount={post.comments?.length || 0}
              onCommentAdded={(comment) => {
                // Xử lý thêm comment
              }}
              onLike={(id) => {
                // Xử lý like post
              }}
              onCommentDeleted={(commentId) => {
                // Xử lý xóa comment
              }}
            />
          ))}
        </div>
      )
    }
  }

  return (
    <div className='min-h-screen bg-white/95 p-8'>
      <div className='max-w-7xl mx-auto'>
        <h1 className='text-2xl font-bold text-gray-800 mb-6'>Kết quả tìm kiếm cho "{query}"</h1>
        <SearchTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default SearchPage
