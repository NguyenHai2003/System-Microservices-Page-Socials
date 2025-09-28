import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Key, Check, Heart, Star, Sparkles } from 'lucide-react'
import { apiRegister } from '~/api/apiRegister'
import { apiRequestOtp } from '~/api/apiRequestOtp'
import '~/styles/loader.css' // Import the CSS file

export default function VerifyOtp() {
  const location = useLocation()
  const navigate = useNavigate()
  const { email, password, name } = location.state || {}
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resendDisabled, setResendDisabled] = useState(false)
  const [resendCountdown, setResendCountdown] = useState(30)

  const handleVerify = async () => {
    if (otp.length !== 6) return

    setLoading(true)
    setError('')

    try {
      const response = await apiRegister({ email, otp, password })

      if (response.code === 200) {
        navigate('/sign-up/create-profile', {
          state: { email, name }
        })
      } else {
        setError(response.message || 'Mã OTP không đúng, bạn kiểm tra lại nhé! 😅')
      }
    } catch (err) {
      setError('Ôi không! Xác thực thất bại, thử lại nhé bạn ơi 🤯')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOtp = async () => {
    setResendDisabled(true)

    // Countdown timer
    const timer = setInterval(() => {
      setResendCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          setResendDisabled(false)
          return 30
        }
        return prev - 1
      })
    }, 1000)

    try {
      await apiRequestOtp({ email, password })
    } catch (err) {
      setError('Gửi lại OTP thất bại, thử lại sau nhé!')
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-pink-200 via-rose-200 to-pink-300 flex items-center justify-center p-4 relative overflow-hidden'>
      {/* Background Animation */}
      <div className='absolute inset-0 overflow-hidden'>
        <div className='absolute -top-4 -left-4 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse'></div>
        <div className='absolute -bottom-8 -right-4 w-72 h-72 bg-rose-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse delay-1000'></div>
      </div>

      {/* Floating Icons */}
      <div className='absolute inset-0 pointer-events-none'>
        <Heart className='absolute top-20 left-20 text-pink-500 opacity-70 animate-bounce' size={24} />
        <Star className='absolute top-32 right-32 text-rose-500 opacity-70 animate-pulse' size={20} />
        <Sparkles className='absolute bottom-40 left-40 text-pink-600 opacity-70 animate-spin' size={22} />
      </div>

      {/* Main Card */}
      <div className='bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-pink-200/50 p-6 w-full max-w-sm mx-4 relative z-10'>
        {/* Header */}
        <div className='text-center mb-6'>
          <div className='w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full mx-auto mb-3 flex items-center justify-center shadow-lg'>
            <Key className='text-white animate-bounce' size={28} />
          </div>
          <h1 className='text-3xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent'>
            Xác Thực
          </h1>
          <p className='text-pink-700/80 mt-1 text-sm font-medium'>Nhập mã OTP từ email của bạn</p>
        </div>

        {/* Error Message */}
        {error && <div className='mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm animate-shake'>{error}</div>}

        {/* OTP Form */}
        <div className='space-y-4'>
          <div className='text-center'>
            <p className='text-pink-600 mb-4'>
              Chúng tôi đã gửi mã OTP 6 chữ số đến <span className='font-semibold'>{email}</span>
            </p>
          </div>

          <div className='relative'>
            <Key className='absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-500' size={20} />
            <input
              type='text'
              placeholder='Mã OTP'
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className='w-full bg-white/70 backdrop-blur-sm border border-pink-200 rounded-xl pl-12 pr-4 py-2.5 text-pink-800 placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all text-center text-xl tracking-widest'
            />
            {otp.length === 6 && (
              <Check className='absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500' size={20} />
            )}
          </div>

          <button
            onClick={handleVerify}
            disabled={otp.length !== 6 || loading}
            className={`w-full px-6 py-2.5 rounded-xl font-semibold text-white transition-all
              ${
                otp.length === 6
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-lg hover:shadow-xl'
                  : 'bg-gradient-to-r from-pink-300 to-rose-300 cursor-not-allowed'
              }
              ${loading && 'opacity-70 cursor-wait'}
            `}
          >
            {loading ? 'Đang xác thực...' : 'Xác Thực OTP'}
          </button>

          <div className='text-center text-sm text-pink-600'>
            Không nhận được mã?{' '}
            <button
              onClick={handleResendOtp}
              className={`text-rose-600 font-medium hover:underline ${
                resendDisabled && 'opacity-50 cursor-not-allowed'
              }`}
              disabled={resendDisabled}
            >
              {resendDisabled ? `Gửi lại sau (${resendCountdown}s)` : 'Gửi lại mã'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
