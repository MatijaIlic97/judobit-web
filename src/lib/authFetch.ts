import { getSession } from "./session";

export interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
}


export const authFetch = async (url: string | URL, options: FetchOptions = {}) => {
  const session = await getSession()

  if (!session) throw new Error('No session found')

  const isFormData = options.body instanceof FormData

  return fetch(url, {
    ...options,
    headers: {
      ...(!isFormData && { 'Content-Type': 'application/json' }),
      ...options.headers,
      Authorization: `Bearer ${session.accessToken}`,  // ✅ just use the token, no refresh here
    },
  })
}