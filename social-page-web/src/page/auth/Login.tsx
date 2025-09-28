import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Heart, Star, Sparkles } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '~/hooks/redux'
import { showToastWarning, showToastSuccess, showToastError } from '~/utils/alerts'
import { apiGetUserInfo } from '~/api/apiUser'
import { Profile } from '~/types/profile'
import { userActions } from '~/store/slices/user'
import { fetchCurrentUser } from '~/store/actions/user'
import { apiLogin } from '~/api/apiAuth'

export default function Login() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { accessToken, userData, isLoggedIn, isLoading } = useAppSelector((state) => state.user)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [buttonPosition, setButtonPosition] = useState({ x: 0, y: 0 })
  const [attempts, setAttempts] = useState(0)
  const [resetTimeout, setResetTimeout] = useState<NodeJS.Timeout | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const buttonRef = useRef<HTMLButtonElement>(null)
  const isFormValid = email.includes('@') && password.length >= 6

  // Xử lý đăng nhập qua query parameter token
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search)
    const token = queryParams.get('token')
    if (token) {
      setIsSubmitting(true)
      apiGetUserInfo({ token })
        .then((response) => {
          if (response.code === 200) {
            const userData: Profile | null = response.result || null
            dispatch(userActions.login({ accessToken: token, userData }))
            showToastSuccess('Đăng nhập thành công! chúc ní một ngày vui vẻ 💖')
            if (!userData || Object.keys(userData).length === 0) {
              navigate('/create-profile', {
                state: { email: userData?.userId || 'user@example.com', name: userData?.fullName || 'User' },
                replace: true
              })
            } else {
              navigate('/', { replace: true })
            }
          } else {
            showToastError(response.message || 'Đăng nhập thất bại')
            navigate('/login', { replace: true })
          }
        })
        .catch((error) => {
          showToastError(error.message || 'Có lỗi xảy ra khi đăng nhập')
          navigate('/login', { replace: true })
        })
        .finally(() => {
          setIsSubmitting(false)
        })
    }
  }, [location, dispatch, navigate])

  // Kiểm tra trạng thái đăng nhập và profile
  useEffect(() => {
    if (isLoggedIn && accessToken && !userData && !location.search.includes('token')) {
      dispatch(fetchCurrentUser({ token: accessToken }))
    }
  }, [isLoggedIn, accessToken, userData, dispatch, location.search])

  // Điều hướng sau khi đăng nhập
  useEffect(() => {
    if (isLoggedIn && accessToken && !isSubmitting) {
      if (!userData || Object.keys(userData).length === 0) {
        navigate('/create-profile', {
          state: {
            email: userData?.userId || email || 'user@example.com',
            name: userData?.fullName || email.split('@')[0] || 'User'
          },
          replace: true
        })
      } else {
        navigate('/', { replace: true })
      }
    }
  }, [isLoggedIn, userData, accessToken, navigate, email, isSubmitting])

  const handleLoginHover = () => {
    if (!isFormValid) {
      setAttempts((prev) => prev + 1)

      const newX = Math.random() * 120 - 60
      const newY = Math.random() * 80 - 40
      setButtonPosition({ x: newX, y: newY })

      if (resetTimeout) clearTimeout(resetTimeout)
      const timeout = setTimeout(() => {
        setButtonPosition({ x: 0, y: 0 })
        setResetTimeout(null)
      }, 3000)
      setResetTimeout(timeout)
    }
  }

  const handleLogin = async () => {
    if (!isFormValid || isSubmitting) return

    setIsSubmitting(true)

    try {
      const { code, result } = await apiLogin({ email, password })
      if (code === 200 && result) {
        localStorage.setItem('accessToken', result.accessToken)
        dispatch(userActions.login({ accessToken: result.accessToken, userData: result.profile || null }))
        showToastSuccess('Chào mừng đến với LolSocial! chúc ní một ngày vui vẻ 💖')
        if (!result.profile || Object.keys(result.profile).length === 0) {
          navigate('/create-profile', {
            state: { email, name: email.split('@')[0] },
            replace: true
          })
        } else {
          navigate('/', { replace: true })
        }
      } else {
        showToastWarning('Sai thông tin đăng nhập rồi nè! 😉')
      }
    } catch (error) {
      console.error('Login error:', error)
      showToastError('Có lỗi xảy ra khi đăng nhập!')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogleLogin = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)
    try {
      // Giả lập API đăng nhập Google
      await new Promise((resolve) => setTimeout(resolve, 2000))
      dispatch(userActions.login({ accessToken: 'google_token', userData: null }))
      showToastSuccess('Đăng nhập với Google thành công')
      navigate('/create-profile', {
        state: { email: 'google_user@example.com', name: 'Google User' },
        replace: true
      })
    } catch (error) {
      console.error('Google login error:', error)
      showToastError('Có lỗi xảy ra khi đăng nhập với Google!')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getButtonMessage = () => {
    if (attempts === 0) return ''
    if (attempts < 3) return 'Hehe, bắt được tôi chưa? 😏'
    if (attempts < 5) return 'Tôi nhanh lắm đấy! 🏃‍♂️💨'
    if (attempts < 8) return 'Rê chuột hoài vậy? 🤣'
    if (attempts < 12) return 'Tôi có thể chạy cả ngày! 🌟'
    return 'Thôi đi, nhập thông tin đầy đủ đi bạn! 😂'
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-pink-200 via-rose-200 to-pink-300 flex items-center justify-center p-4 relative overflow-hidden'>
      {/* Loading Overlay */}
      {(isSubmitting || isLoading) && (
        <div className='fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50 flex-col'>
          <div className='loader' />
          <p className='text-pink-600 mt-4 font-medium'>Đang đăng nhập...</p>
        </div>
      )}

      {/* Background Animation */}
      <div className='absolute inset-0 overflow-hidden'>
        <div className='absolute -top-4 -left-4 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse'></div>
        <div className='absolute -bottom-8 -right-4 w-72 h-72 bg-rose-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse delay-1000'></div>
        <div className='absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-25 animate-pulse delay-500'></div>
        <div className='absolute top-20 right-20 w-48 h-48 bg-rose-300 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-pulse delay-700'></div>
      </div>

      {/* Floating Icons */}
      <div className='absolute inset-0 pointer-events-none'>
        <div className='absolute top-20 left-20 text-pink-500 opacity-70 animate-bounce'>
          <Heart size={24} />
        </div>
        <div className='absolute top-32 right-32 text-rose-500 opacity-70 animate-pulse'>
          <Star size={20} />
        </div>
        <div className='absolute bottom-40 left-40 text-pink-600 opacity-70 animate-spin'>
          <Sparkles size={22} />
        </div>
        <div className='absolute bottom-20 right-20 text-rose-400 opacity-70 animate-bounce delay-1000'>
          <Heart size={18} />
        </div>
        <div className='absolute top-1/2 left-10 text-pink-400 opacity-60 animate-pulse delay-500'>
          <Star size={16} />
        </div>
        <div className='absolute bottom-1/3 right-10 text-rose-500 opacity-60 animate-spin delay-700'>
          <Sparkles size={18} />
        </div>
      </div>

      {/* Login Card */}
      <div className='bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-pink-200/50 p-6 w-full max-w-sm mx-4 relative z-10'>
        <div className='text-center mb-6'>
          <div className='w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full mx-auto mb-3 flex items-center justify-center shadow-lg'>
            <Heart className='text-white animate-pulse' size={28} />
          </div>
          <h1 className='text-3xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent'>
            LoLSocial
          </h1>
          <p className='text-pink-700/80 mt-1 text-sm font-medium'>Kết nối với thế giới của bạn</p>
        </div>

        <div className='space-y-4'>
          <div className='relative'>
            <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-500' size={20} />
            <input
              type='email'
              placeholder='Email của bạn'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='w-full bg-white/70 border border-pink-200 rounded-xl pl-12 pr-4 py-2.5 text-pink-800 placeholder-pink-400 focus:ring-2 focus:ring-pink-400 focus:outline-none'
            />
          </div>

          <div className='relative'>
            <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-500' size={20} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder='Mật khẩu'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className='w-full bg-white/70 border border-pink-200 rounded-xl pl-12 pr-12 py-2.5 text-pink-800 placeholder-pink-400 focus:ring-2 focus:ring-pink-400 focus:outline-none'
            />
            <button
              type='button'
              onClick={() => setShowPassword(!showPassword)}
              className='absolute right-3 top-1/2 transform -translate-y-1/2 text-pink-500 hover:text-pink-600'
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {attempts > 0 && (
            <div className='text-center'>
              <p className='text-pink-600 text-sm animate-bounce font-medium'>{getButtonMessage()}</p>
            </div>
          )}

          <div className='relative h-16 flex items-center justify-center'>
            <button
              ref={buttonRef}
              onMouseEnter={isSubmitting ? undefined : handleLoginHover}
              onClick={handleLogin}
              disabled={isSubmitting || isLoading}
              className={`
                px-6 py-2.5 rounded-xl font-semibold text-white transition-all duration-300 ease-out
                ${
                  isFormValid
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-lg hover:shadow-xl'
                    : 'bg-gradient-to-r from-pink-300 to-rose-300 cursor-not-allowed hover:animate-pulse'
                }
                ${isSubmitting || isLoading ? 'opacity-60 cursor-not-allowed' : ''}
              `}
              style={{
                transform: `translate(${buttonPosition.x}px, ${buttonPosition.y}px)`,
                zIndex: 10
              }}
            >
              {isSubmitting || isLoading
                ? 'Đang đăng nhập...'
                : !isFormValid && (buttonPosition.x !== 0 || buttonPosition.y !== 0)
                  ? '🏃‍♂️ Bắt tôi đi!'
                  : 'Đăng Nhập'}
            </button>
          </div>

          <div className='flex items-center space-x-4'>
            <div className='flex-1 h-px bg-pink-300'></div>
            <span className='text-pink-500 text-sm font-medium'>hoặc</span>
            <div className='flex-1 h-px bg-pink-300'></div>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={isSubmitting || isLoading}
            className='w-full bg-white/70 border border-pink-200 rounded-xl py-2.5 text-pink-700 font-medium hover:bg-white/90 flex items-center justify-center space-x-2'
          >
            <svg className='w-5 h-5' viewBox='0 0 24 24'>
              <path
                fill='#4285F4'
                d='M22.56 12.25c0-.78-.07-1.53-.20-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
              />
              <path
                fill='#34A853'
                d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
              />
              <path
                fill='#FBBC05'
                d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
              />
              <path
                fill='#EA4335'
                d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
              />
            </svg>
            <span>Đăng nhập với Google</span>
          </button>

          <div className='text-center space-y-2'>
            <a href='#' className='text-pink-600 hover:text-pink-700 text-sm font-medium'>
              Quên mật khẩu?
            </a>
            <div className='text-pink-500 text-sm'>
              Chưa có tài khoản?
              <Link to='/sign-up' className='text-rose-600 hover:text-rose-700 ml-1 font-medium'>
                {' '}
                Đăng ký ngay
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Status Indicator */}
      <div className='absolute bottom-4 left-4 text-pink-700 text-xs bg-white/50 backdrop-blur-sm rounded-lg p-2'>
        <p>Email hợp lệ: {email.includes('@') ? '✅' : '❌'}</p>
        <p>Mật khẩu (≥6 ký tự): {password.length >= 6 ? '✅' : '❌'}</p>
        <p>Số lần thử bắt nút: {attempts}</p>
      </div>
    </div>
  )
}
