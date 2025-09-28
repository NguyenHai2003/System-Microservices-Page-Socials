import { ApiResponse } from '~/types/api'
import { http } from '~/utils/http'

export const getAllProvinces = async (token?: string): Promise<string[]> => {
  const res = await http.get<ApiResponse<string[]>>('/address/list', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  return res.data.result
}
