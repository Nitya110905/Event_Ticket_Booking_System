import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import { EXPIRED_KEY } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getErrorMessage } from '../utils/format'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [expired] = useState(() => sessionStorage.getItem(EXPIRED_KEY) === '1')

  useEffect(() => sessionStorage.removeItem(EXPIRED_KEY), [])

  if (isAuthenticated) return <Navigate to="/" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ email: form.email.trim().toLowerCase(), password: form.password })
      toast.success('Logged in')
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Log in" subtitle="Log in to book seats and see your bookings.">
      {expired && (
        <p role="status" className="mb-4 rounded-md bg-white/70 px-3 py-2 text-sm font-medium text-ink">
          Your session ended. Log in again to carry on.
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" className="field" value={form.email} onChange={handleChange} required autoFocus />
        </div>
        <div>
          <label htmlFor="password" className="field-label">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" className="field" value={form.password} onChange={handleChange} required />
        </div>
        {error && <p className="rounded-md bg-white/70 px-3 py-2 text-sm font-medium text-stamp">{error}</p>}
        <button type="submit" className="button-ink w-full" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="mt-5 text-sm text-ink-soft">
        No account yet?{' '}
        <Link to="/register" className="font-semibold text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}
