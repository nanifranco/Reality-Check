import { useEffect, useState } from 'react'
import { Bell, CircleCheck, Info, Loader2, ScanFace, ShieldCheck, Trash2, UserRound } from 'lucide-react'
import { IMAGES, PEOPLE } from '../data/content'
import { useStore } from '../state/store'
import { SimTag } from '../ui/Label'
import { IdentityRequest } from './IdentityRequest'

const REG_STEPS = ['Detecting face in reference photo', 'Mapping facial features', 'Creating protected likeness profile']

function Registration({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (step >= REG_STEPS.length) {
      const t = window.setTimeout(onDone, 500)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setStep((s) => s + 1), 1100)
    return () => window.clearTimeout(t)
  }, [step, onDone])
  const pct = Math.min(1, step / REG_STEPS.length)
  return (
    <div className="flex flex-col items-center">
      <div className="relative size-56 overflow-hidden rounded-3xl">
        <img src={IMAGES.hanaPortrait} alt="Hana Lim’s reference photo (fictional illustration)" className="size-full object-cover" />
        {['top-3 left-3 border-t-2 border-l-2 rounded-tl-lg', 'top-3 right-3 border-t-2 border-r-2 rounded-tr-lg', 'bottom-3 left-3 border-b-2 border-l-2 rounded-bl-lg', 'bottom-3 right-3 border-r-2 border-b-2 rounded-br-lg'].map(
          (c) => (
            <span key={c} className={`absolute size-9 border-brand ${c}`} />
          ),
        )}
        <span className="absolute inset-x-5 h-0.5 animate-scan bg-sky shadow-[0_0_12px_3px_rgba(111,141,184,0.7)]" />
        <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" aria-hidden>
          {Array.from({ length: 48 }).map((_, i) => {
            const a = (i / 48) * Math.PI * 2
            const r = 18 + ((i * 5) % 7)
            return <circle key={i} cx={50 + Math.cos(a) * r * 0.8} cy={44 + Math.sin(a) * r} r="0.8" fill="#1b2a4a" opacity={i / 48 < pct + 0.05 ? 0.9 : 0.1} />
          })}
        </svg>
      </div>
      <div className="mt-4 h-1.5 w-56 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: `${pct * 100}%` }} />
      </div>
      <ol className="mt-4 w-full space-y-2 text-sm">
        {REG_STEPS.map((s, i) => (
          <li key={s} className={`flex items-center gap-2 ${i > step ? 'text-ink-soft/50' : ''}`}>
            {i < step ? <CircleCheck className="size-4 text-ok" /> : i === step ? <Loader2 className="size-4 animate-spin text-sky" /> : <span className="size-4 rounded-full border border-line" />}
            {s}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-center text-[11px] text-ink-soft">
        <SimTag /> Simulated registration — no camera is used and no biometric data is collected.
      </p>
    </div>
  )
}

export function ShieldScreen({ highlight }: { highlight: string | null }) {
  const { shield, setShield, registeredAt, deleteRegistration, attempts, simulateAttempt, notices } = useStore()
  const [agree, setAgree] = useState([false, false, false])
  const [confirmDelete, setConfirmDelete] = useState(false)
  const history = notices.filter((n) => n.audience === 'protected')

  // Once protection is active, someone tries to use Hana's likeness.
  useEffect(() => {
    if (shield !== 'active' || attempts.length > 0) return
    const t = window.setTimeout(simulateAttempt, 2500)
    return () => window.clearTimeout(t)
  }, [shield, attempts.length, simulateAttempt])

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand text-white">
          <ScanFace className="size-6" />
        </span>
        <div>
          <h2 className="text-lg font-semibold">Identity Shield</h2>
          <p className="text-xs text-ink-soft">Protect your likeness from unauthorised AI use</p>
        </div>
      </div>

      {shield === 'off' && (
        <>
          <p className="text-sm">
            Register voluntarily and Reality Check will ask for your decision before AI-generated or AI-manipulated content
            showing you is published on participating platforms.
          </p>
          <ul className="space-y-2 text-sm">
            {[
              'Applies only to AI-generated or AI-manipulated representations of you.',
              'It does not give you control over ordinary photos or videos of you.',
              'It cannot automatically block legitimate criticism or satire — those conflicts go to human review.',
              'You can deactivate protection and delete your registration at any time.',
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-sky" /> {t}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-3">
            <img src={PEOPLE.protected.avatar} alt="" className="size-12 rounded-full object-cover" />
            <p className="text-xs text-ink-soft">
              Signed in as <strong className="text-ink">{PEOPLE.protected.name}</strong>, news anchor (fictional profile)
            </p>
          </div>
          <button type="button" id="shield-start" onClick={() => setShield('registering')} className="btn-primary w-full">
            <UserRound className="size-4" /> Start registration
          </button>
        </>
      )}

      {shield === 'registering' && <Registration onDone={() => setShield('consent')} />}

      {shield === 'consent' && (
        <div className="space-y-3">
          <h3 className="font-semibold">Consent</h3>
          {[
            'I am the person in the reference photo and I want Reality Check to protect my likeness.',
            'I understand protection applies only to AI-generated or AI-manipulated content, not ordinary photos or videos.',
            'I understand legitimate satire and criticism may be published after human review, even without my consent.',
          ].map((t, i) => (
            <label key={t} className="flex cursor-pointer gap-3 rounded-xl border border-line bg-white p-3 text-sm">
              <input
                type="checkbox"
                checked={agree[i]}
                onChange={(e) => setAgree((a) => a.map((v, j) => (j === i ? e.target.checked : v)))}
                className="mt-0.5 size-4 shrink-0 accent-brand"
              />
              {t}
            </label>
          ))}
          <button type="button" id="shield-activate" disabled={!agree.every(Boolean)} onClick={() => setShield('active')} className="btn-primary w-full">
            <ShieldCheck className="size-4" /> Activate protection
          </button>
        </div>
      )}

      {shield === 'active' && (
        <>
          <div className="flex items-center gap-3 rounded-2xl border border-ok/30 bg-ok-50 p-4">
            <div className="relative">
              <img src={PEOPLE.protected.avatar} alt="" className="size-14 rounded-full object-cover" />
              <ShieldCheck className="absolute -right-1 -bottom-1 size-6 rounded-full bg-ok p-1 text-white" />
            </div>
            <div className="text-sm">
              <p className="font-semibold text-ok">Protection active</p>
              <p className="text-xs text-ink">
                Since {registeredAt ? new Date(registeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'today'} · Orbit
                and other participating platforms
              </p>
            </div>
          </div>

          <p className="flex gap-2 text-xs text-ink-soft">
            <Info className="mt-0.5 size-3.5 shrink-0" /> Only AI-generated or AI-manipulated representations are covered. Ordinary photos and
            videos of you are not.
          </p>

          {attempts.length === 0 ? (
            <p className="flex items-center gap-2 rounded-2xl bg-paper p-4 text-sm text-ink-soft">
              <Loader2 className="size-4 animate-spin" /> Monitoring uploads…
            </p>
          ) : (
            attempts.map((a, i) => <IdentityRequest key={a.id} attempt={a} highlight={i === 0 && highlight === 'identity-request'} />)
          )}

          <section>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Bell className="size-4" /> Notification history
            </h3>
            <ul className="mt-2 space-y-2">
              {history.map((n) => (
                <li key={n.id} className="rounded-xl border border-line bg-white p-3 text-xs">
                  <p className="font-medium text-ink">{n.title}</p>
                  <p className="mt-0.5 text-ink-soft">{n.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <button type="button" onClick={simulateAttempt} className="btn-ghost w-full text-xs">
            Simulate another attempt
          </button>

          {confirmDelete ? (
            <div className="rounded-2xl border border-danger/30 bg-danger-50 p-3 text-sm">
              <p>Deactivate protection and permanently delete your registration?</p>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => setConfirmDelete(false)} className="btn-secondary flex-1 py-2">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteRegistration()
                    setConfirmDelete(false)
                    setAgree([false, false, false])
                  }}
                  className="btn flex-1 bg-danger py-2 text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmDelete(true)} className="btn-ghost w-full text-xs text-danger">
              <Trash2 className="size-4" /> Deactivate protection & delete registration
            </button>
          )}
        </>
      )}
    </div>
  )
}
