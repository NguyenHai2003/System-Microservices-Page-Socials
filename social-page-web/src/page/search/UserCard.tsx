import React from 'react'
import { motion } from 'framer-motion'
import { UserSearchResult } from '~/types/search'

interface UserCardProps {
  user: UserSearchResult
}

const UserCard: React.FC<UserCardProps> = ({ user }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className='p-4 bg-white border border-pink-100 rounded-xl shadow-sm hover:shadow-md transition-all'
    >
      <div className='flex items-center gap-4'>
        <img src={user.avatar} alt={user.fullName} className='w-12 h-12 rounded-full border border-pink-200' />
        <div>
          <h3 className='font-semibold text-gray-800 mb-2'>{user.fullName}</h3>
          <p className='text-sm text-gray-500'>{user.address}</p>
        </div>
      </div>
    </motion.div>
  )
}

export default UserCard
