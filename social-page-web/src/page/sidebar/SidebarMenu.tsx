import { Link, useLocation } from 'react-router-dom'
import { MenuItem } from '~/constance/menu'
import { motion } from 'framer-motion'

interface SidebarMenuProps {
  menuItems: MenuItem[]
  isExpanded: boolean
}

const SidebarMenu: React.FC<SidebarMenuProps> = ({ menuItems, isExpanded }) => {
  const location = useLocation()

  return (
    <nav className='flex flex-col space-y-1 px-2'>
      {menuItems.map((item) => {
        const isActive = location.pathname === item.path
        const Icon = item.icon

        return (
          <Link
            key={item.id}
            to={item.path}
            className={`
              flex items-center gap-3 rounded-xl p-3 relative overflow-hidden
              transition-all duration-200 ease-out
              ${isExpanded ? 'justify-start' : 'justify-center'}
              ${
                isActive
                  ? 'bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-300 shadow-md'
                  : 'hover:bg-pink-50 border-2 border-transparent hover:border-pink-200'
              }
            `}
          >
            <div className='relative'>
              <Icon
                className={`
                  min-w-[24px] transition-all
                  ${isActive ? 'text-pink-600' : 'text-gray-600'}
                  ${isExpanded ? 'text-xl' : 'text-2xl'}
                `}
              />
              {/* Badge cho icon khi thu gọn */}
              {item.badge && !isExpanded && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className='absolute -top-2 -right-2 bg-rose-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center'
                >
                  {item.badge > 9 ? '9+' : item.badge}
                </motion.span>
              )}
            </div>

            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{
                opacity: isExpanded ? 1 : 0,
                x: isExpanded ? 0 : -10,
                width: isExpanded ? 'auto' : 0
              }}
              transition={{ duration: 0.2 }}
              className={`
                truncate whitespace-nowrap font-medium
                ${isActive ? 'text-pink-600' : 'text-gray-700'}
              `}
            >
              {item.label}
            </motion.span>

            {/* Badge khi mở rộng */}
            {item.badge && isExpanded && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className='ml-auto bg-gradient-to-r from-pink-400 to-rose-500 text-white text-xs px-2 py-0.5 rounded-full'
              >
                {item.badge > 99 ? '99+' : item.badge}
              </motion.span>
            )}

            <span className='absolute inset-0 bg-gradient-to-r from-pink-100 to-rose-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200 -z-10'></span>
          </Link>
        )
      })}
    </nav>
  )
}

export default SidebarMenu
