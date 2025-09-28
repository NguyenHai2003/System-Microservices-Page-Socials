import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MenuItem } from '../../constance/menu'

interface SidebarMenuItemProps {
  item: MenuItem
}

const SidebarMenuItem: React.FC<SidebarMenuItemProps> = ({ item }) => {
  const location = useLocation()
  const isActive = location.pathname === item.path
  const Icon = item.icon

  return (
    <Link
      to={item.path}
      className={`
        w-full flex items-center space-x-3 px-5 py-3.5 rounded-xl transition-all duration-200 mx-2 my-1
        ${
          isActive
            ? 'bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-300 shadow-md'
            : 'hover:bg-pink-50 border-2 border-transparent hover:border-pink-200'
        }
      `}
    >
      <Icon size={22} className={isActive ? 'text-pink-600' : 'text-gray-500'} />
      <span
        className={`flex-1 text-left font-semibold ${
          isActive ? 'text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-700' : 'text-gray-600'
        }`}
      >
        {item.label}
      </span>
      {item.badge && (
        <span className='bg-gradient-to-r from-pink-400 to-rose-500 text-white text-xs px-2.5 py-1 rounded-full min-w-[26px] text-center font-bold shadow-sm'>
          {item.badge > 99 ? '99+' : item.badge}
        </span>
      )}
    </Link>
  )
}

export default SidebarMenuItem
