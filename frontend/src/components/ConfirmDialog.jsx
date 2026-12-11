import Modal from './Modal'

export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Keep it', danger = false, busy = false, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-[15px] text-ink-soft">{message}</p>
      <div className="mt-7 flex justify-end gap-3">
        <button className="button-line" onClick={onClose} disabled={busy}>
          {cancelLabel}
        </button>
        <button className={danger ? 'button-stamp' : 'button-ink'} onClick={onConfirm} disabled={busy}>
          {busy ? 'Working on it...' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
