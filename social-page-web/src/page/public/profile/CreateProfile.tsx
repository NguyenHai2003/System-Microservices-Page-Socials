import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Smile, User, Calendar, MapPin, Phone } from 'lucide-react'
import { apiCreateProfile } from '~/api/apiUser'
import { userActions } from '~/store/slices/user'
import { useAppDispatch, useAppSelector } from '~/hooks/redux'
import { showToastSuccess, showToastError, showToastWarning } from '~/utils/alerts'
import { fetchCurrentUser } from '~/store/actions/user'
import { getAllProvinces } from '~/api/apiAddress'

export default function CreateProfile() {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { accessToken, isLoggedIn, userData } = useAppSelector((state) => state.user)
  const { email, name } = location.state || {}

  const [profileData, setProfileData] = useState({
    fullName: name || '',
    dateOfBirth: '',
    address: '',
    phone: '',
    avatarUrl: '',
    gender: true,
    isPublic: true,
    email: email || ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [provinceList, setProvinceList] = useState<string[]>([])

  // Lưu tạm dữ liệu vào localStorage
  useEffect(() => {
    localStorage.setItem('draftProfile', JSON.stringify(profileData))
  }, [profileData])

  useEffect(() => {
    getAllProvinces(accessToken || '')
      .then(setProvinceList)
      .catch(() => showToastError('Không thể tải danh sách tỉnh 😥'))
  }, [accessToken])

  // Khôi phục dữ liệu từ localStorage và điền email/name
  useEffect(() => {
    const draft = localStorage.getItem('draftProfile')
    if (draft) {
      setProfileData(JSON.parse(draft))
    }
    setProfileData((prev) => ({
      ...prev,
      fullName: name || prev.fullName,
      email: email || prev.email
    }))
  }, [email, name])

  // Kiểm tra trạng thái đăng nhập và hồ sơ
  useEffect(() => {
    if (accessToken) {
      dispatch(fetchCurrentUser({ token: accessToken })).finally(() => {
        setIsCheckingAuth(false)
      })
    } else {
      setIsCheckingAuth(false)
    }
  }, [accessToken, dispatch])

  // Điều hướng dựa trên trạng thái
  useEffect(() => {
    if (!isCheckingAuth) {
      if (!isLoggedIn || !accessToken) {
        navigate('/login', { replace: true })
      } else if (userData && Object.keys(userData).length > 0) {
        localStorage.removeItem('draftProfile')
        navigate('/', { replace: true })
      }
    }
  }, [isLoggedIn, accessToken, isCheckingAuth, userData, navigate])

  const handleSubmit = async () => {
    if (profileData.fullName.trim().length < 2) {
      setError('Hãy cho chúng mình biết tên bạn nhé! 😊')
      return
    }

    if (profileData.dateOfBirth && new Date(profileData.dateOfBirth) > new Date()) {
      setError('Ngày sinh không hợp lệ, bạn đến từ tương lai sao? 😄')
      return
    }

    if (profileData.phone && !/^\+?\d{10,12}$/.test(profileData.phone)) {
      setError('Số điện thoại không hợp lệ, hãy kiểm tra lại nhé! 😅')
      return
    }

    setLoading(true)
    setError('')
    showToastWarning('Đang tạo hồ sơ, vui lòng chờ...')

    try {
      const response = await apiCreateProfile({
        token: accessToken || '',
        input: {
          ...profileData,
          address: profileData.address || undefined,
          phone: profileData.phone || undefined,
          avatarUrl: profileData.avatarUrl || undefined
        }
      })

      if (response.code === 200) {
        localStorage.removeItem('draftProfile')
        if (response.result) {
          if (!accessToken) {
            showToastError('Ôi không! Bị lỗi đăng nhập rồi 😭')
            return
          }
          dispatch(userActions.login({ accessToken, userData: response.result }))
          showToastSuccess('Chúc mừng bạn đã tạo hồ sơ thành công 😘')
          navigate('/', { replace: true })
        } else {
          showToastError('Hồ sơ không được tạo đúng cách, vui lòng thử lại!')
        }
      } else {
        setError('Tạo hồ sơ không thành công, thử lại nhé! 😅')
      }
    } catch (err) {
      console.error('Error creating profile:', err)
      setError('Ôi không! Có lỗi xảy ra khi tạo hồ sơ 🤯')
    } finally {
      setLoading(false)
    }
  }

  // const handleSkip = () => {
  //   if (profileData.fullName.trim().length < 2) {
  //     setError('Vui lòng nhập họ tên trước khi bỏ qua! 😊')
  //     return
  //   }
  //   localStorage.setItem('profileSkipped', 'true')
  //   navigate('/', { replace: true })
  // }

  return (
    <div className='min-h-screen bg-gradient-to-br from-pink-200 via-rose-200 to-pink-300 flex items-center justify-center p-4 relative overflow-hidden'>
      {/* Background Animation */}
      <div className='absolute inset-0 overflow-hidden'>
        <div className='absolute -top-4 -left-4 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse'></div>
        <div className='absolute -bottom-8 -right-4 w-72 h-72 bg-rose-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse delay-1000'></div>
      </div>

      {/* Main Card */}
      <div className='bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-pink-200/50 p-6 w-full max-w-sm mx-4 relative z-10'>
        {/* Header */}
        <div className='text-center mb-6'>
          <div className='w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full mx-auto mb-3 flex items-center justify-center shadow-lg'>
            <Smile className='text-white animate-spin' size={28} />
          </div>
          <h1 className='text-3xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent'>
            Chào mừng đến với LoLSocial!
          </h1>
          <p className='text-pink-700/80 mt-1 text-sm font-medium'>
            Hãy hoàn thiện hồ sơ để bắt đầu có những trải nghiệm tuyệt vời cùng chúng mình nhé! 😊
          </p>
        </div>

        {/* Error Message */}
        {error && <div className='mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm animate-shake'>{error}</div>}

        {/* Profile Form */}
        <div className='space-y-4'>
          <div className='relative'>
            <User className='absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-500' size={20} />
            <input
              type='text'
              placeholder='Họ và tên'
              value={profileData.fullName}
              onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
              disabled={loading || isCheckingAuth}
              className='w-full bg-white/70 backdrop-blur-sm border border-pink-200 rounded-xl pl-12 pr-4 py-2.5 text-pink-800 placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed'
            />
          </div>

          <div className='relative'>
            <Calendar className='absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-500' size={20} />
            <input
              type='date'
              placeholder='Ngày sinh (tùy chọn)'
              value={profileData.dateOfBirth}
              onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })}
              disabled={loading || isCheckingAuth}
              className='w-full bg-white/70 backdrop-blur-sm border border-pink-200 rounded-xl pl-12 pr-4 py-2.5 text-pink-800 placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed'
            />
          </div>

          <div className='relative'>
            <MapPin className='absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-500' size={20} />
            <select
              value={profileData.address}
              onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
              disabled={loading || isCheckingAuth}
              className='w-full appearance-none bg-white/70 backdrop-blur-sm border border-pink-200 rounded-xl pl-12 pr-4 py-2.5 text-pink-800 placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed'
            >
              <option value=''>Chọn tỉnh/thành phố</option>
              {provinceList.map((province, index) => (
                <option key={index} value={province}>
                  {province}
                </option>
              ))}
            </select>
          </div>

          <div className='relative'>
            <Phone className='absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-500' size={20} />
            <input
              type='tel'
              placeholder='Số điện thoại (tùy chọn)'
              value={profileData.phone}
              onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
              disabled={loading || isCheckingAuth}
              className='w-full bg-white/70 backdrop-blur-sm border border-pink-200 rounded-xl pl-12 pr-4 py-2.5 text-pink-800 placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed'
            />
          </div>

          <div className='flex items-center justify-between p-2 bg-pink-50 rounded-lg'>
            <span className='text-pink-700'>Giới tính:</span>
            <div className='flex space-x-4'>
              <label className='flex items-center'>
                <input
                  type='radio'
                  name='gender'
                  checked={profileData.gender === true}
                  onChange={() => setProfileData({ ...profileData, gender: true })}
                  disabled={loading || isCheckingAuth}
                  className='mr-2 text-pink-500 disabled:opacity-60'
                />
                Nam
              </label>
              <label className='flex items-center'>
                <input
                  type='radio'
                  name='gender'
                  checked={profileData.gender === false}
                  onChange={() => setProfileData({ ...profileData, gender: false })}
                  disabled={loading || isCheckingAuth}
                  className='mr-2 text-pink-500 disabled:opacity-60'
                />
                Nữ
              </label>
            </div>
          </div>

          <div className='flex items-center justify-between p-2 bg-pink-50 rounded-lg'>
            <span className='text-pink-700'>Hiển thị công khai:</span>
            <label className='relative inline-flex items-center cursor-pointer'>
              <input
                type='checkbox'
                checked={profileData.isPublic}
                onChange={(e) => setProfileData({ ...profileData, isPublic: e.target.checked })}
                disabled={loading || isCheckingAuth}
                className='sr-only peer'
              />
              <div className="w-11 h-6 bg-pink-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-pink-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-500 peer-disabled:opacity-60"></div>
            </label>
          </div>

          <div className='flex space-x-2'>
            <button
              onClick={handleSubmit}
              disabled={loading || isCheckingAuth || profileData.fullName.trim().length < 2}
              className={`flex-1 px-6 py-2.5 rounded-xl font-semibold text-white transition-all
                ${
                  profileData.fullName.trim().length >= 2 && !loading && !isCheckingAuth
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-lg hover:shadow-xl'
                    : 'bg-gradient-to-r from-pink-300 to-rose-300 cursor-not-allowed'
                }
                ${(loading || isCheckingAuth) && 'opacity-70 cursor-wait'}
              `}
            >
              {loading ? 'Đang tạo hồ sơ...' : 'Hoàn Thành'}
            </button>
          </div>

          <div className='text-center text-sm text-pink-600'>
            Bạn có thể cập nhật thông tin này sau trong phần Cài đặt tài khoản.
          </div>
        </div>
      </div>
    </div>
  )
}
