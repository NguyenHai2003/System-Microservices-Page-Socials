import { http } from '~/utils/http'
import type { Post } from '~/types/post'
import type { ApiResponse } from '~/types/api'

// Tạo bài viết
export const apiCreatePost = async (data: any, token?: string): Promise<Post> => {
  try {
    const res = await http.post<ApiResponse<Post>>('/posts', data, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result
  } catch (error) {
    console.error('Create post failed:', error)
    throw new Error('Tạo bài viết thất bại. Vui lòng thử lại.')
  }
}

// Lấy tất cả bài viết của user
export const apiGetPosts = async (token?: string): Promise<Post[]> => {
  try {
    const res = await http.get<ApiResponse<Post[]>>('/posts', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result
  } catch (error) {
    console.error('Get posts failed:', error)
    throw new Error('Không thể lấy danh sách bài viết.')
  }
}

// Bảng tin cho user
export const getNewsfeed = async (token?: string): Promise<Post[]> => {
  try {
    const res = await http.get<ApiResponse<Post[]>>('/posts/new-feed', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result
  } catch (error) {
    console.error('Get newsfeed failed:', error)
    throw new Error('Không thể tải bảng tin.')
  }
}

// Lấy bài viết theo postId
export const getPostById = async (postId: number, token?: string): Promise<Post> => {
  try {
    const res = await http.get<ApiResponse<Post>>(`/posts/${postId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result
  } catch (error) {
    console.error(`Get post ${postId} failed:`, error)
    throw new Error('Không thể lấy bài viết.')
  }
}

// Chỉnh sửa bài viết
export const updatePost = async (postId: number, data: any, token?: string): Promise<Post> => {
  try {
    const res = await http.put<ApiResponse<Post>>(`/posts/${postId}`, data, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return res.data.result
  } catch (error) {
    console.error(`Update post ${postId} failed:`, error)
    throw new Error('Cập nhật bài viết thất bại.')
  }
}

// Xóa bài viết
export const deletePost = async (postId: number, token?: string): Promise<void> => {
  try {
    await http.delete<ApiResponse<void>>(`/posts/${postId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  } catch (error) {
    console.error(`Delete post ${postId} failed:`, error)
    throw new Error('Xoá bài viết thất bại.')
  }
}
