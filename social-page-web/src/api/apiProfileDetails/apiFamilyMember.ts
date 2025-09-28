import { AxiosError } from 'axios'
import { FamilyMember } from '~/types/profileDetails/familyMember'
import { http } from '~/utils/http'

// ===== CREATE =====
type AddFamilyMemberProps = {
  accessToken: string
  request: FamilyMember
}

export const apiAddFamilyMember = async ({
  accessToken,
  request
}: AddFamilyMemberProps): Promise<{ code: number; result: FamilyMember | null }> => {
  const mutation = `
    mutation($request: FamilyMemberRequest!) {
      addFamilyMember(request: $request) {
        userId
        relationship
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

    return { code: 200, result: response.data.data.addFamilyMember }
  } catch (error) {
    console.error('Error adding family member:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

// ===== UPDATE =====
type UpdateFamilyMemberProps = {
  accessToken: string
  index: number
  request: FamilyMember
}

export const apiUpdateFamilyMember = async ({
  accessToken,
  index,
  request
}: UpdateFamilyMemberProps): Promise<{ code: number; result: FamilyMember | null }> => {
  const mutation = `
    mutation($index: Int!, $request: FamilyMemberRequest!) {
      updateFamilyMember(index: $index, request: $request) {
        userId
        relationship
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

    return { code: 200, result: response.data.data.updateFamilyMember }
  } catch (error) {
    console.error('Error updating family member:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

// ===== DELETE =====
type DeleteFamilyMemberProps = {
  accessToken: string
  index: number
}

export const apiDeleteFamilyMember = async ({
  accessToken,
  index
}: DeleteFamilyMemberProps): Promise<{ code: number; result: boolean }> => {
  const mutation = `
    mutation($index: Int!) {
      deleteFamilyMember(index: $index)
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

    return { code: 200, result: response.data.data.deleteFamilyMember }
  } catch (error) {
    console.error('Error deleting family member:', (error as AxiosError).message)
    return { code: 500, result: false }
  }
}
