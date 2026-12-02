import { useEffect } from 'react'
import { ChevronLeft, ChevronRight, CircleCheck, Presentation, RotateCcw, X } from 'lucide-react'
import { useDemo } from '../context/DemoContext'
import { GUIDE_STEPS } from '../data/guideSteps'

/** Presenter bar for the ~2-minute guided demo. */
export function GuidedDemo() {
  const { guideOpen, setGuideOpen, guideStep, setGuideStep, setView, setModal, events, markEvent, resetDemo } = useDemo()
  const step = GUIDE_STEPS[guideStep]
  const done = events.has(step.doneWhen)

  // Move to the right tab and bring the target into view when the step changes.
  useEffect(() => {
    if (!guideOpen) return
    setView(step.view)
    setModal(step.modal)
    const t = window.setTimeout(() => {
      const el = document.getElementById(step.target)
      if (step.modal === 'none') el?.scrollIntoView({ behavior: 'smooth', block: step.target === 'feed' ? 'start' : 'center' })
      if (step.doneWhen === 'feed-opened' || step.doneWhen === 'post-found') markEvent(step.doneWhen)
    }, 120)
    return () => window.clearTimeout(t)
  }, [guideOpen, guideStep, step, setView, setModal, markEvent])

  if (!guideOpen) {
    return (
      <button
        type="button"
        onClick={() => setGuideOpen(true)}
        className="btn-primary fixed right-3 bottom-[68px] z-[70] rounded-full p-3 shadow-lift sm:right-6 sm:bottom-6 sm:px-4 sm:py-2.5"
        aria-label="Guided demo"
      >
        <Presentation className="size-4" aria-hidden /> <span className="hidden sm:inline">Guided demo</span>
      </button>
    )
  }

  const last = guideStep === GUIDE_STEPS.length - 1

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[70] border-t border-line bg-white/95 shadow-lift backdrop-blur sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[420px] sm:rounded-2xl sm:border"
      role="region"
      aria-label="Guided demo"
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-3">
        <p className="flex items-center gap-2 text-xs font-semibold text-brand">
          <Presentation className="size-4" aria-hidden /> Guided demo · Step {guideStep + 1} of {GUIDE_STEPS.length}
        </p>
        <div className="flex items-center">
          <button type="button" onClick={resetDemo} className="btn-ghost px-2 py-1.5 text-xs" title="Reset demo">
            <RotateCcw className="size-3.5" aria-hidden /> Reset demo
          </button>
          <button type="button" onClick={() => setGuideOpen(false)} className="btn-ghost p-1.5" aria-label="Close guided demo">
            <X className="size-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-1 px-4 pt-2" aria-hidden>
        {GUIDE_STEPS.map((s, i) => (
          <button
            key={s.title}
            type="button"
            tabIndex={-1}
            onClick={() => setGuideStep(i)}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              events.has(s.doneWhen) ? 'bg-ok' : i === guideStep ? 'bg-brand' : 'bg-line'
            }`}
          />
        ))}
      </div>

      <div className="px-4 pt-3 pb-2" aria-live="polite">
        <h2 className="flex items-center gap-2 text-[15px] font-bold">
          {step.title}
          {done && <CircleCheck className="size-4.5 text-ok" aria-label="completed" />}
        </h2>
        <p className="mt-1 text-sm text-ink">{step.instruction}</p>
        <p className="mt-2 border-l-2 border-sky pl-2.5 text-xs text-ink-soft italic">“{step.talkingPoint}”</p>
      </div>

      <div className="flex items-center justify-between gap-2 px-4 pt-1 pb-3">
        <button
          type="button"
          onClick={() => setGuideStep(Math.max(0, guideStep - 1))}
          disabled={guideStep === 0}
          className="btn-ghost px-3 py-2"
        >
          <ChevronLeft className="size-4" aria-hidden /> Back
        </button>
        {last ? (
          <button
            type="button"
            onClick={() => {
              resetDemo()
            }}
            className="btn-secondary px-4 py-2"
          >
            <RotateCcw className="size-4" aria-hidden /> Start over
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setGuideStep(guideStep + 1)}
            className={`btn-primary px-4 py-2 ${done ? 'animate-pulse-ring' : ''}`}
          >
            Next <ChevronRight className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </div>
  )
}
