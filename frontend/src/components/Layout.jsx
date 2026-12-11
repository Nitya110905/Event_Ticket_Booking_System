import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 pt-10 sm:px-8">
        <Outlet />
      </main>
      <footer className="border-t border-ink/15">
        <div className="mx-auto max-w-6xl px-5 py-6 text-sm text-ink-faint sm:px-8">Bookings can be cancelled from My bookings until the event starts.</div>
      </footer>
    </div>
  )
}
