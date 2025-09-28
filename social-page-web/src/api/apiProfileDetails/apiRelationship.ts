import { AxiosError } from 'axios'
import { Relationship } from '~/types/profileDetails/relationship'
import { http } from '~/utils/http'

type UpdateRelationship = {
  accessToken: string
  request: Relationship
}

export const apiUpdateRelationship = async ({
  accessToken,
  request
}: UpdateRelationship): Promise<{ code: number; result: Relationship | null }> => {
  const mutation = `
        mutation($request: RelationshipRequest!) {
            updateRelationship(request: $request) {
                status
                partnerName
                startDate
                isPublic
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
      console.error('GraphQL errors:', JSON.stringify(response.data.errors, null, 2))
      return { code: 500, result: null }
    }

    return {
      code: 200,
      result: response.data.data.updateRelationship
    }
  } catch (error) {
    console.error('Error updating relationship:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

type DeleteRelationshipFieldProps = {
  accessToken: string
}
export const apiDeleteRelationshipField = async ({
  accessToken
}: DeleteRelationshipFieldProps): Promise<{ code: number; result: null }> => {
  const mutation = `
        mutation {
            deleteRelationship
        }
    `
  try {
    const response = await http.post(
      '/graphql',
      { query: mutation },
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
    console.error('Error deleting relationship field:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}
