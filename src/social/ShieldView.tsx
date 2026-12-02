import { useEffect, useRef, useState } from 'react'
import { Ban, Camera, CircleCheck, Info, ScanFace, ShieldCheck, Trash2, UserRound } from 'lucide-react'
import { SimulatedTag } from '../components/ProvenanceLabel'
import { useDemo } from '../context/DemoContext'
import { composeLikeness } from '../services/likenessService'
import { Avatar } from './Avatar'

const PROMPTS = ['Look straight at the camera', 'Slowly turn your head left', 'Now turn right', 'Hold still…']
const SCAN_MS = 5200

function Scanner({ onDone, onCancel }: { onDone: (face: string) => void; onCancel: (err?: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let stream: MediaStream | null = null
    let raf = 0
    let cancelled = false
    ;(async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 640 }, audio: false })
        if (cancelled) return
        if (video.current) {
          video.current.srcObject = stream
          await video.current.play()
        }
        setReady(true)
        const start = performance.now()
        const tick = () => {
          const p = Math.min(1, (performance.now() - start) / SCAN_MS)
          setProgress(p)
          if (p < 1) raf = requestAnimationFrame(tick)
          else {
            const v = video.current!
            const size = Math.min(v.videoWidth, v.videoHeight)
            const c = document.createElement('canvas')
            c.width = c.height = 400
            const ctx = c.getContext('2d')!
            // mirror so it matches what the user saw
            ctx.translate(400, 0)
            ctx.scale(-1, 1)
            ctx.drawImage(v, (v.videoWidth - size) / 2, (v.videoHeight - size) / 2, size, size, 0, 0, 400, 400)
            onDone(c.toDataURL('image/jpeg', 0.9))
          }
        }
        raf = requestAnimationFrame(tick)
      } catch {
        onCancel('Camera not available or permission denied. Allow camera access in your browser and try again.')
      }
    })()
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const prompt = PROMPTS[Math.min(PROMPTS.length - 1, Math.floor(progress * PROMPTS.length))]

  return (
    <div className="flex flex-col items-center">
      <div className="relative size-64 overflow-hidden rounded-full bg-ink sm:size-72">
        <video ref={video} playsInline muted className="size-full -scale-x-100 object-cover" />
        {/* scan line */}
        {ready && (
          <div
            className="pointer-events-none absolute inset-x-0 h-1 bg-sky shadow-[0_0_24px_6px_rgba(142,184,240,0.8)]"
            style={{ top: `${(Math.sin(progress * Math.PI * 6) * 0.5 + 0.5) * 100}%` }}
          />
        )}
        {/* face-mesh dots */}
        {ready && (
          <svg className="pointer-events-none absolute inset-0 size-full opacity-70" viewBox="0 0 100 100" aria-hidden>
            {Array.from({ length: 60 }).map((_, i) => {
              const a = (i / 60) * Math.PI * 2
              const r = 26 + ((i * 7) % 9)
              return <circle key={i} cx={50 + Math.cos(a) * r * 0.8} cy={48 + Math.sin(a) * r} r="0.7" fill="#8EB8F0" opacity={i / 60 < progress ? 1 : 0.15} />
            })}
          </svg>
        )}
        {!ready && <p className="absolute inset-0 grid place-items-center text-sm text-white/80">Starting camera…</p>}
      </div>
      {/* progress ring substitute */}
      <div className="mt-5 h-2 w-64 overflow-hidden rounded-full bg-mist">
        <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${progress * 100}%` }} />
      </div>
      <p className="mt-3 text-base font-semibold" aria-live="polite">
        {ready ? prompt : 'Allow camera access'}
      </p>
      <p className="mt-1 text-xs text-ink-soft">The image stays in this browser tab and is discarded when you reset.</p>
      <button type="button" onClick={() => onCancel()} className="btn-ghost mt-3 text-sm">
        Cancel
      </button>
    </div>
  )
}

const REQUESTS = [
  {
    id: 'req-leak',
    from: { handle: 'the.real.daebong', initials: 'RD', tone: 'bg-red-700 text-white' },
    mode: 'ai' as const,
    kind: 'AI-generated “leaked video”',
    caption: 'LEAKED: watch what they said about the election 😱 Share before it’s deleted!',
  },
  {
    id: 'req-meme',
    from: { handle: 'daebong.memes', initials: 'DM', tone: 'bg-amber-400 text-ink' },
    mode: 'satire' as const,
    kind: 'AI-edited satire meme',
    caption: 'debate night be like 😂 #satire',
  },
]

export function ShieldView() {
  const { shield, setShield, shieldDecisions, decideShield, showToast } = useDemo()
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previews, setPreviews] = useState<Record<string, string>>({})
  const [showRequests, setShowRequests] = useState(false)

  // Build the request previews from the scanned face, then "receive" them shortly after enrolment.
  useEffect(() => {
    if (!shield.enrolled || !shield.face) {
      setPreviews({})
      setShowRequests(false)
      return
    }
    let alive = true
    Promise.all(REQUESTS.map((r) => composeLikeness(shield.face!, r.mode))).then((imgs) => {
      if (!alive) return
      setPreviews(Object.fromEntries(REQUESTS.map((r, i) => [r.id, imgs[i]])))
    })
    const t = window.setTimeout(() => {
      if (!alive) return
      setShowRequests(true)
      showToast('New: 2 people want to post AI content of you')
    }, 1200)
    return () => {
      alive = false
      window.clearTimeout(t)
    }
  }, [shield.enrolled, shield.face, showToast])

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      <div className="flex items-start gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand text-white">
          <ScanFace className="size-8" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Likeness Shield</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Protect your face. If someone tries to post AI-generated or AI-edited content of you that you haven’t approved, it
            is blocked automatically — before anyone sees it. <SimulatedTag className="align-middle" />
          </p>
        </div>
      </div>

      <div className="mt-6 flex gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4 text-sm text-brand-700">
        <Info className="mt-0.5 size-5 shrink-0" aria-hidden />
        <p>
          <strong>Only AI content is ever blocked.</strong> Real photos and videos of you — for example, a recording of
          something you actually did — are never removed by Likeness Shield. It protects against fakes, not against
          accountability.
        </p>
      </div>

      {/* Enrolment */}
      {!shield.enrolled && (
        <section id="shield-enroll" className="mt-6 rounded-2xl border border-line p-6 text-center">
          {scanning ? (
            <Scanner
              onDone={(face) => {
                setScanning(false)
                setShield({ ...shield, enrolled: true, face, name: 'you' })
                showToast('Your face is now protected')
              }}
              onCancel={(err) => {
                setScanning(false)
                setError(err ?? null)
              }}
            />
          ) : (
            <>
              <div className="mx-auto grid size-24 place-items-center rounded-full border-2 border-dashed border-sky text-brand">
                <UserRound className="size-12" />
              </div>
              <p className="mt-4 text-lg font-semibold">Scan your face to turn on protection</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">
                In a real deployment the scan becomes an encrypted face signature used only for matching. This demo keeps the
                picture in memory and never uploads it.
              </p>
              {error && <p className="mx-auto mt-3 max-w-sm rounded-lg bg-warn-50 p-2 text-sm text-warn">{error}</p>}
              <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
                <button
                  type="button"
                  id="scan-face"
                  onClick={() => {
                    setError(null)
                    setScanning(true)
                  }}
                  className="btn-primary"
                >
                  <Camera className="size-4" /> Scan my face
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {shield.enrolled && shield.face && (
        <>
          <section className="mt-6 flex flex-col items-center gap-5 rounded-2xl border border-line p-6 sm:flex-row">
            <div className="relative">
              <img src={shield.face} alt="Your protected face" className="size-24 rounded-full object-cover ring-4 ring-ok/30" />
              <span className="absolute -right-1 -bottom-1 grid size-8 place-items-center rounded-full bg-ok text-white ring-4 ring-white">
                <ShieldCheck className="size-4" />
              </span>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="text-lg font-semibold">Your face is protected</p>
              <p className="text-sm text-ink-soft">
                Any AI-generated or AI-edited post showing you now needs your approval before it can be published.
              </p>
            </div>
          </section>

          <section id="shield-requests" className="mt-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              Approval requests
              {showRequests && REQUESTS.some((r) => !shieldDecisions[r.id]) && (
                <span className="rounded-full bg-danger px-2 py-0.5 text-[11px] font-bold text-white">
                  {REQUESTS.filter((r) => !shieldDecisions[r.id]).length}
                </span>
              )}
            </h2>
            {!showRequests ? (
              <p className="mt-3 rounded-2xl bg-mist p-4 text-sm text-ink-soft">No requests yet.</p>
            ) : (
              <ul className="mt-3 space-y-4">
                {REQUESTS.map((r) => {
                  const d = shieldDecisions[r.id]
                  return (
                    <li key={r.id} className="animate-slide-up overflow-hidden rounded-2xl border border-line">
                      <div className="flex items-center gap-3 px-4 py-3">
                        <Avatar author={r.from} size="sm" />
                        <p className="flex-1 text-sm">
                          <strong>{r.from.handle}</strong> wants to publish a post of you
                          <span className="block text-xs text-ink-soft">{r.kind} · detected before publication</span>
                        </p>
                      </div>
                      <div className="relative bg-black">
                        {previews[r.id] && (
                          <img
                            src={previews[r.id]}
                            alt={`Preview: ${r.kind} showing your face`}
                            className={`mx-auto block max-h-80 w-full object-contain transition ${d === 'declined' ? 'opacity-30 grayscale' : ''}`}
                          />
                        )}
                        <span className="absolute top-3 left-3 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-semibold text-white">Not published</span>
                      </div>
                      <p className="px-4 pt-3 text-sm">
                        <span className="font-semibold">{r.from.handle}</span> {r.caption}
                      </p>
                      <div className="p-4">
                        {d ? (
                          <p className={`flex items-center gap-2 rounded-xl p-3 text-sm font-semibold ${d === 'accepted' ? 'bg-ok-50 text-ok' : 'bg-mist text-ink'}`}>
                            {d === 'accepted' ? <CircleCheck className="size-4" /> : <Ban className="size-4" />}
                            {d === 'accepted'
                              ? 'Accepted — it can be published, always with its AI label.'
                              : 'Declined — it is blocked and will not be published.'}
                          </p>
                        ) : (
                          <div className="flex gap-2">
                            <button type="button" onClick={() => decideShield(r.id, 'declined')} className="btn-secondary flex-1">
                              Decline
                            </button>
                            <button type="button" onClick={() => decideShield(r.id, 'accepted')} className="btn-primary flex-1">
                              Accept
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <button
            type="button"
            onClick={() => setShield({ enrolled: false, name: 'you', face: null, autoBlock: true })}
            className="btn-ghost mt-6 text-sm text-danger"
          >
            <Trash2 className="size-4" /> Delete my face data
          </button>
        </>
      )}
    </div>
  )
}
