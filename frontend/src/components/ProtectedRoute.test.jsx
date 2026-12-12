import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import { AuthProvider } from '../context/AuthContext'
import { loginAs } from '../test/utils'

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<p>login page</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<p>events page</p>} />
          </Route>
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin" element={<p>admin page</p>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  it('sends guests to login', () => {
    renderAt('/')
    expect(screen.getByText('login page')).toBeInTheDocument()
  })

  it('lets logged in users through', () => {
    loginAs()
    renderAt('/')
    expect(screen.getByText('events page')).toBeInTheDocument()
  })

  it('keeps regular users out of admin pages', () => {
    loginAs({ email: 'sam@example.com', is_admin: false })
    renderAt('/admin')
    expect(screen.getByText('events page')).toBeInTheDocument()
  })

  it('lets admins into admin pages', () => {
    loginAs({ email: 'boss@example.com', is_admin: true })
    renderAt('/admin')
    expect(screen.getByText('admin page')).toBeInTheDocument()
  })
})
