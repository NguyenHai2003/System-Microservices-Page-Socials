import { TrendingUp } from 'lucide-react'

// Component trending stats
const TrendingStats = () => {
  const stats = [
    { label: 'Tổng lượt xem', value: '2.4M', change: '+12%', color: 'from-blue-500 to-purple-500' },
    { label: 'Hashtags mới', value: '156', change: '+8%', color: 'from-green-500 to-teal-500' },
    { label: 'Bài viết viral', value: '23', change: '+45%', color: 'from-orange-500 to-red-500' },
    { label: 'Tương tác', value: '890K', change: '+18%', color: 'from-pink-500 to-rose-500' }
  ]

  return (
    <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mb-6'>
      {stats.map((stat, index) => (
        <div key={index} className='bg-white rounded-2xl p-4 shadow-sm border border-pink-100'>
          <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
            <TrendingUp className='w-6 h-6 text-white' />
          </div>
          <h3 className='text-2xl font-bold text-gray-900 mb-1'>{stat.value}</h3>
          <p className='text-gray-600 text-sm mb-2'>{stat.label}</p>
          <span className='inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-lg'>
            <TrendingUp className='w-3 h-3' />
            {stat.change}
          </span>
        </div>
      ))}
    </div>
  )
}

export default TrendingStats
