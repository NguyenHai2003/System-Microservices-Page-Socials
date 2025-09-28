import { AxiosError } from 'axios'
import { Work } from '~/types/profileDetails/work'
import { http } from '~/utils/http'

// ===== CREATE =====
type AddWorkProps = {
  accessToken: string
  request: Work
}

export const apiAddWork = async ({
  accessToken,
  request
}: AddWorkProps): Promise<{ code: number; result: Work | null }> => {
  const mutation = `
    mutation($request: WorkRequest!) {
      addWork(request: $request) {
        company
        position
        startDate
        endDate
        description
        isPublic
      }
    }
  `

  try {
    const response = await http.post(
      '/graphql',
      { query: mutation, variables: { request } },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    )

    if (response.data.errors) {
      console.error('GraphQL errors:', response.data.errors)
      return { code: 500, result: null }
    }

    return { code: 200, result: response.data.data.addWork }
  } catch (error) {
    console.error('Error adding work:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

// ===== UPDATE =====
type UpdateWorkProps = {
  accessToken: string
  index: number
  request: Work
}

export const apiUpdateWork = async ({
  accessToken,
  index,
  request
}: UpdateWorkProps): Promise<{ code: number; result: Work | null }> => {
  const mutation = `
    mutation($index: Int!, $request: WorkRequest!) {
      updateWork(index: $index, request: $request) {
        company
        position
        startDate
        endDate
        description
        isPublic
      }
    }
  `

  try {
    const response = await http.post(
      '/graphql',
      { query: mutation, variables: { index, request } },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    )

    if (response.data.errors) {
      console.error('GraphQL errors:', response.data.errors)
      return { code: 500, result: null }
    }

    return { code: 200, result: response.data.data.updateWork }
  } catch (error) {
    console.error('Error updating work:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

// ===== DELETE =====
type DeleteWorkProps = {
  accessToken: string
  index: number
}

export const apiDeleteWork = async ({
  accessToken,
  index
}: DeleteWorkProps): Promise<{ code: number; result: boolean }> => {
  const mutation = `
    mutation($index: Int!) {
      deleteWork(index: $index)
    }
  `

  try {
    const response = await http.post(
      '/graphql',
      { query: mutation, variables: { index } },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    )

    if (response.data.errors) {
      console.error('GraphQL errors:', response.data.errors)
      return { code: 500, result: false }
    }

    return { code: 200, result: response.data.data.deleteWork }
  } catch (error) {
    console.error('Error deleting work:', (error as AxiosError).message)
    return { code: 500, result: false }
  }
}
