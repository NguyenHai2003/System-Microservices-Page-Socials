import { Bell, UserPlus, AlertTriangle } from 'lucide-react'

interface NotificationFiltersProps {
  activeFilter: string
  onFilterChange: (filterId: string) => void
}

const NotificationFilters = ({ activeFilter, onFilterChange }: NotificationFiltersProps) => {
  const filters = [
    { id: 'all', label: 'Tất cả', icon: Bell },
    { id: 'interactions', label: 'Tương tác', icon: AlertTriangle },
    { id: 'friends', label: 'Bạn bè', icon: UserPlus },
    { id: 'system', label: 'Hệ thống', icon: AlertTriangle }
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
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeFilter === filter.id
                  ? 'bg-pink-500 text-white shadow-md'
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

export default NotificationFilters
