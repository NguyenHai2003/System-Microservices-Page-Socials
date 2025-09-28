import { http } from '~/utils/http'

export type RegisterRequest = {
  email: string
  password: string
}

export const apiRequestOtp = async (data: RegisterRequest): Promise<{ code: number; message: string }> => {
  try {
    const response = await http.post('/identity/request-otp', data)
    return {
      code: response.data.code,
      message: response.data.message
    }
  } catch (error) {
    console.error('Request OTP failed:', error)
    return { code: 500, message: 'Request OTP failed' }
  }
}
