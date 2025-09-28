import { useEffect, useState } from 'react'
import { apiGetPosts } from '~/api/apiPost'
import { getCommentsByPostIds } from '~/api/apiComment'
import { Post, SharedPost } from '~/types/post'
import { CommentResponse } from '~/types/comment'
import PhotosGrid from './PhotosGrid'
import { useAppSelector } from '~/hooks/redux'
import { Video } from 'lucide-react'
import PostCard from '~/components/post/PostCard'
import { ReactionType } from '~/types/reaction'
import { getSharedPosts } from '~/api/apiPostShare'
import PostShareCard from '~/components/post/PostShareCard'
import { getReactionsByPosts } from '~/api/apiReaction'
import { apiGetPostShareComments } from '~/api/apiCommentPostShare'
import { apiGetReactionsByShareId } from '~/api/apiReactionPostShare'
import AboutSection from './profileDetails/AboutSection'

interface ProfileContentProps {
  activeTab: string
}

interface ReactionSummary {
  counts: Record<string, number>
}

const ProfileContent: React.FC<ProfileContentProps> = ({ activeTab }) => {
  const [userPosts, setUserPosts] = useState<Post[]>([])
  const [likedPosts, setLikedPosts] = useState<number[]>([])
  const [likedPostShare, setLikedPostShare] = useState<number[]>([])
  const [postComments, setPostComments] = useState<Record<number, CommentResponse[]>>({})
  const [commentCounts, setCommentCounts] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const { userData, accessToken } = useAppSelector((state) => state.user)
  const [sharedPosts, setSharedPosts] = useState<SharedPost[]>([])
  const [reactionSummaries, setReactionSummaries] = useState<Record<number, ReactionSummary>>({})
  const [shareComments, setShareComments] = useState<Record<number, CommentResponse[]>>({})
  const [shareCommentCounts, setShareCommentCounts] = useState<Record<number, number>>({})
  const [shareReactionSummaries, setShareReactionSummaries] = useState<Record<number, ReactionSummary>>({})
  const [userReactions, setUserReactions] = useState<Record<number, ReactionType | null>>({})

  useEffect(() => {
    if (userData?.userId) {
      fetchUserPosts()
      fetchSharedPosts()
    }
  }, [userData?.userId])

  const handleLike = (id: number) => {
    setLikedPosts((prev) => (prev.includes(id) ? prev.filter((postId) => postId !== id) : [...prev, id]))
  }

  const handleLikePostShare = (id: number) => {
    setLikedPostShare((prev) => (prev.includes(id) ? prev.filter((shareId) => shareId !== id) : [...prev, id]))
  }

  const handleCommentAdded = (id: number, comment: CommentResponse) => {
    if (userPosts.some((post) => post.postId === id)) {
      setPostComments((prev) => ({
        ...prev,
        [id]: [comment, ...(prev[id] || [])]
      }))
      setCommentCounts((prev) => ({
        ...prev,
        [id]: (prev[id] || 0) + 1
      }))
    } else {
      setShareComments((prev) => ({
        ...prev,
        [id]: [comment, ...(prev[id] || [])]
      }))
      setShareCommentCounts((prev) => ({
        ...prev,
        [id]: (prev[id] || 0) + 1
      }))
    }
  }

  const handleCommentDeleted = (id: number, commentId: number) => {
    if (userPosts.some((post) => post.postId === id)) {
      setPostComments((prev) => ({
        ...prev,
        [id]: prev[id].filter((c) => c.commentId !== commentId)
      }))
      setCommentCounts((prev) => ({
        ...prev,
        [id]: (prev[id] || 0) - 1
      }))
    } else {
      setShareComments((prev) => ({
        ...prev,
        [id]: prev[id].filter((c) => c.commentId !== commentId)
      }))
      setShareCommentCounts((prev) => ({
        ...prev,
        [id]: (prev[id] || 0) - 1
      }))
    }
  }

  const fetchUserPosts = async () => {
    setLoading(true)
    setError(null)
    try {
      const fetchedPosts = await apiGetPosts(accessToken || '')
      setUserPosts(fetchedPosts)
      const postIds = fetchedPosts.map((p) => p.postId)
      const reactionsSummary = await getReactionsByPosts(postIds, accessToken || '')
      setReactionSummaries(reactionsSummary)
      const commentsMap = await getCommentsByPostIds(postIds, accessToken || '')
      setPostComments(commentsMap)
      const countsMap: Record<number, number> = {}
      for (const postId of Object.keys(commentsMap)) {
        countsMap[+postId] = commentsMap[+postId].length
      }
      setCommentCounts(countsMap)
    } catch (err) {
      console.error('Failed to fetch user posts:', err)
      setError('Không thể tải bài viết của bạn. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const fetchSharedPosts = async () => {
    try {
      const posts = await getSharedPosts(accessToken || '')
      setSharedPosts(posts)
      const shareIds = posts.map((p) => p.shareId)
      const commentsMap: Record<number, CommentResponse[]> = {}
      const reactionsMap: Record<number, ReactionSummary> = {}
      for (const shareId of shareIds) {
        const comments = await apiGetPostShareComments(shareId, accessToken || '')
        commentsMap[shareId] = comments
        const reactions = await apiGetReactionsByShareId(shareId, accessToken || '')
        reactionsMap[shareId] = { counts: reactions }
      }
      setShareComments(commentsMap)
      setShareCommentCounts(
        Object.keys(commentsMap).reduce(
          (acc, shareId) => {
            acc[+shareId] = commentsMap[+shareId].length
            return acc
          },
          {} as Record<number, number>
        )
      )
      setShareReactionSummaries(reactionsMap)
    } catch (err) {
      console.error('Lỗi khi lấy bài viết đã chia sẻ:', err)
    }
  }

  if (loading) {
    return (
      <div className='space-y-4'>
        {[1, 2, 3].map((i) => (
          <div key={i} className='bg-white rounded-xl shadow-sm p-6 animate-pulse flex flex-col space-y-4'>
            <div className='h-4 bg-gray-300 rounded w-1/3'></div>
            <div className='h-4 bg-gray-300 rounded w-full'></div>
            <div className='h-4 bg-gray-300 rounded w-5/6'></div>
            <div className='h-48 bg-gray-200 rounded'></div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return <div className='text-center text-red-500 p-4'>{error}</div>
  }

  return (
    <div className='space-y-4'>
      {activeTab === 'posts' && (
        <div className='space-y-4'>
          {userPosts.length > 0 ? (
            userPosts.map((post) => (
              <PostCard
                key={post.postId}
                post={post}
                liked={likedPosts.includes(post.postId)}
                reactionSummary={reactionSummaries[post.postId]?.counts || {}}
                comments={postComments[post.postId] || []}
                commentCount={commentCounts[post.postId] || 0}
                onLike={handleLike}
                onCommentAdded={(comment) => handleCommentAdded(post.postId, comment)}
                onCommentDeleted={(commentId) => handleCommentDeleted(post.postId, commentId)}
              />
            ))
          ) : (
            <div className='bg-white rounded-xl shadow-sm p-6 text-center text-gray-600'>
              Chưa có bài viết nào được đăng.
            </div>
          )}
        </div>
      )}
      {activeTab === 'shared' && (
        <div className='space-y-4'>
          {sharedPosts.length > 0 ? (
            sharedPosts.map((sharedPost) => (
              <PostShareCard
                key={sharedPost.shareId}
                postShare={sharedPost}
                sharedByName='Bạn'
                liked={likedPosts.includes(sharedPost.shareId)}
                userReactionType={userReactions[sharedPost.shareId] || null}
                comments={shareComments[sharedPost.shareId] || []}
                commentCount={shareCommentCounts[sharedPost.shareId] || 0}
                reactionSummary={shareReactionSummaries[sharedPost.shareId]?.counts || {}}
                onLike={handleLikePostShare}
                onCommentAdded={(comment) => handleCommentAdded(sharedPost.shareId, comment)}
                onCommentDeleted={(commentId) => handleCommentDeleted(sharedPost.shareId, commentId)}
              />
            ))
          ) : (
            <div className='bg-white rounded-xl shadow-sm p-6 text-center text-gray-600'>
              Chưa có bài viết nào được chia sẻ.
            </div>
          )}
        </div>
      )}
      {activeTab === 'about' && <AboutSection />}
      {activeTab === 'photos' && <PhotosGrid posts={userPosts} />}
      {activeTab === 'videos' && (
        <div className='bg-white rounded-xl shadow-sm p-6'>
          <h3 className='text-lg font-semibold text-gray-900 mb-4'>Video</h3>
          <div className='grid grid-cols-2 gap-4'>
            <div className='bg-gray-100 rounded-lg p-4 text-center'>
              <Video className='w-8 h-8 text-gray-400 mx-auto mb-2' />
              <p className='text-sm text-gray-600'>Video gameplay</p>
            </div>
            <div className='bg-gray-100 rounded-lg p-4 text-center'>
              <Video className='w-8 h-8 text-gray-400 mx-auto mb-2' />
              <p className='text-sm text-gray-600'>Video du lịch</p>
            </div>
          </div>
        </div>
      )}
      {activeTab === 'friends' && (
        <div className='bg-white rounded-xl shadow-sm p-6'>
          <h3 className='text-lg font-semibold text-gray-900 mb-4'>Bạn bè</h3>
          <div className='grid grid-cols-3 gap-4'>
            {[1, 2, 3, 4, 5, 6].map((friend) => (
              <div key={friend} className='text-center'>
                <img
                  src={`https://images.unsplash.com/photo-${1500000000000 + friend}?w=80&h=80&fit=crop&crop=face`}
                  alt='Friend'
                  className='w-16 h-16 rounded-full mx-auto mb-2 object-cover'
                  onError={(e) => (e.currentTarget.src = `https://placehold.co/80x80/E0E0E0/666666?text=F${friend}`)}
                />
                <p className='text-sm font-medium text-gray-900'>Bạn {friend}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ProfileContent
