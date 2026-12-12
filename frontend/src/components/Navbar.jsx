import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

const linkClass = ({ isActive }) =>
  `py-1 text-[15px] font-medium underline-offset-[10px] transition-colors ${
    isActive ? 'text-ink underline decoration-2' : 'text-ink-soft hover:text-ink'
  }`

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const close = () => setOpen(false)

  const handleLogout = () => {
    logout()
    close()
    navigate('/login')
  }

  const links = isAuthenticated && (
    <>
      <NavLink to="/" end className={linkClass} onClick={close}>
        What's on
      </NavLink>
      <NavLink to="/bookings" className={linkClass} onClick={close}>
        My bookings
      </NavLink>
      {isAdmin && (
        <NavLink to="/admin" className={linkClass} onClick={close}>
          Manage events
        </NavLink>
      )}
    </>
  )

  return (
    <header className="border-b border-ink/15 bg-paper">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
        <Link to="/" aria-label="Front Row home">
          <Logo />
        </Link>

        <div className="hidden flex-1 items-center gap-7 pl-6 md:flex">{links}</div>

        <div className="hidden items-center gap-6 md:flex">
          {isAuthenticated ? (
            <>
              <span className="flex min-w-0 items-center gap-2 text-[15px]">
                <span className="max-w-[14rem] truncate" title={user.email}>{user.email}</span>
                {isAdmin && <span className="rounded border border-ink/30 px-1.5 text-xs font-medium text-ink-soft">Admin</span>}
              </span>
              <button onClick={handleLogout} className="text-[15px] font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <NavLink to="/register" className={linkClass}>
                Sign up
              </NavLink>
            </>
          )}
        </div>

        <button
          className="-mr-2 rounded-md p-2 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="flex flex-col gap-3 border-t border-ink/15 px-5 py-4 md:hidden">
          {links}
          {isAuthenticated ? (
            <button onClick={handleLogout} className="button-line mt-2">
              Log out of {user.email}
            </button>
          ) : (
            <div className="mt-1 grid grid-cols-2 gap-3">
              <Link to="/login" className="button-line" onClick={close}>
                Log in
              </Link>
              <Link to="/register" className="button-line" onClick={close}>
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
