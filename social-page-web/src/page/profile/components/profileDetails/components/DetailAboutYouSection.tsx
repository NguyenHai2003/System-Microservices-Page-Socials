import React from 'react'
import { Quote, User, Droplet, Church, Languages } from 'lucide-react'
import { Detail } from '~/types/profileDetails/detail'

interface DetailAboutYouSectionProps {
  accessToken: string
}

const DetailAboutYouSection: React.FC<DetailAboutYouSectionProps> = ({ accessToken }) => {
  // Mock dữ liệu mẫu
  const mockDetail: Detail = {
    quote: { value: 'Sống là để yêu thương', isPublic: true },
    nickname: { value: 'Hải', isPublic: true },
    bloodType: { value: 'O', isPublic: true },
    religion: { value: 'Không', isPublic: true },
    languages: { value: ['Tiếng Việt', 'English'], isPublic: true }
  }

  return (
    <div className='space-y-6'>
      {/* Câu trích dẫn */}
      {mockDetail.quote?.value && (
        <div>
          <h4 className='font-semibold text-gray-800 mb-2'>Câu trích dẫn yêu thích</h4>
          <div className='flex items-center gap-2 text-gray-700'>
            <Quote size={18} className='text-pink-600' />
            <span>{mockDetail.quote.value}</span>
          </div>
        </div>
      )}

      {/* Biệt danh */}
      {mockDetail.nickname?.value && (
        <div>
          <h4 className='font-semibold text-gray-800 mb-2'>Biệt danh</h4>
          <div className='flex items-center gap-2 text-gray-700'>
            <User size={18} className='text-pink-600' />
            <span>{mockDetail.nickname.value}</span>
          </div>
        </div>
      )}

      {/* Nhóm máu */}
      {mockDetail.bloodType?.value && (
        <div>
          <h4 className='font-semibold text-gray-800 mb-2'>Nhóm máu</h4>
          <div className='flex items-center gap-2 text-gray-700'>
            <Droplet size={18} className='text-pink-600' />
            <span>{mockDetail.bloodType.value}</span>
          </div>
        </div>
      )}

      {/* Tôn giáo */}
      {mockDetail.religion?.value && (
        <div>
          <h4 className='font-semibold text-gray-800 mb-2'>Tôn giáo</h4>
          <div className='flex items-center gap-2 text-gray-700'>
            <Church size={18} className='text-pink-600' />
            <span>{mockDetail.religion.value}</span>
          </div>
        </div>
      )}

      {/* Ngôn ngữ */}
      {mockDetail.languages?.value?.length && (
        <div>
          <h4 className='font-semibold text-gray-800 mb-2'>Ngôn ngữ</h4>
          <div className='flex items-center gap-2 text-gray-700'>
            <Languages size={18} className='text-pink-600' />
            <span>{mockDetail.languages.value.join(', ')}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default DetailAboutYouSection
