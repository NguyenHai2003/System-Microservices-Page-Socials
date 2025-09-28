import { http } from '~/utils/http'
import { SearchResult, SearchType } from '~/types/search'

export const apiSearch = async (
  query: string,
  type: SearchType = SearchType.ALL,
  limit: number = 10,
  offset: number = 0,
  token?: string
): Promise<SearchResult> => {
  try {
    const response = await http.get<SearchResult>('/search', {
      params: { query, type, limit, offset },
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
    return response.data
  } catch (error) {
    return Promise.reject(error)
  }
}
