import { useState } from 'react'
import {
  Ban,
  CircleCheck,
  Clock3,
  EyeOff,
  Gavel,
  Loader2,
  MessageSquareWarning,
  Scale,
  ShieldCheck,
  Theater,
} from 'lucide-react'
import { useDemo } from '../context/DemoContext'
import {
  DECISION_TEXT,
  moderate,
  SCENARIOS,
  signalsFromText,
  type ModerationResult,
  type ModerationScenario,
} from '../services/moderationService'
import type { AppealStatus, ModerationDecision } from '../types'
import { LogoMark } from './Logo'
import { SimulatedTag } from './ProvenanceLabel'

const DECISION_STYLE: Record<ModerationDecision, { cls: string; Icon: typeof Ban }> = {
  approved: { cls: 'border-ok/30 bg-ok-50 text-ok', Icon: CircleCheck },
  blocked: { cls: 'border-danger/30 bg-danger-50 text-danger', Icon: Ban },
  review: { cls: 'border-amber-300 bg-warn-50 text-warn', Icon: Clock3 },
}

const CATEGORY_TEXT: Record<string, string> = {
  impersonation: 'Impersonation',
  'financial-scam': 'Financial scam',
  'identity-theft': 'Identity theft',
  'non-consensual-intimate': 'Non-consensual intimate imagery',
}

function ResultView({ result }: { result: ModerationResult }) {
  const { cls, Icon } = DECISION_STYLE[result.decision]
  return (
    <div className={`animate-slide-up rounded-xl border p-3.5 ${cls}`} role="status">
      <p className="flex items-center gap-2 text-sm font-bold">
        <Icon className="size-4.5 shrink-0" aria-hidden /> {DECISION_TEXT[result.decision]}
      </p>
      <p className="mt-1 text-xs font-semibold text-ink">{result.policy}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {result.categories
          .filter((c) => c !== 'none')
          .map((c) => (
            <span key={c} className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-ink">
              {CATEGORY_TEXT[c]}
            </span>
          ))}
      </div>
      <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-ink">
        {result.reasons.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  )
}

function Appeal({ scenario }: { scenario: ModerationScenario }) {
  const [status, setStatus] = useState<AppealStatus>('none')
  const [reason, setReason] = useState('')
  const [open, setOpen] = useState(false)

  const submit = () => {
    setStatus('submitted')
    window.setTimeout(() => setStatus('under-review'), 900)
    window.setTimeout(() => setStatus(scenario.appealOutcome), 2400)
  }

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-secondary w-full py-2 text-xs">
        <Gavel className="size-4" aria-hidden /> Appeal this decision
      </button>
    )

  if (status === 'none')
    return (
      <div className="animate-slide-up space-y-2 rounded-xl border border-line bg-mist/60 p-3">
        <label htmlFor={`appeal-${scenario.id}`} className="text-xs font-semibold">
          Why is this decision wrong?
        </label>
        <textarea
          id={`appeal-${scenario.id}`}
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. This is satire / I have the person's consent / This is my own likeness"
          className="w-full resize-none rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand"
        />
        <div className="flex gap-2">
          <button type="button" onClick={submit} className="btn-primary flex-1 py-2 text-xs">
            Submit appeal
          </button>
          <button type="button" onClick={() => setOpen(false)} className="btn-ghost py-2 text-xs">
            Cancel
          </button>
        </div>
        <p className="text-[11px] text-ink-soft">Appeals are decided by an independent reviewer, not the original system.</p>
      </div>
    )

  const steps: { s: AppealStatus; label: string }[] = [
    { s: 'submitted', label: 'Appeal submitted' },
    { s: 'under-review', label: 'Independent reviewer assigned' },
  ]
  const order: AppealStatus[] = ['submitted', 'under-review', 'upheld']
  const idx = status === 'overturned' ? 2 : order.indexOf(status)
  return (
    <div className="animate-slide-up rounded-xl border border-line p-3" aria-live="polite">
      <p className="flex items-center gap-1.5 text-xs font-semibold">
        <Scale className="size-4 text-brand" /> Appeal <SimulatedTag />
      </p>
      <ol className="mt-2 space-y-1.5 text-xs">
        {steps.map((st, i) => (
          <li key={st.s} className="flex items-center gap-2">
            {idx > i ? (
              <CircleCheck className="size-4 text-ok" />
            ) : idx === i ? (
              <Loader2 className="size-4 animate-spin text-brand" />
            ) : (
              <span className="size-4 rounded-full border border-line" />
            )}
            {st.label}
          </li>
        ))}
      </ol>
      {(status === 'upheld' || status === 'overturned') && (
        <div
          className={`mt-2.5 rounded-lg px-3 py-2 text-xs ${
            status === 'overturned' ? 'bg-ok-50 text-ok' : 'bg-mist text-ink'
          }`}
        >
          <p className="font-bold">{status === 'overturned' ? 'Decision overturned — post approved' : 'Original decision upheld'}</p>
          <p className="mt-0.5 text-ink">{scenario.appealNote}</p>
        </div>
      )}
    </div>
  )
}

function ScenarioCard({ scenario, highlight }: { scenario: ModerationScenario; highlight?: boolean }) {
  const { markEvent } = useDemo()
  const [state, setState] = useState<'idle' | 'running' | 'done'>('idle')
  const [result, setResult] = useState<ModerationResult | null>(null)
  const withheld = scenario.id === 'ncii'

  const run = () => {
    setState('running')
    window.setTimeout(() => {
      const r = moderate(scenario.signals)
      setResult(r)
      setState('done')
      if (r.decision === 'blocked') markEvent('harm-blocked')
    }, 1100)
  }

  return (
    <article
      id={`scenario-${scenario.id}`}
      className={`card flex flex-col p-4 ${highlight ? 'guide-target' : ''}`}
      aria-labelledby={`sc-${scenario.id}`}
    >
      <p className="text-[11px] font-semibold tracking-wide text-ink-soft uppercase">{scenario.kind}</p>
      <h3 id={`sc-${scenario.id}`} className="mt-1 text-[15px] font-bold">
        {scenario.title}
      </h3>
      <p className="mt-1.5 text-sm text-ink-soft">{scenario.description}</p>

      <div className="mt-3 rounded-xl border border-line bg-mist/60 p-3">
        {withheld ? (
          <p className="flex items-center gap-2 text-xs font-medium text-ink-soft">
            <EyeOff className="size-4" aria-hidden /> Content withheld — text description only
          </p>
        ) : (
          <p className="text-sm">
            <span className="text-xs font-semibold text-ink-soft">Caption: </span>“{scenario.caption}”
          </p>
        )}
      </div>

      <div className="mt-auto space-y-2.5 pt-4">
        {state !== 'done' && (
          <button type="button" onClick={run} disabled={state === 'running'} className="btn-primary w-full py-2 text-xs">
            {state === 'running' ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
            {state === 'running' ? 'Checking before publication…' : 'Run pre-publication check'}
          </button>
        )}
        {result && <ResultView result={result} />}
        {result?.appealable && <Appeal scenario={scenario} />}
      </div>
    </article>
  )
}

function FreeTextCheck() {
  const [text, setText] = useState('')
  const [result, setResult] = useState<ModerationResult | null>(null)
  return (
    <section className="card p-5" aria-labelledby="free-title">
      <div className="flex flex-wrap items-center gap-2">
        <MessageSquareWarning className="size-5 text-brand" aria-hidden />
        <h3 id="free-title" className="text-sm font-bold">
          Try your own caption
        </h3>
        <SimulatedTag>Keyword heuristics</SimulatedTag>
      </div>
      <p className="mt-1 text-xs text-ink-soft">
        Imagine this caption is attached to an AI-generated image. A few keyword rules stand in for real classifiers.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setResult(null)
          }}
          placeholder="e.g. Official bank notice: verify your account password here"
          className="flex-1 rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-100"
          aria-label="Caption to check"
        />
        <button
          type="button"
          disabled={!text.trim()}
          onClick={() => setResult(moderate(signalsFromText(text)))}
          className="btn-primary"
        >
          Check
        </button>
      </div>
      {result && (
        <div className="mt-3">
          <ResultView result={result} />
        </div>
      )}
    </section>
  )
}

export function SafetyCenter({ highlightId }: { highlightId?: string | null }) {
  return (
    <div className="space-y-5">
      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-7" />
            <div>
              <h2 className="text-base font-bold">Harmful content prevention</h2>
              <p className="text-xs text-ink-soft">Checked before distribution — not after victims report it</p>
            </div>
          </div>
          <SimulatedTag>Simulated moderation</SimulatedTag>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { Icon: CircleCheck, t: 'Approved', d: 'Published with its provenance label.', c: 'text-ok' },
            { Icon: Ban, t: 'Blocked', d: 'Clear violation: fraud, impersonation, identity theft, NCII.', c: 'text-danger' },
            { Icon: Clock3, t: 'Pending review', d: 'Uncertain cases go to trained humans.', c: 'text-warn' },
          ].map(({ Icon, t, d, c }) => (
            <div key={t} className="rounded-xl bg-mist p-3">
              <p className={`flex items-center gap-1.5 text-sm font-semibold ${c}`}>
                <Icon className="size-4" /> {t}
              </p>
              <p className="mt-1 text-xs text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-brand-100 bg-brand-50 p-3 text-sm text-brand-700">
          <Theater className="mt-0.5 size-4 shrink-0" aria-hidden />
          Satire, comedy, entertainment and art are legitimate uses of AI and are not blocked automatically. Every block
          can be appealed to an independent reviewer.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {SCENARIOS.map((s) => (
          <ScenarioCard key={s.id} scenario={s} highlight={highlightId === `scenario-${s.id}`} />
        ))}
      </div>

      <FreeTextCheck />
    </div>
  )
}
