import { AxiosError } from 'axios'
import { Education } from '~/types/profileDetails/education'
import { http } from '~/utils/http'

type AddEducationProps = {
  accessToken: string
  request: Education
}

export const apiAddEducation = async ({
  accessToken,
  request
}: AddEducationProps): Promise<{ code: number; result: Education | null }> => {
  const mutation = `
    mutation($request: EducationRequest!) {
      addEducation(request: $request) {
        schoolName
        major
        startYear
        endYear
        graduate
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

    return { code: 200, result: response.data.data.addEducation }
  } catch (error) {
    console.error('Error adding education:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

type UpdateEducationProps = {
  accessToken: string
  index: number
  request: Education
}

export const apiUpdateEducation = async ({
  accessToken,
  index,
  request
}: UpdateEducationProps): Promise<{ code: number; result: Education | null }> => {
  const mutation = `
    mutation($index: Int!, $request: EducationRequest!) {
      updateEducation(index: $index, request: $request) {
        schoolName
        major
        startYear
        endYear
        graduate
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

    return { code: 200, result: response.data.data.updateEducation }
  } catch (error) {
    console.error('Error updating education:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

type DeleteEducationProps = {
  accessToken: string
  index: number
}

export const apiDeleteEducation = async ({
  accessToken,
  index
}: DeleteEducationProps): Promise<{ code: number; result: boolean }> => {
  const mutation = `
    mutation($index: Int!) {
      deleteEducation(index: $index)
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

    return { code: 200, result: response.data.data.deleteEducation }
  } catch (error) {
    console.error('Error deleting education:', (error as AxiosError).message)
    return { code: 500, result: false }
  }
}
