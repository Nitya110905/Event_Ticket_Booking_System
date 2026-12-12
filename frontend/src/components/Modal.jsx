import { useEffect, useRef } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default function Modal({ title, onClose, children, size = 'max-w-md' }) {
  const panel = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const opener = document.activeElement
    document.body.style.overflow = 'hidden'
    panel.current?.focus()

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        closeRef.current()
        return
      }
      if (e.key !== 'Tab' || !panel.current) return
      const items = [...panel.current.querySelectorAll(FOCUSABLE)]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const outside = !panel.current.contains(document.activeElement) || document.activeElement === panel.current
      if (e.shiftKey && (document.activeElement === first || outside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (document.activeElement === last || outside)) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
      if (opener instanceof HTMLElement && document.contains(opener)) opener.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/45" onClick={onClose} />
      <div
        ref={panel}
        tabIndex={-1}
        className={`relative max-h-[92vh] w-full ${size} overflow-y-auto rounded-t-xl bg-paper p-6 shadow-[0_24px_60px_-20px_rgb(28_33_71/0.5)] focus:outline-none sm:rounded-xl sm:p-7`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-display text-[30px] font-extrabold uppercase leading-none">{title}</h2>
          <button onClick={onClose} className="-mr-2 -mt-1 rounded-md p-2 text-ink-soft hover:text-ink" aria-label="Close">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
