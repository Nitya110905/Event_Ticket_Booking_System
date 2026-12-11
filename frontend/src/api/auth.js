import client from './client'

export async function login(credentials) {
  const { data } = await client.post('/auth/login', credentials)
  return data
}

export async function register(details) {
  const { data } = await client.post('/auth/register', details)
  return data
}
