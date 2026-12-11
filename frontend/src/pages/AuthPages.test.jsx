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

  it('sends the credentials to the api', async () => {
    authApi.login.mockResolvedValue({ access: 't', user: { username: 'nitya' } })
    renderWithProviders(<LoginPage />)
    await userEvent.type(screen.getByLabelText(/username/i), 'nitya')
    await userEvent.type(screen.getByLabelText(/password/i), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(authApi.login).toHaveBeenCalledWith({ username: 'nitya', password: 'secret123' })
  })

  it('shows the server error on bad credentials', async () => {
    authApi.login.mockRejectedValue({ response: { status: 400, data: { detail: 'Invalid credentials' } } })
    renderWithProviders(<LoginPage />)
    await userEvent.type(screen.getByLabelText(/username/i), 'nitya')
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument()
  })
})

describe('RegisterPage', () => {
  beforeEach(() => vi.resetAllMocks())

  const fill = async ({ username = 'sam', email = 'sam@mail.com', password = 'password1', confirm = 'password1' }) => {
    await userEvent.type(screen.getByLabelText(/username/i), username)
    await userEvent.type(screen.getByLabelText(/email/i), email)
    await userEvent.type(screen.getByLabelText(/^password$/i), password)
    await userEvent.type(screen.getByLabelText(/repeat password/i), confirm)
    await userEvent.click(screen.getByRole('button', { name: /sign up/i }))
  }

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
    authApi.register.mockResolvedValue({ access: 't', user: { username: 'sam' } })
    renderWithProviders(<RegisterPage />)
    await fill({})
    expect(authApi.register).toHaveBeenCalledWith({ username: 'sam', email: 'sam@mail.com', password: 'password1' })
  })
})
