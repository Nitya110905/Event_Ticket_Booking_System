import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ToastContext = createContext(null)

const styles = {
  success: 'bg-ink text-paper',
  error: 'bg-stamp text-white',
  info: 'bg-ink text-paper',
}

const MAX_VISIBLE = 3

let nextId = 1

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    (message, type = 'info') => {
      const id = nextId++
      setToasts((current) => [...current, { id, message, type }].slice(-MAX_VISIBLE))
      setTimeout(() => dismiss(id), 4000)
    },
    [dismiss],
  )

  const value = useMemo(
    () => ({
      success: (message) => notify(message, 'success'),
      error: (message) => notify(message, 'error'),
      info: (message) => notify(message, 'info'),
    }),
    [notify],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex flex-col items-center gap-2 px-4 sm:items-start sm:pl-8">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex w-full max-w-sm items-start justify-between gap-4 rounded-md px-4 py-3 text-[15px] shadow-lg ${styles[toast.type]}`}
          >
            <span>{toast.message}</span>
            <button onClick={() => dismiss(toast.id)} className="text-sm underline opacity-80 hover:opacity-100" aria-label="Dismiss">
              Hide
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider')
  return context
}
