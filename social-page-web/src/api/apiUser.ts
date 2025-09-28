import { AxiosError } from 'axios'
import { ApiResponse } from '~/types/api'
import { Profile } from '~/types/profile'
import { http } from '~/utils/http'
import axios from 'axios'

interface GetUserInfoParams {
  token: string | null
}

type CreateOrUpdateProfileParams = {
  token: string
  input: {
    fullName: string
    dateOfBirth?: string
    address?: string
    phone?: string
    avatarUrl?: string
    gender?: boolean
    isPublic: boolean
  }
}

export const apiGetUserInfo = async ({ token }: GetUserInfoParams): Promise<ApiResponse<Profile | null>> => {
  const query = `
    query {
      getProfile {
        profileId
        userId
        fullName
        dateOfBirth
        address
        phone
        avatarUrl
        isPublic
      }
    }
  `
  try {
    const response = await http.post(
      '/graphql',
      { query },
      {
        headers: {
          Authorization: token ? `Bearer ${token}` : ''
        }
      }
    )

    return {
      code: 200,
      message: 'Lấy thông tin thành công',
      result: response.data.data.getProfile
    }
  } catch (error) {
    console.error('Failed to fetch user profile:', (error as AxiosError).message)
    return {
      code: 500,
      message: 'Lỗi lấy thông tin người dùng',
      result: null
    }
  }
}

export async function apiGetProfilesByUserIds(userIds: string[], token: string) {
  const query = `
    query {
      getProfilesByUserIds(userIds: [${userIds.map(id => `"${id}"`).join(',')}]) {
        userId
        fullName
        avatarUrl
      }
    }
  `
  const response = await http.post(
    '/graphql',
    { query },
    { headers: { Authorization: `Bearer ${token}` } }
  )
  // Trả về array profile hoặc []
  return response.data.data.getProfilesByUserIds ?? []
}

export const apiCreateProfile = async ({
  token,
  input
}: CreateOrUpdateProfileParams): Promise<{ code: number; result: Profile | null }> => {
  const mutation = `
    mutation {
      createProfile(ProfileRequest: {
        fullName: "${input.fullName}"
        dateOfBirth: "${input.dateOfBirth || ''}"
        address: "${input.address || ''}"
        phone: "${input.phone || ''}"
        avatarUrl: "${input.avatarUrl || ''}"
        gender: ${input.gender ?? false}
        isPublic: ${input.isPublic}
      }) {
        profileId
        userId
        fullName
        dateOfBirth
        address
        phone
        avatarUrl
        gender
        isPublic
      }
    }
  `

  try {
    const response = await http.post(
      '/graphql',
      { query: mutation },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    return {
      code: 200,
      result: response.data.data.createProfile
    }
  } catch (error) {
    console.error('Failed to create profile:', (error as AxiosError).message)
    return {
      code: 500,
      result: null
    }
  }
}

export const apiUpdateProfile = async ({
  token,
  input
}: CreateOrUpdateProfileParams): Promise<{ code: number; result: Profile | null }> => {
  const mutation = `
    mutation {
      updateProfile(ProfileRequest: {
        fullName: "${input.fullName}"
        dateOfBirth: "${input.dateOfBirth || ''}"
        address: "${input.address || ''}"
        phone: "${input.phone || ''}"
        avatarUrl: "${input.avatarUrl || ''}"
        gender: ${input.gender ?? false}
        isPublic: ${input.isPublic}
      }) {
        profileId
        userId
        fullName
        dateOfBirth
        address
        phone
        avatarUrl
        gender
        isPublic
      }
    }
  `

  try {
    const response = await http.post(
      '/graphql',
      { query: mutation },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    return {
      code: 200,
      result: response.data.data.updateProfile
    }
  } catch (error) {
    console.error('Failed to update profile:', (error as AxiosError).message)
    return {
      code: 500,
      result: null
    }
  }
}
