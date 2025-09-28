import React from 'react'
import { User, Image, Video, Users2, Info } from 'lucide-react'

const tabData = [
  { key: 'posts', label: 'Bài viết', icon: <User size={16} />, count: 89 },
  { key: 'shared', label: 'Bài viết chia sẻ', icon: <User size={16} />, count: 12 },
  { key: 'about', label: 'Giới thiệu', icon: <Info size={16} />, count: null },
  { key: 'photos', label: 'Ảnh', icon: <Image size={16} />, count: 156 },
  { key: 'videos', label: 'Video', icon: <Video size={16} />, count: 23 },
  { key: 'friends', label: 'Bạn bè', icon: <Users2 size={16} />, count: 8200 }
]

const ProfileTabs: React.FC<{ activeTab: string; setActiveTab: (tab: string) => void }> = ({
  activeTab,
  setActiveTab
}) => (
  <div className='relative bg-white/70 backdrop-blur-md rounded-2xl shadow-md px-4 py-3 mb-6'>
    <div className='flex flex-wrap justify-start gap-3'>
      {tabData.map((tab) => {
        const isActive = activeTab === tab.key
        return (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all
              ${isActive ? 'bg-pink-100 text-pink-700 shadow-inner' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.count !== null && (
              <span
                className={`ml-1 text-xs px-2 py-0.5 rounded-full ${
                  isActive ? 'bg-blue-200 text-pink-800' : 'bg-gray-200 text-gray-700'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  </div>
)

export default ProfileTabs
