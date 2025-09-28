import { useState, useEffect } from 'react'
import FriendRequests from './components/FriendRequests'
import FriendsList from './components/FriendsList'
import FriendSuggestions from './components/FriendSuggestions'
import FriendHeader from './components/FriendHeader'
import FriendSkeleton from '~/components/skeleton/FriendSkeleton'

export default function Friends() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsLoading(false)
    }, 1000) // mô phỏng delay 1.5s
    return () => clearTimeout(timeout)
  }, [])

  return (
    <div className='min-h-screen bg-gradient-to-br from-white via-blue-50 to-blue-50'>
      <FriendHeader />
      <div className='max-w-8xl mx-auto'>
        <div className='space-y-6'>
          {isLoading ? (
            <FriendSkeleton />
          ) : (
            <>
              <FriendSuggestions />
              <div className='grid md:grid-cols-2 gap-6'>
                <FriendRequests />
                <FriendsList />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
