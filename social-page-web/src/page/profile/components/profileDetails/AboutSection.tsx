import React, { useState } from 'react'
import { Home, Phone } from 'lucide-react'
import WorkAndEducationSection from './components/WorkAndEducationSection'
import { useAppSelector } from '~/hooks/redux'
import ContactAndBasicInfoSection from './components/ContactAndBasicInfoSection'
import FamilyAndRelationshipsSection from './components/FamilyAndRelationshipsSection'
import DetailAboutYouSection from './components/DetailAboutYouSection'

const AboutSection: React.FC = () => {
  const { accessToken } = useAppSelector((state) => state.user)
  const menuItems = [
    'Tổng quan',
    'Công việc và học vấn',
    'Thông tin liên hệ và cơ bản',
    'Gia đình và các mối quan hệ',
    'Chi tiết về bạn'
  ]

  const [activeTab, setActiveTab] = useState(menuItems[0])

  const renderContent = () => {
    switch (activeTab) {
      case 'Tổng quan':
        return (
          <div className='space-y-4'>
            <div className='flex items-start gap-3'>
              <Home className='text-gray-600' size={20} />
              <p>
                Sống tại <span className='font-medium'>Thành phố Hồ Chí Minh</span>
              </p>
            </div>

            <div className='flex items-start gap-3'>
              <Phone className='text-gray-600' size={20} />
              <div>
                <p>094 617 95 04</p>
                <p className='text-sm text-gray-500'>Di động</p>
              </div>
            </div>
          </div>
        )

      case 'Công việc và học vấn':
        return <WorkAndEducationSection accessToken={accessToken || ''} />

      case 'Thông tin liên hệ và cơ bản':
        return <ContactAndBasicInfoSection accessToken={accessToken || ''} />

      case 'Gia đình và các mối quan hệ':
        return <FamilyAndRelationshipsSection accessToken={accessToken || ''} />

      case 'Chi tiết về bạn':
        return <DetailAboutYouSection accessToken={accessToken || ''} />

      default:
        return <p className='text-gray-700'>Chưa có nội dung cho mục này.</p>
    }
  }

  return (
    <div className='flex bg-white rounded-xl shadow-sm'>
      <div className='w-1/3 border-r border-gray-200 p-4'>
        <h3 className='text-lg font-semibold mb-3'>Giới thiệu</h3>
        <ul className='space-y-1 text-sm'>
          {menuItems.map((item) => (
            <li
              key={item}
              onClick={() => setActiveTab(item)}
              className={`px-3 py-2 rounded-lg cursor-pointer ${
                activeTab === item ? 'bg-pink-100 text-pink-700 font-medium' : 'hover:bg-gray-100'
              }`}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className='w-2/3 p-6'>{renderContent()}</div>
    </div>
  )
}

export default AboutSection
