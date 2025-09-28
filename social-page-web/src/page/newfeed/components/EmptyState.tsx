import { EyeOff, Users } from 'lucide-react'

// EmptyState Component
interface EmptyStateProps {
  isAnonymous: boolean
}

const EmptyState: React.FC<EmptyStateProps> = ({ isAnonymous }) => (
  <div className='bg-white/95 rounded-2xl p-8 shadow-lg border border-pink-100 backdrop-blur-sm text-center'>
    <div
      className={`w-16 h-16 ${isAnonymous ? 'bg-gradient-to-r from-purple-400 to-indigo-400' : 'bg-gradient-to-r from-pink-400 to-rose-400'} rounded-full flex items-center justify-center text-white text-2xl mx-auto mb-4`}
    >
      {isAnonymous ? <EyeOff size={24} /> : <Users size={24} />}
    </div>
    <h3 className='text-gray-900 font-semibold mb-2'>
      {isAnonymous ? 'Chưa có bài viết ẩn danh' : 'Chưa có bài viết công khai'}
    </h3>
    <p className='text-gray-600 text-sm'>
      {isAnonymous ? 'Hãy tạo bài viết ẩn danh đầu tiên của bạn!' : 'Hãy tạo bài viết công khai đầu tiên của bạn!'}
    </p>
  </div>
)

export default EmptyState
