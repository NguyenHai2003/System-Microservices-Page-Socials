import { Flame } from 'lucide-react'

// Component header trending
const BookmarkHeader = () => {
  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-pink-100 mb-6'>
      <div className='flex items-center gap-4'>
        <div className='w-16 h-16 bg-gradient-to-r from-pink-500 to-pink-700 rounded-2xl flex items-center justify-center shadow-lg'>
          <Flame className='w-8 h-8 text-white' />
        </div>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 mb-1'>Bài viết đã lưu</h1>
          <p className='text-gray-600'>
            Xem lại và quản lý các bài viết bạn đã lưu. Tất cả nội dung yêu thích được tổ chức tại đây
          </p>
        </div>
      </div>
    </div>
  )
}

export default BookmarkHeader
