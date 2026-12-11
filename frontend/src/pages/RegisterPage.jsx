import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getErrorMessage } from '../utils/format'

function validate(form) {
  if (form.username.trim().length < 3) return 'Username must be at least 3 characters'
  if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Enter a valid email address'
  if (form.password.length < 8) return 'Password must be at least 8 characters'
  if (form.password !== form.confirm) return 'Passwords do not match'
  return ''
}

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to="/" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const problem = validate(form)
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    setLoading(true)
    try {
      await register({ username: form.username.trim(), email: form.email.trim(), password: form.password })
      toast.success('Signed up and logged in')
      navigate('/', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create your account'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Sign up" subtitle="You need an account to book seats.">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="username" className="field-label">Username</label>
          <input id="username" name="username" autoComplete="username" className="field" value={form.username} onChange={handleChange} autoFocus />
        </div>
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" className="field" value={form.email} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="password" className="field-label">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" className="field" value={form.password} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="confirm" className="field-label">Repeat password</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" className="field" value={form.confirm} onChange={handleChange} />
        </div>
        {error && <p className="rounded-md bg-white/70 px-3 py-2 text-sm font-medium text-stamp">{error}</p>}
        <button type="submit" className="button-ink w-full" disabled={loading}>
          {loading ? 'Signing up...' : 'Sign up'}
        </button>
      </form>
      <p className="mt-6 text-sm text-ink-soft">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-ink underline underline-offset-4">
          Log in
        </Link>
      </p>
    </AuthShell>
  )
}
