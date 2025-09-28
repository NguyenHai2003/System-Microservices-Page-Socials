import { AxiosError } from 'axios'
import { ProfileDetails } from '~/types/profileDetails/profileDetails'
import { http } from '~/utils/http'

type GetProfileDetailsProps = {
  accessToken: string
}

type GetPublicProfileDetailsProps = {
  accessToken: string
  userId: string
}

type CreateDefaultProfileDetails = {
  accessToken: string
  input: {
    profileDetailsId: string
    userId: string
    createdAt: string
    updatedAt: string
  }
}

export const apiCreateOrUpdateProfile = async ({
  accessToken,
  input
}: CreateDefaultProfileDetails): Promise<{ code: number; result: ProfileDetails | null }> => {
  const mutation = `
    mutation($input: ProfileInput!) {
      createOrUpdateProfile(input: $input) {
        profileDetailsId
        userId
        createdAt
        updatedAt
      }
    }
  `

  try {
    const response = await http.post(
      '/graphql',
      {
        query: mutation,
        variables: {
          input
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
      result: response.data.data.createOrUpdateProfile
    }
  } catch (error) {
    console.error('Error creating/updating profile details:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

export const apiGetOwnProfileDetails = async ({
  accessToken
}: GetProfileDetailsProps): Promise<{ code: number; result: ProfileDetails | null }> => {
  const query = `
    query {
      getProfileDetails {
        profileDetailsId
        userId
        profile {
          fullName
          dateOfBirth
          address
          phone
          avatarUrl
          gender
        }
        education {
          schoolName
          major
          startYear
          endYear
          graduate
          description
          isPublic
        }
        work {
          company
          position
          startDate
          endDate
          description
          isPublic
        }
        contact {
          email {
            value
            isPublic
          }
          website {
            value
            isPublic
          }
          socialLinks {
            key
            value {
              value
              isPublic
            }
          }
        }
        relationship {
          status
          partnerName
          startDate
          isPublic
        }
        detail {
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
        familyMembers {
          userId
          relationship
          isPublic
        }
        createdAt
        updatedAt
      }
    }
  `

  try {
    const response = await http.post('/graphql', { query }, { headers: { Authorization: `Bearer ${accessToken}` } })

    if (response.data.errors) {
      console.error('GraphQL errors:', response.data.errors)
      return { code: 500, result: null }
    }

    return { code: 200, result: response.data.data.getProfileDetails }
  } catch (error) {
    console.error('Error fetching own profile details:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}

export const apiGetPublicProfileDetails = async ({
  accessToken,
  userId
}: GetPublicProfileDetailsProps): Promise<{ code: number; result: ProfileDetails | null }> => {
  const query = `
    query($userId: String!) {
      getPublicProfileDetails(userId: $userId) {
        profileDetailsId
        userId
        profile {
          fullName
          dateOfBirth
          address
          phone
          avatarUrl
          gender
        }
        education {
          schoolName
          major
          startYear
          endYear
          graduate
          description
          isPublic
        }
        work {
          company
          position
          startDate
          endDate
          description
          isPublic
        }
        contact {
          email {
            value
            isPublic
          }
          website {
            value
            isPublic
          }
          socialLinks {
            key
            value {
              value
              isPublic
            }
          }
        }
        relationship {
          status
          partnerName
          startDate
          isPublic
        }
        detail {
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
        familyMembers {
          userId
          relationship
          isPublic
        }
        createdAt
        updatedAt
      }
    }
  `

  try {
    const response = await http.post(
      '/graphql',
      { query, variables: { userId } },
      { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} }
    )

    if (response.data.errors) {
      console.error('GraphQL errors:', response.data.errors)
      return { code: 500, result: null }
    }

    return { code: 200, result: response.data.data.getPublicProfileDetails }
  } catch (error) {
    console.error('Error fetching public profile details:', (error as AxiosError).message)
    return { code: 500, result: null }
  }
}
