// TabButton Component
interface TabButtonProps {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  count: number
}

const TabButton: React.FC<TabButtonProps> = ({ active, onClick, icon, label, count }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
      active
        ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg'
        : 'bg-white/80 text-gray-600 hover:bg-white/90 hover:text-gray-800'
    }`}
  >
    {icon}
    <span>{label}</span>
    <span
      className={`px-2 py-1 rounded-full text-xs ${active ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}`}
    >
      {count}
    </span>
  </button>
)

export default TabButton
