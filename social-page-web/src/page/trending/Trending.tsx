import { useState } from 'react'
import TrendingFilters from './components/TrendingFilters'
import TrendingHashtags from './components/TrendingHashtags'
import TrendingHeader from './components/TrendingHeader'
// import TrendingPosts from './components/TrendingPosts'
import TrendingStats from './components/TrendingStats'

// Component chính
export default function Trending() {
  const [activeFilter, setActiveFilter] = useState('all')

  const renderContent = () => {
    switch (activeFilter) {
      case 'hashtags':
        return <TrendingHashtags />
      // case 'posts':
      //   return <TrendingPosts />
      default:
        return (
          <div className='grid lg:grid-cols-3 gap-6'>
            <div className='lg:col-span-2'>{/* <TrendingPosts /> */}</div>
            <div>
              <TrendingHashtags />
            </div>
          </div>
        )
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 p-4'>
      <div className='max-w-6xl mx-auto'>
        <TrendingHeader />
        <TrendingStats />
        <TrendingFilters activeFilter={activeFilter} onFilterChange={setActiveFilter} />
        {renderContent()}
      </div>
    </div>
  )
}
