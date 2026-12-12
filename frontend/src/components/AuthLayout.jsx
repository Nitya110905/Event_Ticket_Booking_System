import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

export default function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-4 sm:px-8 sm:py-6">
        <div className="w-full">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
