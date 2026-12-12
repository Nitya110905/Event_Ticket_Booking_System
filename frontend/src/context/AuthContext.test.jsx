import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act, waitFor } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext'
import * as authApi from '../api/auth'
import { loginAs } from '../test/utils'

vi.mock('../api/auth')

let auth
function Probe() {
  auth = useAuth()
  return <span>{auth.user?.email ?? 'guest'}</span>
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
    expect(authApi.me).not.toHaveBeenCalled()
  })

  it('stores the token and user after login', async () => {
    authApi.login.mockResolvedValue({ access: 'abc', user: { email: 'nitya@example.com', is_admin: true } })
    renderProvider()
    await act(() => auth.login({ email: 'nitya@example.com', password: 'secret' }))
    expect(screen.getByText('nitya@example.com')).toBeInTheDocument()
    expect(auth.isAdmin).toBe(true)
    expect(localStorage.getItem('tv_token')).toBe('abc')
  })

  it('stores the session returned by register', async () => {
    authApi.register.mockResolvedValue({ access: 'xyz', user: { email: 'sam@example.com', is_admin: false } })
    renderProvider()
    await act(() => auth.register({ email: 'sam@example.com', password: 'pass1234' }))
    expect(authApi.register).toHaveBeenCalledWith({ email: 'sam@example.com', password: 'pass1234' })
    expect(screen.getByText('sam@example.com')).toBeInTheDocument()
  })

  it('refreshes the saved user from the server on load', async () => {
    loginAs({ email: 'old@example.com', is_admin: false })
    authApi.me.mockResolvedValue({ email: 'old@example.com', is_admin: true })
    renderProvider()
    await waitFor(() => expect(auth.isAdmin).toBe(true))
    expect(JSON.parse(localStorage.getItem('tv_user')).is_admin).toBe(true)
  })

  it('keeps the saved user when the server cannot be reached', async () => {
    loginAs({ email: 'old@example.com', is_admin: false })
    authApi.me.mockRejectedValue(new Error('Network Error'))
    renderProvider()
    await waitFor(() => expect(authApi.me).toHaveBeenCalled())
    expect(screen.getByText('old@example.com')).toBeInTheDocument()
  })

  it('clears the session on logout', async () => {
    authApi.login.mockResolvedValue({ access: 'abc', user: { email: 'nitya@example.com' } })
    renderProvider()
    await act(() => auth.login({ email: 'nitya@example.com', password: 'secret' }))
    act(() => auth.logout())
    expect(screen.getByText('guest')).toBeInTheDocument()
    expect(localStorage.getItem('tv_token')).toBeNull()
  })
})
