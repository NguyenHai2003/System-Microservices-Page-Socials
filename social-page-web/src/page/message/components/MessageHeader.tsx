import { Flame, Plus, Settings } from 'lucide-react'

const MessageHeader = () => {
  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-pink-100 mb-6'>
      <div className='flex items-center gap-4 justify-between'>
        <div className='flex items-center gap-4'>
          <div className='w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg'>
            <Flame className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 mb-1'>Tin nhắn</h1>
            <p className='text-gray-600'>Thõa sức trò chuyện với bạn bè của bạn</p>
          </div>
        </div>
        <div className='flex gap-2'>
          <button className='p-2 text-gray-500 hover:text-pink-500 hover:bg-pink-50 rounded-full transition-colors'>
            <Settings size={20} />
          </button>
          <button className='p-2 text-gray-500 hover:text-pink-500 hover:bg-pink-50 rounded-full transition-colors'>
            <Plus size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default MessageHeader
