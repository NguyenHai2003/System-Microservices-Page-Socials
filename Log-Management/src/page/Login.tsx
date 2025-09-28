import React, { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Loader2, AlertCircle } from 'lucide-react'
import axios from 'axios'

interface LoginResponse {
  token: string
  user: {
    id: number
    email: string
    role: string
  }
}

const Login: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const response = await axios.post<LoginResponse>('http://localhost:8080/identity/login', {
        email,
        password
      })

      console.log(response)
      // Lưu token vào localStorage
      localStorage.setItem('token', response.data.result.accessToken)
      localStorage.setItem('user', JSON.stringify(response.data.user))

      // Chuyển hướng đến trang Log Management
      navigate('/logs')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-6'>
      <div className='w-full max-w-md bg-white rounded-xl shadow-2xl p-8 border border-slate-200'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent'>
            Đăng Nhập
          </h1>
          <p className='text-slate-600 mt-2'>Truy cập hệ thống quản lý log</p>
        </div>

        {error && (
          <div className='mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center'>
            <AlertCircle className='w-5 h-5 mr-2' />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className='space-y-6'>
          <div>
            <label className='text-sm font-medium text-slate-700 flex items-center mb-2'>
              <Mail className='w-4 h-4 mr-2' />
              Email
            </label>
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className='w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-slate-50 hover:bg-white'
              placeholder='Nhập email của bạn'
            />
          </div>

          <div>
            <label className='text-sm font-medium text-slate-700 flex items-center mb-2'>
              <Lock className='w-4 h-4 mr-2' />
              Mật khẩu
            </label>
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className='w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-slate-50 hover:bg-white'
              placeholder='Nhập mật khẩu'
            />
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 shadow-lg hover:shadow-xl font-medium flex items-center justify-center'
          >
            {loading ? (
              <>
                <Loader2 className='w-5 h-5 mr-2 animate-spin' />
                Đang đăng nhập...
              </>
            ) : (
              'Đăng nhập'
            )}
          </button>
        </form>

        <div className='mt-6 text-center'>
          <p className='text-sm text-slate-600'>
            Chưa có tài khoản?{' '}
            <a href='/register' className='text-blue-600 hover:underline font-medium'>
              Đăng ký
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
