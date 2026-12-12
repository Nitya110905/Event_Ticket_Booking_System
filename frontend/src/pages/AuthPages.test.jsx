import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from './LoginPage'
import RegisterPage from './RegisterPage'
import * as authApi from '../api/auth'
import { renderWithProviders } from '../test/utils'

vi.mock('../api/auth')

describe('LoginPage', () => {
  beforeEach(() => vi.resetAllMocks())

  it('sends the email and password to the api', async () => {
    authApi.login.mockResolvedValue({ access: 't', user: { email: 'nitya@example.com' } })
    renderWithProviders(<LoginPage />)
    await userEvent.type(screen.getByLabelText(/email/i), 'Nitya@Example.com ')
    await userEvent.type(screen.getByLabelText(/password/i), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(authApi.login).toHaveBeenCalledWith({ email: 'nitya@example.com', password: 'secret123' })
  })

  it('shows the server error on bad credentials', async () => {
    authApi.login.mockRejectedValue({ response: { status: 401, data: { detail: 'Invalid email or password.' } } })
    renderWithProviders(<LoginPage />)
    await userEvent.type(screen.getByLabelText(/email/i), 'nitya@example.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument()
  })

  it('explains when the last session ran out', () => {
    sessionStorage.setItem('tv_session_expired', '1')
    renderWithProviders(<LoginPage />)
    expect(screen.getByText(/your session ended/i)).toBeInTheDocument()
    expect(sessionStorage.getItem('tv_session_expired')).toBeNull()
  })
})

describe('RegisterPage', () => {
  beforeEach(() => vi.resetAllMocks())

  const fill = async ({ email = 'sam@mail.com', password = 'password1', confirm = 'password1' }) => {
    if (email) await userEvent.type(screen.getByLabelText(/email/i), email)
    await userEvent.type(screen.getByLabelText(/^password$/i), password)
    await userEvent.type(screen.getByLabelText(/repeat password/i), confirm)
    await userEvent.click(screen.getByRole('button', { name: /sign up/i }))
  }

  it('asks for a valid email', async () => {
    renderWithProviders(<RegisterPage />)
    await fill({ email: 'not-an-email' })
    expect(screen.getByText(/valid email/i)).toBeInTheDocument()
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('blocks mismatched passwords', async () => {
    renderWithProviders(<RegisterPage />)
    await fill({ confirm: 'different1' })
    expect(screen.getByText(/do not match/i)).toBeInTheDocument()
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('blocks short passwords', async () => {
    renderWithProviders(<RegisterPage />)
    await fill({ password: 'short', confirm: 'short' })
    expect(screen.getByText(/at least 8/i)).toBeInTheDocument()
  })

  it('registers a valid user', async () => {
    authApi.register.mockResolvedValue({ access: 't', user: { email: 'sam@mail.com' } })
    renderWithProviders(<RegisterPage />)
    await fill({})
    expect(authApi.register).toHaveBeenCalledWith({ email: 'sam@mail.com', password: 'password1' })
  })

  it('shows why the server refused the account', async () => {
    authApi.register.mockRejectedValue({
      response: { status: 400, data: { detail: 'An account with this email already exists.' } },
    })
    renderWithProviders(<RegisterPage />)
    await fill({})
    expect(await screen.findByText('An account with this email already exists.')).toBeInTheDocument()
  })
})
