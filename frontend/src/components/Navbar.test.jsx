import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Navbar from './Navbar'
import { loginAs, renderWithProviders } from '../test/utils'

describe('Navbar', () => {
  it('shows login and sign up for guests', () => {
    renderWithProviders(<Navbar />)
    expect(screen.getAllByRole('link', { name: /log in/i }).length).toBeGreaterThan(0)
    expect(screen.queryByText('My bookings')).not.toBeInTheDocument()
  })

  it('shows the manage link only for admins', () => {
    loginAs({ email: 'boss@example.com', is_admin: true })
    renderWithProviders(<Navbar />)
    expect(screen.getByText('Manage events')).toBeInTheDocument()
    expect(screen.getByText('Admin')).toBeInTheDocument()
  })

  it('hides the manage link from regular users', () => {
    loginAs({ email: 'sam@example.com' })
    renderWithProviders(<Navbar />)
    expect(screen.getByText('My bookings')).toBeInTheDocument()
    expect(screen.queryByText('Manage events')).not.toBeInTheDocument()
  })

  it('logs out', async () => {
    loginAs({ email: 'sam@example.com' })
    renderWithProviders(<Navbar />)
    await userEvent.click(screen.getByRole('button', { name: /^log out$/i }))
    expect(localStorage.getItem('tv_token')).toBeNull()
  })
})
