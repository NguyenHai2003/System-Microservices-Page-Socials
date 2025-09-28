// import { useState } from 'react'
// import { Flame } from 'lucide-react'
// import { Post } from '~/types/post'
// import PostCard from '~/components/post/PostCard'

// const TrendingPosts = () => {
//   const [likedPosts, setLikedPosts] = useState<number[]>([])

//   const handleLike = (id: number) => {
//     setLikedPosts((prev) => (prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]))
//   }

//   const posts: Post[] = [
//     {
//       postId: 1,
//       userId: 'tech_insider',
//       authorName: 'Tech Insider',
//       authorAvatarUrl: 'https://i.pravatar.cc/150?img=1',
//       title: undefined,
//       content:
//         'AI mới nhất của Google có thể tạo ra video từ text chỉ trong vài giây! Công nghệ đang phát triển với tốc độ kinh khủng 🚀',
//       voiceUrl: undefined,
//       voiceDuration: undefined,
//       imageUrls: [],
//       hashtags: ['#AI2024', '#TechTrends', '#Google'],
//       visibility: 'PUBLIC',
//       reactionCount: 2847,
//       comments: [],
//       typeId: undefined,
//       createdAt: Date.now() - 2 * 60 * 60 * 1000,
//       updatedAt: Date.now() - 2 * 60 * 60 * 1000
//     },
//     {
//       postId: 2,
//       userId: 'foodie_vn',
//       authorName: 'Foodie Vietnam',
//       authorAvatarUrl: 'https://i.pravatar.cc/150?img=2',
//       title: undefined,
//       content:
//         'Món bánh mì Việt Nam được CNN bình chọn là một trong 10 món ăn đường phố ngon nhất thế giới! Tự hào quá 🇻🇳',
//       voiceUrl: undefined,
//       voiceDuration: undefined,
//       imageUrls: [],
//       hashtags: ['#Vietnam', '#Food', '#BanhMi'],
//       visibility: 'PUBLIC',
//       reactionCount: 1923,
//       comments: [],
//       typeId: undefined,
//       createdAt: Date.now() - 4 * 60 * 60 * 1000,
//       updatedAt: Date.now() - 4 * 60 * 60 * 1000
//     },
//     {
//       postId: 3,
//       userId: 'music_lover',
//       authorName: 'Music Lover',
//       authorAvatarUrl: 'https://i.pravatar.cc/150?img=3',
//       title: undefined,
//       content: 'Concert của BLACKPINK tại Việt Nam thật sự là amazing! Khán giả Việt Nam quá tuyệt vời ❤️',
//       voiceUrl: undefined,
//       voiceDuration: undefined,
//       imageUrls: [],
//       hashtags: ['#BLACKPINK', '#Music', '#Vietnam'],
//       visibility: 'PUBLIC',
//       reactionCount: 3456,
//       comments: [],
//       typeId: undefined,
//       createdAt: Date.now() - 6 * 60 * 60 * 1000,
//       updatedAt: Date.now() - 6 * 60 * 60 * 1000
//     },
//     {
//       postId: 4,
//       userId: 'travel_guide',
//       authorName: 'Travel Guide',
//       authorAvatarUrl: 'https://i.pravatar.cc/150?img=4',
//       title: undefined,
//       content: 'Phú Quốc vừa được Forbes bình chọn là điểm đến du lịch hấp dẫn nhất Đông Nam Á! 🏝️',
//       voiceUrl: undefined,
//       voiceDuration: undefined,
//       imageUrls: [],
//       hashtags: ['#Travel', '#PhuQuoc', '#Vietnam'],
//       visibility: 'PUBLIC',
//       reactionCount: 1567,
//       comments: [],
//       typeId: undefined,
//       createdAt: Date.now() - 8 * 60 * 60 * 1000,
//       updatedAt: Date.now() - 8 * 60 * 60 * 1000
//     }
//   ]

//   return (
//     <div className='bg-white rounded-2xl p-6 shadow-sm border border-pink-100'>
//       <h2 className='text-xl font-bold text-gray-900 mb-4 flex items-center gap-2'>
//         <Flame className='w-5 h-5 text-orange-500' />
//         Bài viết hot
//       </h2>
//       <div className='space-y-6'>
//         {posts.map((post) => (
//           <PostCard key={post.postId} post={post} liked={likedPosts.includes(post.postId)} onLike={handleLike} />
//         ))}
//       </div>
//     </div>
//   )
// }

// export default TrendingPosts
