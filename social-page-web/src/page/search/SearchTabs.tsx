import React from 'react'
import { FileText, User as UserIcon } from 'lucide-react'
import { SearchType } from '~/types/search'

interface SearchTabsProps {
  activeTab: SearchType
  setActiveTab: (type: SearchType) => void
}

const SearchTabs: React.FC<SearchTabsProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className='flex border-b border-pink-200 mb-6'>
      {Object.values(SearchType).map((type) => (
        <button
          key={type}
          onClick={() => setActiveTab(type)}
          className={`px-4 py-2 font-medium text-sm transition-colors
            ${activeTab === type ? 'border-b-2 border-pink-500 text-pink-600' : 'text-gray-500 hover:text-pink-500'}
          `}
        >
          {type === SearchType.ALL && <span>Tất cả</span>}
          {type === SearchType.POST && (
            <span className='flex items-center gap-1'>
              <FileText size={16} /> Bài viết
            </span>
          )}
          {type === SearchType.USER && (
            <span className='flex items-center gap-1'>
              <UserIcon size={16} /> Người dùng
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

export default SearchTabs
