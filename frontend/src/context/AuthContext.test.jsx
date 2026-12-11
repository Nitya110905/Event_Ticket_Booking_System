import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext'
import * as authApi from '../api/auth'

vi.mock('../api/auth')

let auth
function Probe() {
  auth = useAuth()
  return <span>{auth.user?.username ?? 'guest'}</span>
}

const renderProvider = () =>
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  )

describe('AuthProvider', () => {
  beforeEach(() => vi.resetAllMocks())

  it('starts as a guest', () => {
    renderProvider()
    expect(screen.getByText('guest')).toBeInTheDocument()
    expect(auth.isAuthenticated).toBe(false)
  })

  it('stores the token and user after login', async () => {
    authApi.login.mockResolvedValue({ access: 'abc', user: { username: 'nitya', is_admin: true } })
    renderProvider()
    await act(() => auth.login({ username: 'nitya', password: 'secret' }))
    expect(screen.getByText('nitya')).toBeInTheDocument()
    expect(auth.isAdmin).toBe(true)
    expect(localStorage.getItem('tv_token')).toBe('abc')
  })

  it('logs in after register when no token is returned', async () => {
    authApi.register.mockResolvedValue({ id: 1, username: 'sam' })
    authApi.login.mockResolvedValue({ access: 'xyz', user: { username: 'sam' } })
    renderProvider()
    await act(() => auth.register({ username: 'sam', email: 's@x.com', password: 'pass1234' }))
    expect(authApi.login).toHaveBeenCalledWith({ username: 'sam', password: 'pass1234' })
    expect(screen.getByText('sam')).toBeInTheDocument()
  })

  it('clears the session on logout', async () => {
    authApi.login.mockResolvedValue({ access: 'abc', user: { username: 'nitya' } })
    renderProvider()
    await act(() => auth.login({ username: 'nitya', password: 'secret' }))
    act(() => auth.logout())
    expect(screen.getByText('guest')).toBeInTheDocument()
    expect(localStorage.getItem('tv_token')).toBeNull()
  })
})
