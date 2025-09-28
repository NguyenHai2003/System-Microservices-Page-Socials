import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { fetchCurrentUser } from '../actions/user'
import { Profile } from '~/types/profile'

interface UserState {
  userData: Profile | null
  accessToken: string | null
  isLoggedIn: boolean
  isLoading: boolean
  isError: boolean
}

const initialState: UserState = {
  userData: null,
  accessToken: null,
  isLoggedIn: false,
  isLoading: false,
  isError: false
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    login(state, action: PayloadAction<{ accessToken: string; userData: Profile | null }>) {
      state.accessToken = action.payload.accessToken
      state.userData = action.payload.userData
      state.isLoggedIn = true
    },
    logout(state) {
      state.accessToken = null
      state.userData = null
      state.isLoggedIn = false
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCurrentUser.pending, (state) => {
      state.isLoading = true
      state.isError = false
    })
    builder.addCase(fetchCurrentUser.fulfilled, (state, action) => {
      state.isLoading = false
      if (action.payload) {
        state.isLoggedIn = true
        state.userData = action.payload
      } else {
        state.userData = null
        state.isLoggedIn = false // Nếu fetchCurrentUser trả về null, người dùng không đăng nhập
        state.accessToken = null // Xóa token nếu user data là null
      }
    })
    builder.addCase(fetchCurrentUser.rejected, (state, action) => {
      state.isLoading = false
      state.isError = true
      console.error('fetchCurrentUser error:', {
        message: action.payload?.message || action.error.message,
        payload: action.payload,
        error: action.error
      })
      if (action.payload?.message === 'Token expired' || action.payload?.message === 'Invalid token') {
        state.isLoggedIn = false
        state.userData = null
        state.accessToken = null
      }
    })
  }
})

export const userReducer = userSlice.reducer
export const userActions = userSlice.actions
