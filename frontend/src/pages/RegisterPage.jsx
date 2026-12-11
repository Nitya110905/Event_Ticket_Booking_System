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
      toast.success('Account created. Enjoy the show!')
      navigate('/', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create your account'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute.">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="username" className="label">Username</label>
          <input id="username" name="username" className="input" value={form.username} onChange={handleChange} autoFocus />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" className="input" value={form.email} onChange={handleChange} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="label">Password</label>
            <input id="password" name="password" type="password" className="input" value={form.password} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="confirm" className="label">Confirm</label>
            <input id="confirm" name="confirm" type="password" className="input" value={form.confirm} onChange={handleChange} />
          </div>
        </div>
        {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign up'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-violet-300 hover:text-violet-200">
          Log in
        </Link>
      </p>
    </AuthShell>
  )
}
