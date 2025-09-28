import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Heart, Star, Sparkles, Check } from 'lucide-react'
import { apiRequestOtp } from '~/api/apiRequestOtp'
import '~/styles/loader.css' // Import the CSS file

export default function Register() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [buttonPosition, setButtonPosition] = useState({ x: 0, y: 0 })
  const [attempts, setAttempts] = useState(0)
  const [resetTimeout, setResetTimeout] = useState<NodeJS.Timeout | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const buttonRef = useRef<HTMLButtonElement>(null)

  const isFormValid = email.includes('@') && password.length >= 6 && password === confirmPassword

  const handleSignupHover = () => {
    if (!isFormValid) {
      setAttempts((prev) => prev + 1)

      const newX = Math.random() * 120 - 60
      const newY = Math.random() * 80 - 40
      setButtonPosition({ x: newX, y: newY })

      if (resetTimeout) clearTimeout(resetTimeout)

      const newTimeout = setTimeout(() => {
        setButtonPosition({ x: 0, y: 0 })
      }, 3000)

      setResetTimeout(newTimeout)
    }
  }

  const handleSubmit = async () => {
    if (!isFormValid) return

    setLoading(true)
    setError('')

    try {
      const response = await apiRequestOtp({ email, password })

      if (response.code === 200) {
        navigate('/sign-up/verify-otp', {
          state: { email, password }
        })
      } else {
        setError(response.message || 'Có lỗi xảy ra khi gửi OTP 😅')
      }
    } catch (err) {
      setError('Ôi không! Có lỗi xảy ra rồi, thử lại nhé bạn ơi 🤯')
    } finally {
      setLoading(false)
    }
  }

  const getButtonMessage = () => {
    if (attempts === 0) return ''
    if (attempts < 3) return 'Điền đầy đủ thông tin trước đi bạn! 😊'
    if (attempts < 5) return 'Tôi vẫn đang chạy đây! 🏃‍♂️💨'
    if (attempts < 8) return 'Bạn thích chơi đuổi bắt nhỉ? 🤣'
    if (attempts < 12) return 'Tôi chạy mãi được đây! 🌟'
    return 'Thôi đi, hoàn thành form đăng ký đi! 😂'
  }

  const getPasswordStrength = () => {
    if (password.length === 0) return { strength: 0, text: '', color: '' }
    if (password.length < 6) return { strength: 1, text: 'Yếu', color: 'text-red-500' }
    if (password.length < 8) return { strength: 2, text: 'Trung bình', color: 'text-yellow-500' }
    if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
      return { strength: 4, text: 'Rất mạnh', color: 'text-green-500' }
    }
    return { strength: 3, text: 'Mạnh', color: 'text-blue-500' }
  }

  const passwordStrength = getPasswordStrength()

  return (
    <div className='min-h-screen bg-gradient-to-br from-pink-200 via-rose-200 to-pink-300 flex items-center justify-center p-4 relative overflow-hidden'>
      {/* Background Animation */}
      <div className='absolute inset-0 overflow-hidden'>
        <div className='absolute -top-4 -left-4 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse'></div>
        <div className='absolute -bottom-8 -right-4 w-72 h-72 bg-rose-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse delay-1000'></div>
        <div className='absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-25 animate-pulse delay-500'></div>
        <div className='absolute top-20 right-20 w-48 h-48 bg-rose-300 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-pulse delay-700'></div>
      </div>

      {/* Floating Icons */}
      <div className='absolute inset-0 pointer-events-none'>
        <Heart className='absolute top-20 left-20 text-pink-500 opacity-70 animate-bounce' size={24} />
        <Star className='absolute top-32 right-32 text-rose-500 opacity-70 animate-pulse' size={20} />
        <Sparkles className='absolute bottom-40 left-40 text-pink-600 opacity-70 animate-spin' size={22} />
        <Heart className='absolute bottom-20 right-20 text-rose-400 opacity-70 animate-bounce delay-1000' size={18} />
        <Star className='absolute top-1/2 left-10 text-pink-400 opacity-60 animate-pulse delay-500' size={16} />
        <Sparkles className='absolute bottom-1/3 right-10 text-rose-500 opacity-60 animate-spin delay-700' size={18} />
      </div>

      {/* Main Card */}
      <div className='bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-pink-200/50 p-6 w-full max-w-sm mx-4 relative z-10'>
        {/* Header */}
        <div className='text-center mb-6'>
          <div className='w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full mx-auto mb-3 flex items-center justify-center shadow-lg'>
            <Heart className='text-white animate-pulse' size={28} />
          </div>
          <h1 className='text-3xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent'>
            Tham Gia
          </h1>
          <p className='text-pink-700/80 mt-1 text-sm font-medium'>Tạo tài khoản LoLSocial của bạn</p>
        </div>

        {/* Error Message */}
        {error && <div className='mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm animate-shake'>{error}</div>}

        {/* Form */}
        <div className='space-y-4'>
          {/* Email Input */}
          <div className='relative'>
            <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-600 z-10' size={20} />
            <input
              type='email'
              placeholder='Email của bạn'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='w-full bg-white border border-pink-200 rounded-xl pl-12 pr-4 py-2.5 text-pink-800 placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all'
            />
            {email.includes('@') && (
              <Check className='absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500 z-10' size={20} />
            )}
          </div>

          {/* Password Input */}
          <div className='relative'>
            <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-600 z-10' size={20} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder='Mật khẩu'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className='w-full bg-white border border-pink-200 rounded-xl pl-12 pr-12 py-2.5 text-pink-800 placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all'
            />
            <button
              type='button'
              onClick={() => setShowPassword(!showPassword)}
              className='absolute right-3 top-1/2 transform -translate-y-1/2 text-pink-500 hover:text-pink-600 transition-colors z-10'
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Confirm Password Input */}
          <div className='relative'>
            <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-600 z-10' size={20} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder='Xác nhận mật khẩu'
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className='w-full bg-white border border-pink-200 rounded-xl pl-12 pr-12 py-2.5 text-pink-800 placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all'
            />
            {password === confirmPassword && confirmPassword.length > 0 && (
              <Check className='absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500 z-10' size={20} />
            )}
          </div>

          {/* Password Strength Indicator */}
          {password.length > 0 && (
            <div className='space-y-2 mt-2'>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-pink-600'>Độ mạnh mật khẩu:</span>
                <span className={`text-sm font-medium ${passwordStrength.color}`}>{passwordStrength.text}</span>
              </div>
              <div className='w-full bg-pink-200 rounded-full h-2'>
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    passwordStrength.strength === 1
                      ? 'bg-red-500 w-1/4'
                      : passwordStrength.strength === 2
                        ? 'bg-yellow-500 w-1/2'
                        : passwordStrength.strength === 3
                          ? 'bg-blue-500 w-3/4'
                          : 'bg-green-500 w-full'
                  }`}
                ></div>
              </div>
            </div>
          )}

          {/* Funny Message */}
          {attempts > 0 && (
            <div className='text-center'>
              <p className='text-pink-600 text-sm animate-bounce font-medium'>{getButtonMessage()}</p>
            </div>
          )}

          {/* Signup Button */}
          <div className='relative h-16 flex items-center justify-center'>
            <button
              ref={buttonRef}
              onMouseEnter={handleSignupHover}
              onClick={handleSubmit}
              disabled={loading}
              className={`
                px-6 py-2.5 rounded-xl font-semibold text-white transition-all duration-300 ease-out
                ${
                  isFormValid
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-lg hover:shadow-xl cursor-pointer'
                    : 'bg-gradient-to-r from-pink-300 to-rose-300 cursor-not-allowed hover:animate-pulse'
                }
                ${loading && 'opacity-70 cursor-wait'}
              `}
              style={{
                transform: `translate(${buttonPosition.x}px, ${buttonPosition.y}px)`,
                zIndex: 10
              }}
            >
              {loading
                ? 'Đang xử lý...'
                : !isFormValid && (buttonPosition.x !== 0 || buttonPosition.y !== 0)
                  ? '🏃‍♂️ Bắt tôi đi!'
                  : 'Đăng Ký'}
            </button>
          </div>

          {/* Divider */}
          <div className='flex items-center space-x-4'>
            <div className='flex-1 h-px bg-pink-300'></div>
            <span className='text-pink-500 text-sm font-medium'>hoặc</span>
            <div className='flex-1 h-px bg-pink-300'></div>
          </div>

          {/* Google Signup */}
          <button className='w-full bg-white/70 backdrop-blur-sm border border-pink-200 rounded-xl py-2.5 text-pink-700 font-medium hover:bg-white/90 transition-all flex items-center justify-center space-x-2'>
            <svg className='w-5 h-5' viewBox='0 0 24 24'>
              <path
                fill='#4285F4'
                d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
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
            <span>Đăng ký với Google</span>
          </button>

          {/* Footer Links */}
          <div className='text-center'>
            <p className='text-pink-600 text-xs'>
              Bằng cách đăng ký, bạn đồng ý với{' '}
              <a href='#' className='text-rose-600 hover:text-rose-700 underline'>
                Điều khoản sử dụng
              </a>{' '}
              và{' '}
              <a href='#' className='text-rose-600 hover:text-rose-700 underline'>
                Chính sách bảo mật
              </a>
            </p>
          </div>

          {/* Login Link */}
          <div className='text-center'>
            <div className='text-pink-500 text-sm'>
              Đã có tài khoản?{' '}
              <a href='/auth/login' className='text-rose-600 hover:text-rose-700 font-medium transition-colors'>
                Đăng nhập ngay
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Status Indicators */}
      <div className='absolute bottom-4 left-4 text-pink-700 text-xs bg-white/50 backdrop-blur-sm rounded-lg p-2'>
        <p>Email hợp lệ: {email.includes('@') ? '✅' : '❌'}</p>
        <p>Mật khẩu (≥6 ký tự): {password.length >= 6 ? '✅' : '❌'}</p>
        <p>Mật khẩu khớp: {password === confirmPassword && confirmPassword.length > 0 ? '✅' : '❌'}</p>
        <p>Số lần thử bắt nút: {attempts}</p>
      </div>
    </div>
  )
}
