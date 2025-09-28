// src/providers/AuthGuard.tsx
import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { apiVerifyToken } from '~/api/apiAuth'
import { userActions } from '~/store/slices/user'
import { RootState } from '~/types/redux'

const publicRoutes = ['/login', '/sign-up', '/sign-up/verify-otp', '/create-profile']

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const { isLoggedIn, accessToken } = useSelector((state: RootState) => state.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await apiVerifyToken(accessToken || '')
        if (res.code !== 200 || !res.result) {
          dispatch(userActions.logout())
          navigate('/login')
        }
      } catch (e) {
        dispatch(userActions.logout())
        navigate('/login')
      }
    }

    // Chỉ verify nếu route không công khai
    if (!publicRoutes.includes(location.pathname)) {
      if (!accessToken || !isLoggedIn) {
        navigate('/login')
      } else {
        verify()
      }
    }
  }, [accessToken, isLoggedIn, location.pathname, navigate, dispatch])

  return <>{children}</>
}

export default AuthGuard
