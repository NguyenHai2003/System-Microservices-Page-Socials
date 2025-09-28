import { useState, useEffect } from 'react'
import { useParams, useLocation } from 'react-router-dom'
import ProfileHeader from './components/ProfileHeader'
import ProfileStats from './components/ProfileStats'
import ProfileContent from './components/ProfileContent'
import ProfileTabs from './components/ProfileTabs'
import { useAppSelector } from '~/hooks/redux'
import { apiGetPublicProfileDetails } from '~/api/apiProfileDetails/apiProfileDetails'
import { apiIsFriend } from '~/api/apiFriend'

const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState('posts')
  const { userId: paramUserId } = useParams<{ userId: string }>()
  const location = useLocation()
  const { userData, accessToken } = useAppSelector((state) => state.user)

  const [profileData, setProfileData] = useState<any>(location.state || null)
  const [isFriend, setIsFriend] = useState(false)

  const currentUserId = userData?.userId

  useEffect(() => {
    const userIdToFetch = paramUserId || currentUserId

    if (userIdToFetch && accessToken) {
      // 1. Lấy thông tin profile (nếu chưa có)
      if (!profileData) {
        apiGetPublicProfileDetails({
          accessToken,
          userId: userIdToFetch
        })
          .then((res) => {
            if (res.code === 200 && res.result) {
              setProfileData(res.result)
            }
          })
          .catch((err) => console.error(err))
      }

      // 2. Luôn gọi API check bạn bè
      if (currentUserId && userIdToFetch) {
        apiIsFriend(currentUserId, userIdToFetch, accessToken)
          .then((result) => {
            setIsFriend(result)
          })
          .catch((err) => console.error(err))
      }
    }
  }, [paramUserId, profileData, currentUserId, userData, accessToken])

  return (
    <div className='min-h-screen bg-gray-50'>
      <ProfileHeader isFriend={isFriend} setIsFriend={setIsFriend} profileData={profileData} />

      <div className='max-w-7xl mx-auto px-4 py-6 space-y-6'>
        {/* Profile Stats - moved to top */}
        <div className='bg-white rounded-lg border p-4'>
          <ProfileStats profileData={profileData} />
        </div>

        {/* Main Content */}
        <div className='bg-white rounded-xl shadow-sm p-6'>
          <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} />
          <div className='mt-6'>
            <ProfileContent activeTab={activeTab} profileData={profileData} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
