import { Hash, MessageCircle, TrendingUp } from 'lucide-react'

type TrendingFiltersProps = {
  activeFilter: string
  onFilterChange: (filter: string) => void
}
// Component filter tabs
const TrendingFilters = ({ activeFilter, onFilterChange }: TrendingFiltersProps) => {
  const filters = [
    { id: 'all', label: 'Tất cả', icon: TrendingUp },
    { id: 'hashtags', label: 'Hashtags', icon: Hash },
    { id: 'posts', label: 'Bài viết', icon: MessageCircle }
  ]

  return (
    <div className='bg-white rounded-2xl p-4 shadow-sm border border-pink-100 mb-6'>
      <div className='flex gap-2 overflow-x-auto pb-2'>
        {filters.map((filter) => {
          const Icon = filter.icon
          return (
            <button
              key={filter.id}
              onClick={() => onFilterChange(filter.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                activeFilter === filter.id
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              <Icon className='w-4 h-4' />
              {filter.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default TrendingFilters
