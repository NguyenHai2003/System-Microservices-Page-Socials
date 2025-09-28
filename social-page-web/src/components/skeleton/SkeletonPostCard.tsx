// Tạo component SkeletonPostCard.tsx
const SkeletonPostCard = () => {
  return (
    <div className='bg-white rounded-xl p-4 shadow-sm animate-pulse'>
      {/* Avatar + tên */}
      <div className='flex items-center gap-3 mb-4'>
        <div className='w-10 h-10 rounded-full bg-gray-300' />
        <div className='flex-1'>
          <div className='h-3 w-32 bg-gray-300 rounded' />
          <div className='h-2 w-20 bg-gray-200 rounded mt-2' />
        </div>
      </div>
      {/* Nội dung */}
      <div className='h-3 bg-gray-300 rounded mb-2' />
      <div className='h-3 bg-gray-300 rounded mb-2' />
      <div className='h-3 bg-gray-300 rounded w-1/2 mb-4' />
      {/* Ảnh */}
      <div className='w-full h-48 bg-gray-300 rounded-lg' />
    </div>
  )
}

export default SkeletonPostCard
