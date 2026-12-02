import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Eye, EyeOff, Hand } from 'lucide-react'

interface Props {
  modified: string
  original: string
  modifiedAlt: string
  originalAlt: string
  /** e.g. "Rainbow added to the sky" */
  changeSummary?: string
  /** Called the first time the original is revealed. */
  onReveal?: () => void
  /** DOM id for the interactive surface (used by the guided demo). */
  id?: string
  className?: string
  /** Hide the built-in toggle row (the parent must then offer its own toggle). */
  compact?: boolean
  /** Externally controlled "show original" (accessible toggle owned by the parent). */
  forceOriginal?: boolean
  /** Optional double-tap handler (e.g. like). */
  onDoubleTap?: () => void
}

/**
 * Press to Reveal — press and hold (mouse, touch or pen) to show the original;
 * release to return to the AI-modified version. Keyboard users can hold Space
 * or Enter, and an explicit toggle button is provided for anyone who cannot
 * perform a press-and-hold gesture.
 */
export function PressToReveal({
  modified,
  original,
  modifiedAlt,
  originalAlt,
  changeSummary,
  onReveal,
  id,
  className = '',
  compact = false,
  forceOriginal = false,
  onDoubleTap,
}: Props) {
  const [holding, setHolding] = useState(false)
  const [toggled, setToggled] = useState(false)
  const revealedOnce = useRef(false)
  const showOriginal = holding || toggled || forceOriginal
  const lastTap = useRef(0)

  useEffect(() => {
    if (showOriginal && !revealedOnce.current) {
      revealedOnce.current = true
      onReveal?.()
    }
  }, [showOriginal, onReveal])

  const start = useCallback(() => setHolding(true), [])
  const end = useCallback(() => setHolding(false), [])

  // Safety net: if the pointer is released outside the element, still end.
  useEffect(() => {
    if (!holding) return
    const stop = () => setHolding(false)
    window.addEventListener('pointerup', stop)
    window.addEventListener('touchend', stop)
    window.addEventListener('mouseup', stop)
    window.addEventListener('blur', stop)
    return () => {
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('touchend', stop)
      window.removeEventListener('mouseup', stop)
      window.removeEventListener('blur', stop)
    }
  }, [holding])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      start()
    }
  }
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      end()
    }
  }

  return (
    <div className={className}>
      <div
        id={id}
        role="img"
        tabIndex={0}
        aria-label={`${showOriginal ? originalAlt : modifiedAlt} Press and hold, or hold Space, to reveal the original image.`}
        data-testid="reveal-surface"
        data-state={showOriginal ? 'original' : 'modified'}
        className="no-callout group relative block w-full cursor-pointer overflow-hidden bg-mist outline-none select-none"
        style={{ touchAction: 'pan-y' }}
        // Pointer events cover mouse, touch and pen in modern browsers…
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return
          start()
        }}
        onPointerUp={() => {
          end()
          const now = Date.now()
          if (onDoubleTap && now - lastTap.current < 300) onDoubleTap()
          lastTap.current = now
        }}
        onPointerCancel={end}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') end()
        }}
        // …and explicit touch/mouse handlers keep it working on older engines.
        onTouchStart={start}
        onTouchEnd={end}
        onTouchCancel={end}
        onMouseDown={(e) => e.button === 0 && start()}
        onMouseUp={end}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={end}
      >
        {/* Both images are always in the DOM so the swap is instant. */}
        <img
          src={modified}
          alt=""
          draggable={false}
          className="block h-auto w-full"
          aria-hidden="true"
        />
        <img
          src={original}
          alt=""
          draggable={false}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-100 ${
            showOriginal ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* State badge */}
        <div className="pointer-events-none absolute top-3 left-3">
          {showOriginal ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-ok shadow-card">
              <Eye className="size-3.5" aria-hidden /> Original
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
              AI-modified version
            </span>
          )}
        </div>

        {/* Hint */}
        <div
          className={`pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur transition-opacity ${
            showOriginal ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <Hand className="size-3.5" aria-hidden /> Hold to reveal original
        </div>
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-brand-50/60 px-4 py-2.5">
          <p className="text-xs text-ink-soft">
            <span className="font-semibold text-ink">What changed:</span> {changeSummary ?? 'AI edits applied'}
          </p>
          <button
            type="button"
            onClick={() => setToggled((t) => !t)}
            aria-pressed={toggled}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand hover:bg-brand-100"
          >
            {toggled ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
            {toggled ? 'Show edited version' : 'Show original'}
          </button>
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {showOriginal ? 'Showing original image' : 'Showing AI-modified image'}
      </span>
    </div>
  )
}
