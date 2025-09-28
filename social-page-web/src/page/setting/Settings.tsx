import React, { useState } from 'react'
import {
  Bell,
  Shield,
  Palette,
  Globe,
  Download,
  Trash2,
  HelpCircle,
  LogOut,
  ChevronRight,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Mail,
  MessageCircle,
  Heart,
  Users
} from 'lucide-react'
import SettingHeader from './components/SettingHeader'

type NotificationKey = 'email' | 'push' | 'sound' | 'likes' | 'comments' | 'mentions' | 'follows'

type NotificationsState = Record<NotificationKey, boolean>

type PrivacyState = {
  profileVisibility: 'public' | 'private'
  showOnlineStatus: boolean
  allowTagging: boolean
  showEmail: boolean
}

const Settings: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false)
  const [notifications, setNotifications] = useState<NotificationsState>({
    email: true,
    push: true,
    sound: false,
    likes: true,
    comments: true,
    mentions: true,
    follows: true
  })
  const [privacy, setPrivacy] = useState<PrivacyState>({
    profileVisibility: 'public',
    showOnlineStatus: true,
    allowTagging: true,
    showEmail: false
  })
  const [activeSection, setActiveSection] = useState('profile')

  const menuItems = [
    { id: 'privacy', label: 'Riêng tư', icon: Shield },
    { id: 'notifications', label: 'Thông báo', icon: Bell },
    { id: 'appearance', label: 'Giao diện', icon: Palette },
    { id: 'language', label: 'Ngôn ngữ', icon: Globe },
    { id: 'data', label: 'Dữ liệu', icon: Download },
    { id: 'help', label: 'Trợ giúp', icon: HelpCircle },
    { id: 'logout', label: 'Đăng xuất', icon: LogOut }
  ]

  const handleNotificationChange = (key: NotificationKey) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const handlePrivacyChange = <K extends keyof PrivacyState>(key: K, value: PrivacyState[K]) => {
    setPrivacy((prev) => ({
      ...prev,
      [key]: value
    }))
  }

  const renderPrivacySection = () => (
    <div className='space-y-6'>
      <div className='bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-pink-200/50 shadow-sm'>
        <h3 className='text-pink-800 font-semibold mb-4 flex items-center gap-2'>
          <Shield className='text-pink-600' size={20} />
          Quyền riêng tư
        </h3>

        <div className='space-y-4'>
          <div>
            <label className='block text-pink-700 text-sm font-medium mb-2'>Ai có thể xem hồ sơ của bạn?</label>
            <select
              value={privacy.profileVisibility}
              onChange={(e) => handlePrivacyChange('profileVisibility', e.target.value as 'public' | 'private')}
              className='w-full bg-white/70 border border-pink-200 rounded-lg px-3 py-2 text-pink-800 focus:outline-none focus:ring-2 focus:ring-pink-400'
            >
              <option value='public'>Công khai</option>
              <option value='friends'>Chỉ bạn bè</option>
              <option value='private'>Riêng tư</option>
            </select>
          </div>

          <div className='flex items-center justify-between'>
            <div>
              <p className='text-pink-700 font-medium'>Hiển thị trạng thái online</p>
              <p className='text-pink-500 text-sm'>Cho phép người khác thấy bạn đang online</p>
            </div>
            <button
              onClick={() => handlePrivacyChange('showOnlineStatus', !privacy.showOnlineStatus)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                privacy.showOnlineStatus ? 'bg-pink-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  privacy.showOnlineStatus ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className='flex items-center justify-between'>
            <div>
              <p className='text-pink-700 font-medium'>Cho phép tag trong bài viết</p>
              <p className='text-pink-500 text-sm'>Người khác có thể tag bạn trong bài viết</p>
            </div>
            <button
              onClick={() => handlePrivacyChange('allowTagging', !privacy.allowTagging)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                privacy.allowTagging ? 'bg-pink-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  privacy.allowTagging ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className='flex items-center justify-between'>
            <div>
              <p className='text-pink-700 font-medium'>Hiển thị email</p>
              <p className='text-pink-500 text-sm'>Cho phép người khác xem email của bạn</p>
            </div>
            <button
              onClick={() => handlePrivacyChange('showEmail', !privacy.showEmail)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                privacy.showEmail ? 'bg-pink-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  privacy.showEmail ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const renderNotificationsSection = () => (
    <div className='space-y-6'>
      <div className='bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-pink-200/50 shadow-sm'>
        <h3 className='text-pink-800 font-semibold mb-4 flex items-center gap-2'>
          <Bell className='text-pink-600' size={20} />
          Thông báo
        </h3>

        <div className='space-y-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <Mail className='text-pink-500' size={18} />
              <div>
                <p className='text-pink-700 font-medium'>Thông báo email</p>
                <p className='text-pink-500 text-sm'>Nhận thông báo qua email</p>
              </div>
            </div>
            <button
              onClick={() => handleNotificationChange('email')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.email ? 'bg-pink-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.email ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <Bell className='text-pink-500' size={18} />
              <div>
                <p className='text-pink-700 font-medium'>Thông báo đẩy</p>
                <p className='text-pink-500 text-sm'>Nhận thông báo trên thiết bị</p>
              </div>
            </div>
            <button
              onClick={() => handleNotificationChange('push')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.push ? 'bg-pink-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.push ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              {notifications.sound ? (
                <Volume2 className='text-pink-500' size={18} />
              ) : (
                <VolumeX className='text-pink-500' size={18} />
              )}
              <div>
                <p className='text-pink-700 font-medium'>Âm thanh thông báo</p>
                <p className='text-pink-500 text-sm'>Phát âm thanh khi có thông báo</p>
              </div>
            </div>
            <button
              onClick={() => handleNotificationChange('sound')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.sound ? 'bg-pink-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.sound ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <hr className='border-pink-200' />

          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <Heart className='text-pink-500' size={18} />
              <div>
                <p className='text-pink-700 font-medium'>Lượt thích</p>
                <p className='text-pink-500 text-sm'>Khi có người thích bài viết của bạn</p>
              </div>
            </div>
            <button
              onClick={() => handleNotificationChange('likes')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.likes ? 'bg-pink-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.likes ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <MessageCircle className='text-pink-500' size={18} />
              <div>
                <p className='text-pink-700 font-medium'>Bình luận</p>
                <p className='text-pink-500 text-sm'>Khi có người bình luận bài viết của bạn</p>
              </div>
            </div>
            <button
              onClick={() => handleNotificationChange('comments')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.comments ? 'bg-pink-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.comments ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <Users className='text-pink-500' size={18} />
              <div>
                <p className='text-pink-700 font-medium'>Người theo dõi mới</p>
                <p className='text-pink-500 text-sm'>Khi có người theo dõi bạn</p>
              </div>
            </div>
            <button
              onClick={() => handleNotificationChange('follows')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.follows ? 'bg-pink-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.follows ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const renderAppearanceSection = () => (
    <div className='space-y-6'>
      <div className='bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-pink-200/50 shadow-sm'>
        <h3 className='text-pink-800 font-semibold mb-4 flex items-center gap-2'>
          <Palette className='text-pink-600' size={20} />
          Giao diện
        </h3>

        <div className='space-y-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              {darkMode ? <Moon className='text-pink-500' size={18} /> : <Sun className='text-pink-500' size={18} />}
              <div>
                <p className='text-pink-700 font-medium'>Chế độ tối</p>
                <p className='text-pink-500 text-sm'>Thay đổi giao diện sang màu tối</p>
              </div>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                darkMode ? 'bg-pink-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  darkMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div>
            <label className='block text-pink-700 text-sm font-medium mb-2'>Màu chủ đạo</label>
            <div className='flex gap-2'>
              {['bg-pink-500', 'bg-rose-500', 'bg-purple-500', 'bg-blue-500', 'bg-green-500'].map((color) => (
                <button
                  key={color}
                  className={`w-8 h-8 rounded-full ${color} border-2 border-white shadow-sm hover:scale-110 transition-transform`}
                />
              ))}
            </div>
          </div>

          <div>
            <label className='block text-pink-700 text-sm font-medium mb-2'>Kích thước font</label>
            <select className='w-full bg-white/70 border border-pink-200 rounded-lg px-3 py-2 text-pink-800 focus:outline-none focus:ring-2 focus:ring-pink-400'>
              <option value='small'>Nhỏ</option>
              <option value='medium'>Trung bình</option>
              <option value='large'>Lớn</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )

  const renderOtherSections = () => (
    <div className='space-y-4'>
      <div className='bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-pink-200/50 shadow-sm'>
        <h3 className='text-pink-800 font-semibold mb-4 flex items-center gap-2'>
          <Globe className='text-pink-600' size={20} />
          Ngôn ngữ & Khu vực
        </h3>
        <select className='w-full bg-white/70 border border-pink-200 rounded-lg px-3 py-2 text-pink-800 focus:outline-none focus:ring-2 focus:ring-pink-400'>
          <option value='vi'>Tiếng Việt</option>
          <option value='en'>English</option>
          <option value='ja'>日本語</option>
          <option value='ko'>한국어</option>
        </select>
      </div>

      <div className='bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-pink-200/50 shadow-sm'>
        <h3 className='text-pink-800 font-semibold mb-4 flex items-center gap-2'>
          <Download className='text-pink-600' size={20} />
          Dữ liệu của bạn
        </h3>
        <div className='space-y-3'>
          <button className='w-full bg-pink-100 hover:bg-pink-200 text-pink-700 font-medium py-2 px-4 rounded-lg transition-colors text-left'>
            Tải xuống dữ liệu của tôi
          </button>
          <button className='w-full bg-red-100 hover:bg-red-200 text-red-700 font-medium py-2 px-4 rounded-lg transition-colors text-left flex items-center gap-2'>
            <Trash2 size={16} />
            Xóa tài khoản
          </button>
        </div>
      </div>
    </div>
  )

  const renderContent = () => {
    switch (activeSection) {
      case 'privacy':
        return renderPrivacySection()
      case 'notifications':
        return renderNotificationsSection()
      case 'appearance':
        return renderAppearanceSection()
      case 'language':
      case 'data':
        return renderOtherSections()
      case 'help':
        return (
          <div className='bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-pink-200/50 shadow-sm'>
            <h3 className='text-pink-800 font-semibold mb-4 flex items-center gap-2'>
              <HelpCircle className='text-pink-600' size={20} />
              Trợ giúp & Hỗ trợ
            </h3>
            <div className='space-y-3'>
              <a href='#' className='block text-pink-600 hover:text-pink-700 transition-colors'>
                Câu hỏi thường gặp
              </a>
              <a href='#' className='block text-pink-600 hover:text-pink-700 transition-colors'>
                Liên hệ hỗ trợ
              </a>
              <a href='#' className='block text-pink-600 hover:text-pink-700 transition-colors'>
                Báo cáo lỗi
              </a>
            </div>
          </div>
        )
      default:
        return renderPrivacySection()
    }
  }

  return (
    <div className='min-h-screen p-4'>
      <SettingHeader />
      <div className='grid grid-cols-1 lg:grid-cols-4 gap-6'>
        {/* Menu */}
        <div className='lg:col-span-1'>
          <div className='bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-pink-200/50 shadow-sm'>
            <nav className='space-y-2'>
              {menuItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-all ${
                      activeSection === item.id ? 'bg-pink-500 text-white shadow-md' : 'text-pink-700 hover:bg-pink-100'
                    }`}
                  >
                    <div className='flex items-center gap-3'>
                      <Icon size={18} />
                      <span className='font-medium'>{item.label}</span>
                    </div>
                    {item.id !== 'logout' && (
                      <ChevronRight size={16} className={activeSection === item.id ? 'text-white' : 'text-pink-400'} />
                    )}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className='lg:col-span-3'>{renderContent()}</div>
      </div>
    </div>
  )
}

export default Settings
