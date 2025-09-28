import { createAsyncThunk } from '@reduxjs/toolkit'
import { apiGetUserInfo } from '~/api/apiUser'
import { Profile } from '~/types/profile'

interface ApiResponse<T> {
  code: number
  message: string
  result: T
}

export const fetchCurrentUser = createAsyncThunk<
  Profile | null,
  { token: string | null },
  { rejectValue: ApiResponse<null> }
>('current-user/getUser', async ({ token }, { rejectWithValue }) => {
  const response: ApiResponse<Profile | null> = await apiGetUserInfo({ token })

  if (response.code !== 200 || !response.result) {
    return rejectWithValue({
      code: response.code,
      message: response.message,
      result: null
    })
  }

  return response.result
})
