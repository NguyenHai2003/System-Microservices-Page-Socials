import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Post from './page/newfeed/Post'
import Friends from './page/friends/Friends'
import Notifications from './page/notifications/Notifications'
import Trending from './page/trending/Trending'
import Bookmarks from './page/bookmarks/Bookmarks'
import Profile from './page/profile/Profile'
import Music from './page/music/Music'
import Login from './page/auth/Login'
import Signup from './page/auth/Register'
import Settings from './page/setting/Settings'
import VerifyOtp from './page/auth/VerifyOtp'
import CreateProfile from './page/public/profile/CreateProfile'
import MessagingPage from './page/message/Message'
import Home from './page/home/Home'
import { PresenceProvider } from './websocket/presence/PresenceProvider'
import AuthGuard from './page/auth/AuthGuard'
import NotificationListener from './websocket/notify/NotificationListener'
import AuthenticatedLayout from './layout/AuthenticatedLayout'
import SearchPage from './page/search/SearchPage'

const App: React.FC = () => {
  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route path='/login' element={<Login />} />
        <Route path='/sign-up' element={<Signup />} />
        <Route path='/sign-up/verify-otp' element={<VerifyOtp />} />
        <Route path='/create-profile' element={<CreateProfile />} />

        {/* Private routes */}
        <Route
          element={
            <AuthGuard>
              <PresenceProvider>
                <NotificationListener />
                <AuthenticatedLayout />
              </PresenceProvider>
            </AuthGuard>
          }
        >
          <Route index element={<Home />} />
          <Route path='posts' element={<Post />} />
          <Route path='messages' element={<MessagingPage />} />
          <Route path='friends' element={<Friends />} />
          <Route path='notifications' element={<Notifications />} />
          <Route path='trending' element={<Trending />} />
          <Route path='music' element={<Music />} />
          <Route path='bookmarks' element={<Bookmarks />} />
          <Route path='profile' element={<Profile />} />
          <Route path='profile/:userId' element={<Profile />} />
          <Route path='settings' element={<Settings />} />
          <Route path='/search' element={<SearchPage />} />
          <Route path='*' element={<Home />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
