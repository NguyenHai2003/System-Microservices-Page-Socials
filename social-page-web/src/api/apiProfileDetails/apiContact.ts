import { AxiosError } from 'axios'
import { Contact } from '~/types/profileDetails/contact'
import { http } from '~/utils/http'

type UpdateContactProps = {
  accessToken: string
  request: Contact
}

export const apiUpdateContact = async ({
  accessToken,
  request
}: UpdateContactProps): Promise<{ code: number; result: Contact | null }> => {
  const mutation = `
      mutation($request: ContactRequest!) {
        updateContact(request: $request) {
          email { value isPublic }
          website { value isPublic }
          socialLinks {
            key
            value { value isPublic }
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
    console.error('Error updating contact:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

type DeleteContactFieldProps = {
  accessToken: string
  fieldName: string
  socialKey?: string
}

export const apiDeleteContactField = async ({
  accessToken,
  fieldName,
  socialKey
}: DeleteContactFieldProps): Promise<{ code: number; result: null }> => {
  const mutation = `
    mutation($fieldName: String!, $socialKey: String) {
      deleteContactField(fieldName: $fieldName, socialKey: $socialKey)
    }
  `

  try {
    const response = await http.post(
      '/graphql',
      {
        query: mutation,
        variables: {
          fieldName,
          socialKey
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
    console.error('Error deleting contact field:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}
