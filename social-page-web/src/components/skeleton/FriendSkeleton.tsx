export default function FriendSkeleton() {
  return (
    <div className='animate-pulse space-y-6'>
      {/* Skeleton cho gợi ý kết bạn */}
      <div className='h-40 bg-gray-200 rounded-xl'></div>

      {/* Grid 2 cột */}
      <div className='grid md:grid-cols-2 gap-6'>
        {/* Skeleton cho lời mời kết bạn */}
        <div className='space-y-4'>
          {[...Array(3)].map((_, i) => (
            <div key={i} className='h-24 bg-gray-200 rounded-xl'></div>
          ))}
        </div>

        {/* Skeleton cho danh sách bạn bè */}
        <div className='space-y-4'>
          {[...Array(3)].map((_, i) => (
            <div key={i} className='h-24 bg-gray-200 rounded-xl'></div>
          ))}
        </div>
      </div>
    </div>
  )
}
