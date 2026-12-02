import { useEffect } from 'react'
import { ChevronLeft, ChevronRight, CircleCheck, Presentation, RotateCcw, X } from 'lucide-react'
import { GUIDE } from '../data/guide'
import { useStore } from '../state/store'

/** Scroll an element into view inside the phone without moving the page. */
export function revealInPhone(id: string, block: 'start' | 'center' = 'center') {
  const el = document.getElementById(id)
  if (!el) return
  const box = el.closest('#phone-scroll') as HTMLElement | null
  if (!box) {
    el.scrollIntoView({ behavior: 'smooth', block })
    return
  }
  const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
  const offset = block === 'start' ? 0 : Math.max(0, (box.clientHeight - el.clientHeight) / 2)
  box.scrollTo({ top: Math.max(0, top - offset), behavior: 'smooth' })
}

/** Applies each presentation step (perspective, screen, scenario…). */
export function usePresenterSteps() {
  const s = useStore()
  const { guideOpen, guideStep } = s
  const step = GUIDE[guideStep]
  useEffect(() => {
    if (!guideOpen) return
    s.setPerspective(step.perspective, false)
    s.setSection(step.section)
    if (step.scenario) s.loadScenario(step.scenario)
    if (step.selectPost) s.selectPost(step.selectPost)
    if (step.ensureAttempt) {
      if (s.shield !== 'active') s.setShield('active')
      if (!s.attempts.some((a) => a.status === 'awaiting')) s.simulateAttempt()
    }
    const t = window.setTimeout(() => {
      if (step.target) revealInPhone(step.target, step.target === 'feed-top' ? 'start' : 'center')
    }, 350)
    return () => window.clearTimeout(t)
    // Only when the step changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guideOpen, guideStep, s.resetKey])
}

/** Presentation mode: Next / Previous / Restart for the 2–3 minute demo. */
export function Presenter({ inline = false }: { inline?: boolean }) {
  const s = useStore()
  const { guideOpen, setGuideOpen, guideStep, setGuideStep, events } = s
  const step = GUIDE[guideStep]
  const done = step.doneWhen ? events.has(step.doneWhen) : true
  if (!guideOpen) return null
  const last = guideStep === GUIDE.length - 1

  return (
    <div
      className={
        inline
          ? 'rounded-2xl border-2 border-brand bg-white shadow-lift'
          : 'fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/95 backdrop-blur-sm'
      }
      role="region"
      aria-label="Presentation mode"
    >
      <div className={`flex gap-4 px-4 py-3 ${inline ? 'flex-col' : 'items-start'}`}>
        {inline && (
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-brand uppercase">
            <Presentation className="size-4" /> Presentation · step {guideStep + 1} of {GUIDE.length}
          </p>
        )}
        <div className="min-w-0 flex-1" aria-live="polite">
          <p className="flex items-center gap-2 text-sm font-semibold">
            {!inline && <span>{guideStep + 1}/{GUIDE.length} ·</span>} {step.title}
            {step.doneWhen && done && <CircleCheck className="size-4 text-ok" aria-label="done" />}
          </p>
          <p className="mt-0.5 text-[13px] leading-snug text-ink-soft">{step.say}</p>
          <div className="mt-2 flex gap-1" aria-hidden>
            {GUIDE.map((g, i) => (
              <span key={g.title} className={`h-1 flex-1 rounded-full ${i < guideStep ? 'bg-sky' : i === guideStep ? 'bg-brand' : 'bg-line'}`} />
            ))}
          </div>
        </div>
        <div className={`flex shrink-0 gap-2 ${inline ? 'items-center justify-between' : 'flex-col items-end'}`}>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setGuideStep(Math.max(0, guideStep - 1))} disabled={guideStep === 0} className="btn-secondary px-3 py-2" aria-label="Previous step">
              <ChevronLeft className="size-4" /> <span className="hidden sm:inline">Previous</span>
            </button>
            {last ? (
              <button type="button" onClick={() => s.resetDemo()} className="btn-primary px-3 py-2">
                <RotateCcw className="size-4" /> Restart demo
              </button>
            ) : (
              <button type="button" onClick={() => setGuideStep(guideStep + 1)} className={`btn-primary px-3 py-2 ${done ? '' : 'opacity-90'}`} aria-label="Next step">
                <span className="hidden sm:inline">Next</span> <ChevronRight className="size-4" />
              </button>
            )}
          </div>
          <div className="flex gap-1">
            <button type="button" onClick={() => s.resetDemo()} className="btn-ghost px-2 py-1 text-xs">
              <RotateCcw className="size-3.5" /> Restart demo
            </button>
            <button type="button" onClick={() => setGuideOpen(false)} className="btn-ghost p-1" aria-label="Exit presentation mode">
              <X className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function PresentationButton({ compact = false }: { compact?: boolean }) {
  const { guideOpen, setGuideOpen, setGuideStep } = useStore()
  return (
    <button
      type="button"
      onClick={() => {
        if (!guideOpen) setGuideStep(0)
        setGuideOpen(!guideOpen)
      }}
      aria-pressed={guideOpen}
      className={guideOpen ? 'btn-secondary py-2' : 'btn-primary py-2'}
    >
      <Presentation className="size-4" /> {compact ? null : guideOpen ? 'Exit presentation' : 'Presentation mode'}
    </button>
  )
}
