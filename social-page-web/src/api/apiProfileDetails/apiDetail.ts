import { AxiosError } from 'axios'
import { Detail } from '~/types/profileDetails/detail'
import { http } from '~/utils/http'

type UpdateDetailProps = {
  accessToken: string
  request: Detail
}

export const apiUpdateDetail = async ({
  accessToken,
  request
}: UpdateDetailProps): Promise<{ code: number; result: Detail | null }> => {
  const mutation = `
        mutation($request: DetailRequest!) {
            updateDetail(request: $request) {
                quote {
                    value
                    isPublic
                }
                nickname {
                    value
                    isPublic
                }
                bloodType {
                    value
                    isPublic
                }
                religion {
                    value
                    isPublic
                }
                languages {
                    value
                    isPublic
                }
            }
        }
    `
  try {
    const response = await http.post(
      '/graphql',
      {
        query: mutation,
        variables: {
          request
        }
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    )

    if (response.data.errors) {
      console.error('GraphQL errors:', response.data.errors)
      return { code: 500, result: null }
    }

    return {
      code: 200,
      result: response.data.data.updateContact
    }
  } catch (error) {
    console.error('Error updating contact details:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

type DeleteDetailFieldProps = {
  accessToken: string
  fieldName: string
}

export const apiDeleteDetailField = async ({
  accessToken,
  fieldName
}: DeleteDetailFieldProps): Promise<{ code: number; result: null }> => {
  const mutation = `
        mutation($fieldName: String!) {
            deleteDetailField(fieldName: $fieldName) 
        }
    `
  try {
    const response = await http.post(
      '/graphql',
      {
        query: mutation,
        variables: {
          fieldName
        }
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    )

    if (response.data.errors) {
      console.error('GraphQL errors:', response.data.errors)
      return { code: 500, result: null }
    }

    return {
      code: 200,
      result: null
    }
  } catch (error) {
    console.error('Error deleting detail field:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}
