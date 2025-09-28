import React, { useEffect, useState } from 'react'
import { Heart, MessageCircle, Share2, Bell, UserPlus, Flame, Users, Circle } from 'lucide-react'
import CreatePost from '~/components/post/CreatePost'
import HomeHeader from './components/HomeHeader'
import { useAppDispatch, useAppSelector } from '~/hooks/redux'
import { useNavigate } from 'react-router-dom'
import { apiVerifyToken } from '~/api/apiAuth'
import { userActions } from '~/store/slices/user'

// Giả lập dữ liệu
const posts = [
  {
    id: 1,
    author: 'Nguyễn Văn A',
    content:
      'Hôm nay trời đẹp quá! Cảm giác thật tuyệt vời khi được tận hưởng ánh nắng mặt trời và không khí trong lành.',
    hashtags: ['#sunny', '#happy', '#mood'],
    time: '2 giờ trước',
    likes: 24,
    comments: 8
  },
  {
    id: 2,
    author: 'Trần Thị B',
    content: 'Mạng xã hội đang thay đổi cuộc sống ra sao? Liệu chúng ta có đang kết nối nhiều hơn hay xa cách hơn?',
    hashtags: ['#tech', '#life', '#digital'],
    time: '4 giờ trước',
    likes: 18,
    comments: 12
  },
  {
    id: 3,
    author: 'Lê Minh C',
    content: 'Vừa hoàn thành dự án mới! Cảm ơn team đã hỗ trợ tận tình. Thành công luôn đến từ sự đoàn kết.',
    hashtags: ['#teamwork', '#success', '#grateful'],
    time: '6 giờ trước',
    likes: 45,
    comments: 15
  }
]

const suggestedFriends = [
  { name: 'Minh Tú', mutual: 5 },
  { name: 'Bảo Long', mutual: 3 },
  { name: 'Thanh Hà', mutual: 8 }
]

// Thêm dữ liệu bạn bè đang hoạt động
const activeFriends = [
  { name: 'Trần Quốc Dũng', status: 'Đang trực tuyến' },
  { name: 'Phạm Thị Minh', status: 'Đang trực tuyến' },
  {
    name: 'Lê Văn Hoàng',
    status: 'Hoạt động 15 phút trước'
  },
  {
    name: 'Nguyễn Thị Mai',
    status: 'Hoạt động 30 phút trước'
  },
  {
    name: 'Vũ Đức Anh',
    status: 'Hoạt động 1 giờ trước'
  }
]

const Home: React.FC = () => {
  const [postContent, setPostContent] = useState('')
  const [likedPosts, setLikedPosts] = useState<number[]>([])
  const { userData, accessToken, isLoggedIn } = useAppSelector((state) => state.user)
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  console.log('Thông tin user: ', userData)

  useEffect(() => {
    const verifyToken = async () => {
      try {
        const res = await apiVerifyToken(accessToken || '')
        if (res.code !== 200 || !res.result) {
          dispatch(userActions.logout())
          navigate('/login')
        }
      } catch (err) {
        console.error('Token verification failed:', err)
        dispatch(userActions.logout())
        navigate('/login')
      }
    }

    if (isLoggedIn && accessToken) {
      verifyToken()
    } else {
      navigate('/login')
    }
  }, [isLoggedIn, accessToken, navigate])

  const handleLike = (postId: number) => {
    setLikedPosts((prev) => (prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]))
  }

  function handlePost(): void {
    if (!postContent.trim()) return
    // Normally, you would call an API to create a post here.
    // For now, just clear the input.
    setPostContent('')
    // Optionally, you could update the posts array if it was in state.
    // Example: setPosts([{...}, ...posts])
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-white via-blue-50 to-blue-50'>
      <HomeHeader />
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 max-w-7xl mx-auto'>
        {/* Feed chính */}
        <div className='lg:col-span-7 space-y-6'>
          {/* Tạo bài viết */}
          <CreatePost isAnonymous={false} />

          {/* Danh sách bài viết */}
          {posts.map((post) => (
            <div
              key={post.id}
              className='bg-white/95 rounded-2xl p-6 shadow-lg border border-pink-100 backdrop-blur-sm hover:shadow-xl transition-all duration-300'
            >
              <div className='flex items-center gap-4 mb-4'>
                <div className='w-12 h-12 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full flex items-center justify-center text-white font-bold shadow-lg'>
                  {post.author.charAt(0)}
                </div>
                <div>
                  <h4 className='text-gray-900 font-semibold text-lg'>{post.author}</h4>
                  <p className='text-gray-500 text-sm'>{post.time}</p>
                </div>
              </div>

              <p className='text-gray-700 text-base leading-relaxed mb-4'>{post.content}</p>

              <div className='flex flex-wrap gap-2 mb-4'>
                {post.hashtags.map((tag) => (
                  <button
                    key={tag}
                    className='px-3 py-1 bg-gradient-to-r from-pink-100 to-rose-100 text-pink-600 rounded-full text-sm hover:from-pink-200 hover:to-rose-200 transition-all duration-200 hover:scale-105 border border-pink-200'
                    onClick={() => console.log('Navigate to trending:', tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className='flex items-center justify-between pt-4 border-t border-pink-100'>
                <div className='flex items-center gap-6'>
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                      likedPosts.includes(post.id)
                        ? 'text-pink-600 bg-pink-50 hover:bg-pink-100'
                        : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'
                    }`}
                  >
                    <Heart size={18} fill={likedPosts.includes(post.id) ? 'currentColor' : 'none'} strokeWidth={1.5} />
                    <span className='text-sm font-medium'>{post.likes + (likedPosts.includes(post.id) ? 1 : 0)}</span>
                  </button>

                  <button className='flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:text-pink-600 hover:bg-pink-50 transition-all duration-200'>
                    <MessageCircle size={18} />
                    <span className='text-sm font-medium'>{post.comments}</span>
                  </button>

                  <button className='flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:text-pink-600 hover:bg-pink-50 transition-all duration-200'>
                    <Share2 size={18} />
                    <span className='text-sm font-medium'>Chia sẻ</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Cột bên phải */}
        <div className='hidden lg:block lg:col-span-5 space-y-6'>
          {/* Bạn bè đang hoạt động */}
          <div className='bg-white/95 rounded-2xl p-6 shadow-lg border border-pink-100 backdrop-blur-sm'>
            <div className='flex items-center gap-3 mb-4'>
              <Users className='w-6 h-6 text-pink-500' />
              <h3 className='text-gray-800 font-semibold text-lg'>Bạn bè đang hoạt động</h3>
            </div>
            <ul className='space-y-4'>
              {activeFriends.map((friend, index) => (
                <li key={index} className='flex items-center gap-3 p-2 hover:bg-pink-50 rounded-lg transition-colors'>
                  <div className='relative'>
                    <div className='w-10 h-10 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg'>
                      {friend.name.charAt(0)}
                    </div>
                    {friend.status === 'Đang trực tuyến' && (
                      <Circle
                        className='absolute -bottom-1 -right-1 w-3 h-3 text-green-500 fill-green-500'
                        strokeWidth={2}
                      />
                    )}
                  </div>
                  <div className='flex-1'>
                    <p className='text-gray-800 font-medium'>{friend.name}</p>
                  </div>
                  <div className='text-right'>
                    <p
                      className={`text-xs ${friend.status === 'Đang trực tuyến' ? 'text-green-500' : 'text-gray-500'}`}
                    >
                      {friend.status}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Thông báo */}
          <div className='bg-white/95 rounded-2xl p-6 shadow-lg border border-pink-100 backdrop-blur-sm'>
            <div className='flex items-center gap-3 mb-4'>
              <Bell className='w-6 h-6 text-pink-500' />
              <h3 className='text-gray-800 font-semibold text-lg'>Thông báo mới</h3>
            </div>
            <ul className='space-y-3'>
              <li className='flex items-start gap-3 p-3 rounded-xl hover:bg-pink-50 transition-colors cursor-pointer'>
                <MessageCircle className='w-5 h-5 text-gray-600' />
                <div>
                  <p className='text-gray-700 text-sm'>Bình luận mới trên bài viết của bạn</p>
                  <p className='text-gray-500 text-xs mt-1'>5 phút trước</p>
                </div>
              </li>
              <li className='flex items-start gap-3 p-3 rounded-xl hover:bg-pink-50 transition-colors cursor-pointer'>
                <UserPlus className='w-5 h-5 text-gray-600' />
                <div>
                  <p className='text-gray-700 text-sm'>Lê Thảo đã gửi lời mời kết bạn</p>
                  <p className='text-gray-500 text-xs mt-1'>1 giờ trước</p>
                </div>
              </li>
              <li className='flex items-start gap-3 p-3 rounded-xl hover:bg-pink-50 transition-colors cursor-pointer'>
                <Flame className='w-5 h-5 text-gray-600' />
                <div>
                  <p className='text-gray-700 text-sm'>Sự kiện Livestream tối nay lúc 20h</p>
                  <p className='text-gray-500 text-xs mt-1'>2 giờ trước</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Gợi ý bạn bè */}
          <div className='bg-white/95 rounded-2xl p-6 shadow-lg border border-pink-100 backdrop-blur-sm'>
            <div className='flex items-center gap-3 mb-4'>
              <Users className='w-6 h-6 text-pink-500' />
              <h3 className='text-gray-800 font-semibold text-lg'>Bạn có thể biết</h3>
            </div>
            <ul className='space-y-4'>
              {suggestedFriends.map((friend, i) => (
                <li
                  key={i}
                  className='flex items-center justify-between p-3 rounded-xl hover:bg-pink-50 transition-colors'
                >
                  <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full flex items-center justify-center text-white font-bold shadow-lg'>
                      {friend.name.charAt(0)}
                    </div>
                    <div>
                      <p className='text-gray-800 font-medium'>{friend.name}</p>
                      <p className='text-gray-500 text-xs'>{friend.mutual} bạn chung</p>
                    </div>
                  </div>
                  <button className='px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-500 text-white rounded-lg text-sm hover:from-blue-600 hover:to-blue-600 transform hover:scale-105 transition-all duration-200 shadow-md'>
                    Kết bạn
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Hashtag trending */}
          <div className='bg-white/95 rounded-2xl p-6 shadow-lg border border-pink-100 backdrop-blur-sm'>
            <div className='flex items-center gap-3 mb-4'>
              <Flame className='w-6 h-6 text-pink-500' />
              <h3 className='text-gray-800 font-semibold text-lg'>Thịnh hành</h3>
            </div>
            <div className='flex flex-wrap gap-3'>
              {['#SocialVibe', '#TechTrends', '#Vietnam', '#GenZ', '#Lifestyle', '#Innovation'].map((tag) => (
                <button
                  key={tag}
                  className='px-4 py-2 bg-gradient-to-r from-pink-100 to-rose-100 text-pink-600 rounded-full text-sm hover:from-pink-200 hover:to-rose-200 transform hover:scale-105 transition-all duration-200 hover:shadow-md border border-pink-200'
                  onClick={() => console.log('Navigate to trending:', tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
