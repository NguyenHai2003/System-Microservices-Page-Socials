import { ApiResponse } from '~/types/api'
import { Profile } from '~/types/profile'
import { http } from '~/utils/http'

export type LoginRequest = {
  email: string
  password: string
}

export type LoginResponse = {
  accessToken: string
  refreshToken: string
  userId: string
  profile: Profile
}

export const apiLogin = async (data: LoginRequest): Promise<{ code: number; result: LoginResponse | null }> => {
  try {
    const response = await http.post('/identity/login', data)
    return {
      code: response.data.code,
      result: response.data.result
    }
  } catch (error) {
    console.error('Login failed:', error)
    return { code: 500, result: null }
  }
}

export const apiLogout = async ({ token }: { token: string | null }): Promise<{ code: number }> => {
  try {
    const response = await http.post('/identity/logout', null, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    return {
      code: response.data.code
    }
  } catch (error) {
    console.error('Logout failed:', error)
    return { code: 500 }
  }
}

export const apiVerifyToken = async (token: string) => {
  try {
    const response = await http.get<ApiResponse<string>>('/identity/validate', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return response.data
  } catch (error) {
    console.error('Token validation failed:', error)
    return { code: 401, result: null }
  }
}
