import { describe, it, expect } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { ToastProvider, useToast } from './ToastContext'

let toast
function Probe() {
  toast = useToast()
  return null
}

describe('ToastProvider', () => {
  it('shows at most three messages at once', () => {
    render(
      <ToastProvider>
        <Probe />
      </ToastProvider>,
    )
    act(() => {
      ;['one', 'two', 'three', 'four'].forEach((text) => toast.info(text))
    })
    expect(screen.getAllByRole('status')).toHaveLength(3)
    expect(screen.queryByText('one')).not.toBeInTheDocument()
    expect(screen.getByText('four')).toBeInTheDocument()
  })
})
