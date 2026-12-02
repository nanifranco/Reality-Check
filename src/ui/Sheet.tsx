import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

/**
 * Bottom sheet that lives *inside* the phone (portal to #phone-root), so the
 * demo always looks like a real app on a phone.
 */
export function Sheet({ open, onClose, title, children, id }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; id?: string }) {
  const [root, setRoot] = useState<HTMLElement | null>(null)
  useEffect(() => setRoot(document.getElementById('phone-root')), [open])
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open || !root) return null
  return createPortal(
    <div className="absolute inset-0 z-40 flex flex-col justify-end" role="dialog" aria-modal="true" id={id}>
      <button type="button" aria-label="Close" className="absolute inset-0 animate-fade-in bg-ink/40" onClick={onClose} />
      <div className="relative flex max-h-[88%] animate-slide-up flex-col rounded-t-3xl bg-white shadow-lift">
        <div className="mx-auto mt-2 h-1 w-9 rounded-full bg-line" />
        <div className="flex items-center justify-between px-5 pt-2 pb-3">
          <h2 className="text-[15px] font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className="-mr-2 grid size-9 place-items-center rounded-full hover:bg-mist" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pb-6">{children}</div>
      </div>
    </div>,
    root,
  )
}
