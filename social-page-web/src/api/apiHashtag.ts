// src/api/apiHashtag.ts

import { ApiResponse } from '~/types/api'
import TrendingHashtag from '~/types/hashtag'
import { http } from '~/utils/http'

export const searchHashtags = async (prefix: string, token?: string): Promise<string[]> => {
  const res = await http.get<ApiResponse<string[]>>('/posts/hashtag', {
    params: { prefix },
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  return res.data.result
}

export const getTopTrendingHashtags = async (token?: string): Promise<TrendingHashtag[]> => {
  const res = await http.get<ApiResponse<TrendingHashtag[]>>('/posts/hashtag/top-trending', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  return res.data.result
}
