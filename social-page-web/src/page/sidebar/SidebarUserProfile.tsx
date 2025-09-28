import React from 'react'
import { User, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { apiLogout } from '~/api/apiAuth'
import { showToastError, showToastSuccess } from '~/utils/alerts'
import { userActions } from '~/store/slices/user'
import { useAppDispatch, useAppSelector } from '~/hooks/redux'

const SidebarUserProfile: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { accessToken, userData } = useAppSelector((state) => state.user)

  const handleLogout = async () => {
    try {
      const response = await apiLogout({ token: accessToken })
      if (response.code == 200) {
        dispatch(userActions.logout())
        showToastSuccess('Logout successfully')
        navigate('/auth?mode=login')
      } else {
        showToastError('Logout failed')
      }
    } catch (error) {
      console.error('Logout error:', error)
      showToastError('Logout failed. Please try again.')
    }
  }

  return (
    <div className='p-4 border-t border-pink-100 space-y-3 transition-all duration-500'>
      <div className='bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-4 border-2 border-pink-200 shadow-sm'>
        <div className='grid grid-cols-3 gap-4 text-center'>
          <div>
            <div className='font-bold text-lg text-gray-700'>2.1K</div>
            <div className='text-xs font-semibold text-rose-600'>Bạn bè</div>
          </div>
          <div>
            <div className='font-bold text-lg text-gray-700'>156</div>
            <div className='text-xs font-semibold text-rose-600'>Bài viết</div>
          </div>
          <div>
            <div className='font-bold text-lg text-gray-700'>8.7K</div>
            <div className='text-xs font-semibold text-rose-600'>Lượt thích</div>
          </div>
        </div>
      </div>
      <div className='flex items-center space-x-3 p-3 rounded-xl bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-200 shadow-sm'>
        <div className='w-10 h-10 bg-gradient-to-r from-pink-400 to-rose-500 rounded-full flex items-center justify-center shadow-md'>
          <User size={18} className='text-white' />
        </div>
        <div className='flex-1 min-w-0'>
          <div className='font-semibold text-sm text-gray-700 truncate'>{userData?.fullName || 'Người dùng'}</div>
          <div className='text-xs font-medium text-rose-600 truncate'>@quockhoa53</div>
        </div>
      </div>
      <button
        onClick={handleLogout}
        className='w-full flex items-center justify-center space-x-3 px-4 py-3 rounded-xl bg-white hover:bg-rose-50 text-rose-600 font-semibold border-2 border-rose-200 hover:border-rose-300 transition-all shadow-sm hover:shadow-md'
      >
        <LogOut size={20} />
        <span>Đăng xuất</span>
      </button>
    </div>
  )
}

export default SidebarUserProfile
