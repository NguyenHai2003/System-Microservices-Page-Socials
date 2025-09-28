import React, { useEffect, useState } from 'react'
import { Phone, Mail, MapPin, Globe, Link as LinkIcon, User, Calendar } from 'lucide-react'

interface ContactAndBasicInfoSectionProps {
  accessToken: string
}

const ContactAndBasicInfoSection: React.FC<ContactAndBasicInfoSectionProps> = ({ accessToken }) => {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    // Fetch dữ liệu nếu cần
    // fetch(`/api/contact-info`, { headers: { Authorization: `Bearer ${accessToken}` } })
    //   .then(res => res.json())
    //   .then(setData)
    //   .catch(console.error)
  }, [accessToken])

  return (
    <div className='space-y-8'>
      {/* Thông tin liên hệ */}
      <div>
        <h4 className='font-semibold text-gray-800 mb-3'>Thông tin liên hệ</h4>
        <div className='space-y-2 text-gray-700'>
          <div className='flex items-center gap-2'>
            <Phone size={18} className='text-pink-600' />
            <span>094 617 95 04</span>
          </div>
          <div className='flex items-center gap-2'>
            <Mail size={18} className='text-pink-600' />
            <span>example@gmail.com</span>
          </div>
          <div className='flex items-center gap-2'>
            <MapPin size={18} className='text-pink-600' />
            <span>Thành phố Hồ Chí Minh, Việt Nam</span>
          </div>
        </div>
      </div>

      {/* Các trang web và liên kết mạng xã hội */}
      <div>
        <h4 className='font-semibold text-gray-800 mb-3'>Các trang web và liên kết mạng xã hội</h4>
        <div className='space-y-2 text-gray-700'>
          <div className='flex items-center gap-2'>
            <Globe size={18} className='text-pink-600' />
            <a href='https://example.com' target='_blank' rel='noopener noreferrer' className='hover:underline'>
              https://example.com
            </a>
          </div>
          <div className='flex items-center gap-2'>
            <LinkIcon size={18} className='text-pink-600' />
            <a
              href='https://facebook.com/example'
              target='_blank'
              rel='noopener noreferrer'
              className='hover:underline'
            >
              Facebook
            </a>
          </div>
        </div>
      </div>

      {/* Thông tin cơ bản */}
      <div>
        <h4 className='font-semibold text-gray-800 mb-3'>Thông tin cơ bản</h4>
        <div className='space-y-2 text-gray-700'>
          <div className='flex items-center gap-2'>
            <User size={18} className='text-pink-600' />
            <span>Nam</span>
          </div>
          <div className='flex items-center gap-2'>
            <Calendar size={18} className='text-pink-600' />
            <span>01/01/2000</span>
          </div>
          <div className='flex items-center gap-2'>
            <Globe size={18} className='text-pink-600' />
            <span>Tiếng Việt, Tiếng Anh</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactAndBasicInfoSection
