import { http } from '~/utils/http'

export type VerifyOtpRequest = {
  email: string
  otp: string
  password: string
}

export const apiRegister = async (data: VerifyOtpRequest): Promise<{ code: number; message: string }> => {
  try {
    const response = await http.post('/identity/register', data)
    return {
      code: response.data.code,
      message: response.data.message
    }
  } catch (error) {
    console.error('Register failed:', error)
    return { code: 500, message: 'Registration failed' }
  }
}
