import axios from "axios"
import CryptoJS from "crypto-js"

const BASE_URL = 'https://api-COUNTRY_CODE.libreview.io/llu'

const getBaseUrl = (countryCode: string): string => {
  return BASE_URL.replace('COUNTRY_CODE', countryCode)
}

type LoginAttemptRequest = {
  country: string
  username: string
  password: string
}

type GetGeneralRequest = {
  token: string
  country: string
  accountId: string
}

export type LoginResponse = {
  token: string
  userId: string
  accountId: string
}

function getAccountIdHash(userId: string): string {
  return CryptoJS.SHA256(userId).toString(CryptoJS.enc.Hex)
}

const buildAuthHeaders = (token: string, accountId: string) => {
  return {
    "product": "llu.android",
    "version": "4.16",
    "Pragma": "no-cache",
    "Cache-Control": "no-cache",
    "Authorization": `Bearer ${token}`,
    "Account-Id": accountId,
  }
}

export async function getAuthToken(request: LoginAttemptRequest): Promise<LoginResponse|null> {
  try {
    const response = await axios({
      method: 'post',
      baseURL: getBaseUrl(request.country),
      url: '/auth/login',
      data: {
        email: request.username,
        password: request.password,
      },
      headers: {
        "product": "llu.android",
        "version": "4.16",
        "Pragma": "no-cache",
        "Cache-Control": "no-cache",
      }
    })

    const token = response.data?.data?.authTicket?.token
    const userId = response.data?.data?.user?.id
    if (token && userId) {
      const accountId = getAccountIdHash(userId)
      return { token, userId, accountId }
    }
  } catch (error) {
    console.log("Unable to get the token: ", error)
  }

  return null
}

export async function getCGMData(request: GetGeneralRequest): Promise<any|null> {
  try {
    const baseURL = getBaseUrl(request.country)
    const headers = buildAuthHeaders(request.token, request.accountId)

    const connResponse = await axios({
      method: 'get',
      baseURL,
      headers,
      url: '/connections',
    })

    const patientId = connResponse.data?.data[0]?.patientId

    if (!patientId) {
      console.log("Unable to get the patient id")
      return null
    }

    const graphResponse = await axios({
      method: 'get',
      baseURL,
      headers,
      url: `/connections/${patientId}/graph`,
    })

    console.log(graphResponse?.data?.data)

    return graphResponse?.data?.data?.connection
  } catch (error) {
    console.log("Unable to get the CGM data: ", error)
  }

  return null
}

export async function getConnection(request: GetGeneralRequest): Promise<any|null> {
  try {
    const baseURL = getBaseUrl(request.country)
    const headers = buildAuthHeaders(request.token, request.accountId)

    const response = await axios({
      method: 'get',
      baseURL,
      headers,
      url: '/connections',
    })

    return response?.data?.data[0]
  } catch (error) {
    console.log("Unable to get the connection: ", error)
  }

  return null
}

