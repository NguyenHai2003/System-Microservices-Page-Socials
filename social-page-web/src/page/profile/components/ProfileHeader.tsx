import React, { useState, useEffect } from 'react'
import {
  MapPin,
  Calendar,
  Camera,
  MoreHorizontal,
  MessageSquare,
  UserPlus,
  UserX,
  Clock,
  UserCheck,
  Ban
} from 'lucide-react'

import { useAppSelector } from '~/hooks/redux'
import { checkFriendRequestStatus, removeFriend, sendFriendRequest } from '~/api/apiFriend'
import { blockUser } from '~/api/apiBlockUser'
interface ProfileHeaderProps {
  profileData?: any
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({ profileData }) => {
  const { accessToken, userData } = useAppSelector((state) => state.user)
  const currentUserId = userData?.userId
  const isSelf = profileData?.userId === currentUserId

  const [friendStatus, setFriendStatus] = useState<'NONE' | 'PENDING' | 'ACCEPTED' | 'REJECTED'>('NONE')
  const [showMenu, setShowMenu] = useState(false)

  // Fetch trạng thái khi vào profile
  useEffect(() => {
    const fetchStatus = async () => {
      if (!currentUserId || !profileData?.userId) return
      try {
        const res = await checkFriendRequestStatus(currentUserId, profileData.userId, accessToken || '')
        setFriendStatus(res.status)
      } catch (err) {
        console.error('Lỗi khi lấy trạng thái bạn bè:', err)
      }
    }
    fetchStatus()
  }, [currentUserId, profileData?.userId, accessToken])

  const handleAddFriend = async () => {
    try {
      if (!currentUserId || !profileData?.userId) return
      await sendFriendRequest(currentUserId, profileData.userId, accessToken || '')
      setFriendStatus('PENDING')
    } catch (error) {
      console.error('Gửi lời mời kết bạn thất bại:', error)
    }
  }

  // const handleCancelRequest = async () => {
  //   try {
  //     if (!currentUserId || !profileData?.userId) return
  //     await cancelFriendRequest(currentUserId, profileData.userId, accessToken || '')
  //     setFriendStatus('NONE')
  //   } catch (error) {
  //     console.error('Hủy lời mời kết bạn thất bại:', error)
  //   }
  // }

  const handleRemoveFriend = async () => {
    try {
      if (!currentUserId || !profileData?.userId) return
      await removeFriend(currentUserId, profileData.userId, accessToken || '')
      setFriendStatus('NONE')
      setShowMenu(false)
    } catch (error) {
      console.error('Hủy kết bạn thất bại:', error)
    }
  }

  const handleBlockUser = async () => {
    try {
      if (!currentUserId || !profileData?.userId) return
      await blockUser(currentUserId, profileData.userId, accessToken || '')
      setShowMenu(false)
    } catch (error) {
      console.error('Chặn người dùng thất bại:', error)
    }
  }

  const createdAt = profileData?.createdAt || userData?.createdAt
  let formattedDate = ''
  if (createdAt) {
    const [day, month, year] = createdAt.split('/').map(Number)
    const dateObj = new Date(year, month - 1, day)
    formattedDate = dateObj.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })
  }

  return (
    <div className='bg-gray-50 py-8'>
      <div className='max-w-4xl mx-auto px-4'>
        <div className='bg-white rounded-2xl shadow-lg p-6'>
          <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-6'>
            {/* Avatar & Info */}
            <div className='flex flex-col md:flex-row md:items-center gap-6'>
              <div className='relative'>
                <img
                  src={profileData?.profile?.avatarUrl || userData?.avatarUrl}
                  alt='Profile'
                  className='w-32 h-32 rounded-full object-cover border-4 border-white shadow-md'
                />
                {isSelf && (
                  <button className='absolute bottom-0 right-0 p-2 bg-white rounded-full shadow hover:bg-gray-100 transition'>
                    <Camera className='w-4 h-4 text-gray-600' />
                  </button>
                )}
              </div>

              <div>
                <h1 className='text-2xl font-bold text-gray-900'>
                  {profileData?.profile?.fullName || userData?.fullName}
                </h1>
                <p className='text-gray-600 mt-1'>8.2K người theo dõi • 1.2K đang theo dõi</p>
                <p className='text-gray-700 mt-2 text-sm max-w-md'>
                  {profileData?.profile?.bio || 'Chưa có mô tả cá nhân.'}
                </p>
              </div>
            </div>
            {/* Actions */}
            {!isSelf && (
              <div className='relative flex items-center gap-3'>
                {friendStatus === 'NONE' || friendStatus === 'REJECTED' ? (
                  <button
                    onClick={handleAddFriend}
                    className='flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm bg-pink-500 text-white hover:bg-pink-600 transition'
                  >
                    <UserPlus className='w-4 h-4' />
                    Kết bạn
                  </button>
                ) : friendStatus === 'PENDING' ? (
                  <button className='flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm bg-yellow-400 text-white hover:bg-yellow-500 transition'>
                    <Clock className='w-4 h-4' />
                    Đang chờ xác nhận
                  </button>
                ) : friendStatus === 'ACCEPTED' ? (
                  <div className='relative'>
                    <button
                      onClick={() => setShowMenu((prev) => !prev)}
                      className='flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm bg-gray-200 text-gray-800 hover:bg-gray-300 transition'
                    >
                      <UserCheck className='w-4 h-4' />
                      Bạn bè
                    </button>
                    {showMenu && (
                      <div className='absolute mt-2 bg-white border rounded-lg shadow-md w-44 z-10'>
                        <button
                          onClick={handleRemoveFriend}
                          className='flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100'
                        >
                          <UserX className='w-4 h-4' />
                          Hủy kết bạn
                        </button>
                        <button
                          onClick={handleBlockUser}
                          className='flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-100'
                        >
                          <Ban className='w-4 h-4' />
                          Chặn
                        </button>
                      </div>
                    )}
                  </div>
                ) : null}

                <button className='flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm bg-pink-200 hover:bg-pink-300 transition'>
                  <MessageSquare className='w-4 h-4 text-gray-700' />
                  Nhắn tin
                </button>
                <button className='p-2 rounded-lg bg-gray-200 hover:bg-gray-300 transition'>
                  <MoreHorizontal className='w-4 h-4 text-gray-700' />
                </button>
              </div>
            )}
          </div>

          {/* Extra Info */}
          <div className='mt-6 flex flex-wrap gap-4 text-sm text-gray-600'>
            <div className='flex items-center gap-2'>
              <MapPin className='w-4 h-4' />
              <span>{profileData?.profile?.address || userData?.address}</span>
            </div>
            <div className='flex items-center gap-2'>
              <Calendar className='w-4 h-4' />
              <span>Tham gia từ {formattedDate}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileHeader
