import React, { useState } from 'react'
import { Heart, Star, Sparkles } from 'lucide-react'
import {
  Home as HomeIcon,
  FileTextIcon,
  MessageSquareIcon,
  Users,
  Bell,
  Bookmark,
  Settings,
  User,
  TrendingUp,
  Music
} from 'lucide-react'
import SidebarHeader from './SidebarHeader'
import SidebarMenu from './SidebarMenu'
import SidebarUserProfile from './SidebarUserProfile'
import { Outlet } from 'react-router-dom'
import { MenuItem } from '../../constance/menu'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const Sidebar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)

  const menuItems: MenuItem[] = [
    { id: 'home', icon: HomeIcon, label: 'Trang chủ', badge: null, path: '/' },
    { id: 'post', icon: FileTextIcon, label: 'Bài viết', badge: null, path: '/posts' },
    { id: 'message', icon: MessageSquareIcon, label: 'Tin nhắn', badge: null, path: '/messages' },
    { id: 'friends', icon: Users, label: 'Bạn bè', badge: 12, path: '/friends' },
    { id: 'notifications', icon: Bell, label: 'Thông báo', badge: 23, path: '/notifications' },
    { id: 'trending', icon: TrendingUp, label: 'Thịnh hành', badge: null, path: '/trending' },
    { id: 'music', icon: Music, label: 'Âm nhạc', badge: null, path: '/music' },
    { id: 'bookmarks', icon: Bookmark, label: 'Đã lưu', badge: null, path: '/bookmarks' },
    { id: 'profile', icon: User, label: 'Trang cá nhân', badge: null, path: '/profile' },
    { id: 'settings', icon: Settings, label: 'Cài đặt', badge: null, path: '/settings' }
  ]

  return (
    <div className='min-h-screen bg-white flex flex-col md:flex-row'>
      {/* Background Animation */}
      <div className='fixed inset-0 overflow-hidden pointer-events-none z-0'>
        <div className='absolute -top-20 -left-20 w-96 h-96 bg-gradient-to-br from-pink-200 to-rose-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse'></div>
        <div className='absolute -bottom-20 -right-20 w-96 h-96 bg-gradient-to-tr from-pink-300 to-rose-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000'></div>
      </div>

      {/* Floating Icons */}
      <div className='fixed inset-0 pointer-events-none z-0'>
        <Heart className='absolute top-20 left-1/3 text-rose-400 opacity-30 animate-bounce' size={24} />
        <Star className='absolute top-40 left-2/3 text-pink-500 opacity-30 animate-pulse' size={20} />
        <Sparkles className='absolute bottom-40 left-1/2 text-rose-500 opacity-30 animate-spin' size={22} />
      </div>

      {/* Sidebar */}
      <div
        className={`relative z-10 flex flex-col bg-white/95 backdrop-blur-sm border-r border-pink-200 shadow-lg
          transition-all duration-300 ease-out
          ${isExpanded ? 'w-64' : 'w-16'}
        `}
      >
        {/* Toggle button */}
        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          className='absolute -right-3 top-4 z-20 bg-white border border-pink-300 rounded-full p-1 shadow hover:bg-pink-50 transition'
        >
          {isExpanded ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
        <div className='absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-pink-400 to-rose-500'></div>

        {/* Sidebar Header */}
        <div className={`overflow-hidden transition-all duration-500 ${isExpanded ? 'max-h-40' : 'max-h-0'}`}>
          <SidebarHeader searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        </div>

        {/* Menu */}
        <div className='flex-1 overflow-y-auto overflow-x-hidden py-2'>
          <SidebarMenu menuItems={menuItems} isExpanded={isExpanded} />
        </div>

        {/* Profile footer */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <SidebarUserProfile />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content */}
      <div className='flex-1 p-8 relative'>
        <div className='bg-white/95 rounded-3xl shadow-xl border border-pink-100 p-8 h-full flex flex-col'>
          <div className='flex-1'>
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
