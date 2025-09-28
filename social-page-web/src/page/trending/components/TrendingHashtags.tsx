import { useEffect, useState } from 'react'
import { Hash, TrendingUp } from 'lucide-react'
import { getTopTrendingHashtags } from '~/api/apiHashtag'
import TrendingHashtag from '~/types/hashtag'
import { useAppSelector } from '~/hooks/redux'

const TrendingHashtags = () => {
  const [hashtags, setHashtags] = useState<TrendingHashtag[]>([])
  const [loading, setLoading] = useState(true)
  const { accessToken } = useAppSelector((state) => state.user)

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!accessToken) return
        const data = await getTopTrendingHashtags(accessToken)
        setHashtags(data)
      } catch (err) {
        console.error('Error fetching trending hashtags', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [accessToken])

  return (
    <div className='bg-white rounded-2xl p-6 shadow-sm border border-pink-100'>
      <h2 className='text-xl font-bold text-gray-900 mb-4 flex items-center gap-2'>
        <Hash className='w-5 h-5 text-orange-500' />
        Hashtags thịnh hành
      </h2>

      {loading ? (
        <div className='space-y-3 animate-pulse'>
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className='flex items-center justify-between p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100/50'
            >
              <div className='flex items-center gap-3'>
                <div className='w-8 h-8 bg-orange-200 rounded-lg' />
                <div className='space-y-1'>
                  <div className='h-4 w-24 bg-orange-200 rounded' />
                  <div className='h-3 w-16 bg-orange-100 rounded' />
                </div>
              </div>
              <div className='h-5 w-10 bg-green-100 rounded' />
            </div>
          ))}
        </div>
      ) : (
        <div className='space-y-3'>
          {hashtags.map((hashtag, index) => (
            <div
              key={hashtag.hashtag}
              className='flex items-center justify-between p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100/50 hover:shadow-md transition-shadow'
            >
              <div className='flex items-center gap-3'>
                <div className='w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center text-white font-bold text-sm'>
                  {index + 1}
                </div>
                <div>
                  <h3 className='font-semibold text-gray-900 text-lg'>{hashtag.hashtag}</h3>
                  <p className='text-gray-600 text-sm'>{hashtag.count.toLocaleString()} bài viết</p>
                </div>
              </div>
              <div className='text-right'>
                <span className='inline-flex items-center gap-1 bg-green-100 text-green-700 text-sm font-medium px-2 py-1 rounded-lg'>
                  <TrendingUp className='w-3 h-3' />
                  Top
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TrendingHashtags
