import { useState, useEffect } from 'react'
import type { Post } from '~/types/post'
import type { CommentResponse } from '~/types/comment'
import type { ReactionType } from '~/types/reaction'
import TabButton from './components/TabButton'
import { EyeOff, Globe } from 'lucide-react'
import CreatePost from '~/components/post/CreatePost'
import EmptyState from './components/EmptyState'
import PostHeader from './components/PostHeader'
import PostCard from '~/components/post/PostCard'
import { getNewsfeed } from '~/api/apiPost'
import { getCommentsByPostIds } from '~/api/apiComment'
import { useAppSelector } from '~/hooks/redux'
import SkeletonPostCard from '~/components/skeleton/SkeletonPostCard'
import { getReactionsByPosts } from '~/api/apiReaction'

type ReactionSummary = {
  counts: Record<string, number>
  users?: { fullName: string; reactionType: ReactionType }[]
}

const PostPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'public' | 'anonymous'>('public')
  const [posts, setPosts] = useState<Post[]>([])
  const [likedPosts, setLikedPosts] = useState<number[]>([])
  const [userReactions, setUserReactions] = useState<Record<number, ReactionType | null>>({})
  const [reactionSummaries, setReactionSummaries] = useState<Record<number, ReactionSummary>>({})
  const [postComments, setPostComments] = useState<Record<number, CommentResponse[]>>({})
  const [commentCounts, setCommentCounts] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { accessToken, userData } = useAppSelector((state) => state.user)

  useEffect(() => {
    const fetchNewsfeed = async () => {
      setLoading(true)
      setError(null)
      try {
        const fetchedPosts = await getNewsfeed(accessToken || '')
        setPosts(fetchedPosts)
        const postIds = [...new Set(fetchedPosts.map((p) => p.postId))]
        const reactionsSummary = await getReactionsByPosts(postIds, accessToken || '')
        setReactionSummaries(reactionsSummary as Record<number, ReactionSummary>)
        setUserReactions(() => {
          const map: Record<number, ReactionType | null> = {}
          for (const postId of postIds) {
            const summary = reactionsSummary[postId]
            if (summary?.users) {
              const userReacted = summary.users.find((r) => r.fullName === userData?.fullName)
              map[postId] = userReacted ? userReacted.reactionType : null
            } else {
              map[postId] = null
            }
          }
          return map
        })
        const commentsMap = await getCommentsByPostIds(postIds, accessToken || '')
        setPostComments(commentsMap)
        const countsMap: Record<number, number> = {}
        for (const postId of Object.keys(commentsMap)) {
          countsMap[+postId] = commentsMap[+postId].length
        }
        setCommentCounts(countsMap)
      } catch (err) {
        console.error(err)
        setError('Không thể tải bảng tin.')
      } finally {
        setLoading(false)
      }
    }
    fetchNewsfeed()
  }, [accessToken, userData])

  const handleCommentAdded = (postId: number, comment: CommentResponse) => {
    setPostComments((prev) => ({
      ...prev,
      [postId]: [comment, ...(prev[postId] || [])]
    }))
    setCommentCounts((prev) => ({
      ...prev,
      [postId]: (prev[postId] || 0) + 1
    }))
  }

  const handleCommentDeleted = (postId: number, commentId: number) => {
    setPostComments((prev) => ({
      ...prev,
      [postId]: prev[postId].filter((c) => c.commentId !== commentId)
    }))
    setCommentCounts((prev) => ({
      ...prev,
      [postId]: (prev[postId] || 0) - 1
    }))
  }

  const handleLike = (postId: number) => {
    setLikedPosts((prev) => (prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]))
  }

  const filteredPosts = posts.filter((post) =>
    activeTab === 'public' ? !post.visibility || post.visibility === 'PUBLIC' : post.visibility === 'ANONYMOUS'
  )

  const publicPostCount = posts.filter((p) => !p.visibility || p.visibility === 'PUBLIC').length
  const anonymousPostCount = posts.filter((p) => p.visibility === 'ANONYMOUS').length

  return (
    <div className='min-h-screen bg-gradient-to-br from-white via-blue-50 to-blue-50'>
      <PostHeader />
      <div className='flex justify-center gap-4 mb-8 p-2 bg-white/50 rounded-2xl backdrop-blur-sm'>
        <TabButton
          active={activeTab === 'public'}
          onClick={() => setActiveTab('public')}
          icon={<Globe size={20} />}
          label='Công khai'
          count={publicPostCount}
        />
        <TabButton
          active={activeTab === 'anonymous'}
          onClick={() => setActiveTab('anonymous')}
          icon={<EyeOff size={20} />}
          label='Ẩn danh'
          count={anonymousPostCount}
        />
      </div>
      <div className='mb-8'>
        <CreatePost isAnonymous={activeTab === 'anonymous'} />
      </div>
      <div className='h-1 w-full bg-pink-500 rounded-full mb-8' />
      {loading ? (
        <div className='space-y-6'>
          {Array.from({ length: 3 }).map((_, idx) => (
            <SkeletonPostCard key={idx} />
          ))}
        </div>
      ) : error ? (
        <p className='text-center text-red-500'>{error}</p>
      ) : filteredPosts.length === 0 ? (
        <EmptyState isAnonymous={activeTab === 'anonymous'} />
      ) : (
        <div className='space-y-6'>
          {filteredPosts.map((post) => (
            <PostCard
              key={post.postId}
              post={post}
              liked={likedPosts.includes(post.postId)}
              reactionSummary={reactionSummaries[post.postId]?.counts || {}}
              userReaction={userReactions[post.postId] || undefined}
              comments={postComments[post.postId] || []}
              commentCount={commentCounts[post.postId] || 0}
              onLike={handleLike}
              onCommentAdded={(comment) => handleCommentAdded(post.postId, comment)}
              onCommentDeleted={(commentId) => handleCommentDeleted(post.postId, commentId)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default PostPage
