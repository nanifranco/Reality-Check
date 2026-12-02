import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useDemo } from '../context/DemoContext'

interface Props {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  /** Tailwind max-width class for desktop. */
  width?: string
  /** Optional element on the right of the header (e.g. "Share"). */
  action?: ReactNode
  /** Optional element on the left of the header (e.g. back arrow). */
  leading?: ReactNode
  id?: string
}

/** Centered dialog on desktop, bottom sheet on mobile — like a social app. */
export function Modal({ open, onClose, title, children, width = 'sm:max-w-md', action, leading, id }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  // Leave room for the presenter panel on large screens so it never covers the dialog.
  const { guideOpen } = useDemo()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div className={`fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6 ${guideOpen ? 'lg:pr-[468px]' : ''}`} role="dialog" aria-modal="true">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 animate-fade-in bg-black/60" />
      <div
        id={id}
        ref={panel}
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full animate-slide-up flex-col overflow-hidden rounded-t-3xl bg-white shadow-lift outline-none sm:rounded-2xl ${width}`}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line sm:hidden" aria-hidden />
        <div className="grid grid-cols-[48px_1fr_auto] items-center border-b border-line px-2 py-2.5">
          <div>{leading}</div>
          <h2 className="text-center text-[15px] font-semibold">{title}</h2>
          <div className="flex min-w-12 justify-end">
            {action ?? (
              <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-mist" aria-label="Close">
                <X className="size-5" />
              </button>
            )}
          </div>
        </div>
        <div className="overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
