import { useEffect, useRef, useState } from 'react'
import { Ban, Camera, ChevronRight, CircleCheck, Info, ScanFace, ShieldCheck, Trash2 } from 'lucide-react'
import { IMAGES } from '../data/content'
import { composeLikeness } from '../services/likenessService'
import { REQUESTS, useStore } from '../state/store'
import type { Post } from '../types'
import { Avatar, SimTag } from '../ui/Label'
import { Sheet } from '../ui/Sheet'

const PROMPTS = ['Look straight ahead', 'Turn your head left', 'Now turn right', 'Hold still…']
const SCAN_MS = 4800

/** Face scan with the camera. If no camera is available, uses the demo profile photo. */
function Scanner({ onDone }: { onDone: (face: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [progress, setProgress] = useState(0)
  const [mode, setMode] = useState<'starting' | 'camera' | 'demo'>('starting')

  useEffect(() => {
    let stream: MediaStream | null = null
    let raf = 0
    let cancelled = false
    const run = (capture: () => string) => {
      const start = performance.now()
      const tick = () => {
        const p = Math.min(1, (performance.now() - start) / SCAN_MS)
        setProgress(p)
        if (p < 1) raf = requestAnimationFrame(tick)
        else onDone(capture())
      }
      raf = requestAnimationFrame(tick)
    }
    ;(async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
        if (cancelled) return
        const v = video.current!
        v.srcObject = stream
        await v.play()
        setMode('camera')
        run(() => {
          const size = Math.min(v.videoWidth, v.videoHeight)
          const c = document.createElement('canvas')
          c.width = c.height = 400
          const ctx = c.getContext('2d')!
          ctx.translate(400, 0)
          ctx.scale(-1, 1)
          ctx.drawImage(v, (v.videoWidth - size) / 2, (v.videoHeight - size) / 2, size, size, 0, 0, 400, 400)
          return c.toDataURL('image/jpeg', 0.9)
        })
      } catch {
        if (cancelled) return
        setMode('demo')
        run(() => IMAGES.hanaPortrait)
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
    <div className="flex flex-col items-center py-2">
      <div className="relative size-60 overflow-hidden rounded-full bg-ink">
        <video ref={video} playsInline muted className={`size-full -scale-x-100 object-cover ${mode === 'camera' ? '' : 'hidden'}`} />
        {mode === 'demo' && <img src={IMAGES.hanaPortrait} alt="" className="size-full object-cover" />}
        {mode !== 'starting' && (
          <>
            <span className="absolute inset-x-0 h-0.5 bg-sky-soft shadow-[0_0_18px_4px_rgba(201,214,232,0.9)]" style={{ top: `${(Math.sin(progress * Math.PI * 5) * 0.5 + 0.5) * 100}%` }} />
            <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" aria-hidden>
              {Array.from({ length: 56 }).map((_, i) => {
                const a = (i / 56) * Math.PI * 2
                const r = 26 + ((i * 7) % 9)
                return <circle key={i} cx={50 + Math.cos(a) * r * 0.8} cy={48 + Math.sin(a) * r} r="0.8" fill="#c9d6e8" opacity={i / 56 < progress ? 1 : 0.15} />
              })}
            </svg>
          </>
        )}
        {mode === 'starting' && <p className="absolute inset-0 grid place-items-center text-sm text-white/80">Starting camera…</p>}
      </div>
      <div className="mt-5 h-1.5 w-56 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-brand" style={{ width: `${progress * 100}%` }} />
      </div>
      <p className="mt-3 font-medium" aria-live="polite">
        {mode === 'starting' ? 'Allow camera access' : prompt}
      </p>
      <p className="mt-1 text-center text-[11px] text-ink-soft">
        {mode === 'demo' ? 'No camera available — using the demo profile photo. ' : 'The picture stays in this browser tab. '}
        <SimTag />
      </p>
    </div>
  )
}

export function ShieldScreen({ highlight }: { highlight: string | null }) {
  const { shield, face, activateShield, deleteRegistration, requestImages, setRequestImages, requestsArrived, decisions, decideRequest } = useStore()
  const [scanning, setScanning] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  const req = REQUESTS.find((r) => r.id === open)

  // Build the request previews from the scanned face.
  useEffect(() => {
    if (!face || Object.keys(requestImages).length) return
    let alive = true
    Promise.all(REQUESTS.map((r) => composeLikeness(face, r.mode))).then((imgs) => {
      if (alive) setRequestImages(Object.fromEntries(REQUESTS.map((r, i) => [r.id, imgs[i]])))
    })
    return () => {
      alive = false
    }
  }, [face, requestImages, setRequestImages])

  const asPost = (r: (typeof REQUESTS)[number]): Post => ({
    id: `pending-${r.id}`,
    author: r.from,
    timeAgo: 'not published',
    caption: r.caption,
    image: requestImages[r.id],
    imageAlt: `${r.kind} showing your face`,
    analysis: { contentClass: 'ai-generated', confidence: 'high', signature: { available: false }, findings: [] },
    stats: { likes: 0, comments: 0, shares: 0 },
  })

  return (
    <div id="shield-area" className={`space-y-4 p-4 ${highlight === 'shield-area' ? 'guide-target' : ''}`}>
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand text-white">
          <ScanFace className="size-6" />
        </span>
        <div>
          <h2 className="text-lg font-semibold">Identity Shield</h2>
          <p className="text-xs text-ink-soft">Nobody can post AI content of you without asking</p>
        </div>
      </div>

      {shield === 'off' &&
        (scanning ? (
          <Scanner
            onDone={(f) => {
              setScanning(false)
              activateShield(f)
            }}
          />
        ) : (
          <div className="space-y-4 py-2 text-center">
            <p className="text-sm text-ink-soft">
              Scan your face once. If someone tries to publish AI-generated content of you, you’ll see the post first and decide.
            </p>
            <button type="button" id="scan-face" onClick={() => setScanning(true)} className="btn-primary w-full">
              <Camera className="size-4" /> Scan my face
            </button>
            <p className="flex items-start gap-2 text-left text-xs text-ink-soft">
              <Info className="mt-0.5 size-3.5 shrink-0" /> Only AI content is covered. Real photos and videos of you are never blocked.
            </p>
          </div>
        ))}

      {shield === 'active' && face && (
        <>
          <div className="flex items-center gap-3 rounded-2xl border border-ok/30 bg-ok-50 p-3">
            <div className="relative">
              <img src={face} alt="Your protected face" className="size-14 rounded-full object-cover" />
              <ShieldCheck className="absolute -right-1 -bottom-1 size-6 rounded-full bg-ok p-1 text-white" />
            </div>
            <p className="text-sm">
              <strong className="text-ok">Your face is protected.</strong>
              <span className="block text-xs text-ink">AI posts of you need your OK before they go live.</span>
            </p>
          </div>

          <section>
            <h3 className="text-sm font-semibold">Requests</h3>
            {!requestsArrived ? (
              <p className="mt-2 rounded-xl bg-paper p-3 text-xs text-ink-soft">No requests yet.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {REQUESTS.map((r) => {
                  const d = decisions[r.id]
                  return (
                    <li key={r.id} className="animate-slide-up">
                      <button
                        type="button"
                        id={`request-${r.id}`}
                        onClick={() => setOpen(r.id)}
                        className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3 text-left hover:bg-mist"
                      >
                        <Avatar author={r.from} size="sm" />
                        <span className="min-w-0 flex-1 text-[13px]">
                          <strong>@{r.from.handle}</strong> wants to publish a post of you
                          <span className={`mt-0.5 block text-xs font-medium ${d === 'accepted' ? 'text-ok' : d === 'declined' ? 'text-danger' : 'text-ink-soft'}`}>
                            {d === 'accepted' ? 'Accepted · published' : d === 'declined' ? 'Declined · not published' : 'Tap to see the post'}
                          </span>
                        </span>
                        {requestImages[r.id] && <img src={requestImages[r.id]} alt="" className="size-12 shrink-0 rounded-lg object-cover" />}
                        <ChevronRight className="size-4 shrink-0 text-ink-soft" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <button type="button" onClick={deleteRegistration} className="btn-ghost w-full text-xs text-danger">
            <Trash2 className="size-4" /> Delete my face data
          </button>
        </>
      )}

      <Sheet open={Boolean(req)} onClose={() => setOpen(null)} title="Review the post" id="request-sheet">
        {req && (
          <div className="space-y-3">
            <p className="text-xs text-ink-soft">
              <strong className="text-ink">@{req.from.handle}</strong> wants to publish this. Nobody can see it unless you accept.
            </p>
            {/* The post exactly as it would look in the feed */}
            <div className="overflow-hidden rounded-2xl border border-line">
              <div className="flex items-center gap-2.5 px-3 py-2.5">
                <Avatar author={req.from} size="xs" />
                <p className="text-[13px]">
                  <span className="font-semibold">{req.from.handle}</span> <span className="text-ink-soft">· not published</span>
                </p>
              </div>
              {requestImages[req.id] && <img src={requestImages[req.id]} alt={asPost(req).imageAlt} className={`w-full ${decisions[req.id] === 'declined' ? 'opacity-40 grayscale' : ''}`} />}
              <p className="px-3 py-2.5 text-[13px]">
                <span className="mr-1 font-semibold">{req.from.handle}</span>
                {req.caption}
              </p>
            </div>
            {decisions[req.id] ? (
              <p className={`flex items-center gap-2 rounded-xl p-3 text-sm font-medium ${decisions[req.id] === 'accepted' ? 'bg-ok-50 text-ok' : 'bg-danger-50 text-danger'}`}>
                {decisions[req.id] === 'accepted' ? <CircleCheck className="size-4" /> : <Ban className="size-4" />}
                {decisions[req.id] === 'accepted' ? 'Accepted — published with an AI tag.' : 'Declined — it will not be published.'}
              </p>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  id="request-decline"
                  onClick={() => {
                    decideRequest(req.id, 'declined')
                    setOpen(null)
                  }}
                  className="btn-secondary flex-1"
                >
                  <Ban className="size-4" /> Decline
                </button>
                <button
                  type="button"
                  id="request-accept"
                  onClick={() => {
                    decideRequest(req.id, 'accepted')
                    setOpen(null)
                  }}
                  className="btn-primary flex-1"
                >
                  <CircleCheck className="size-4" /> Accept
                </button>
              </div>
            )}
          </div>
        )}
      </Sheet>
    </div>
  )
}
