import { useEffect, useRef } from 'react'
import { CircleCheck, CircleMinus, CircleX, FileKey2, ShieldAlert, X } from 'lucide-react'
import { classifyManifest, SIMULATION_NOTICE } from '../services/provenanceService'
import type { Post } from '../types'
import { LogoMark } from './Logo'
import { ProvenanceLabel, SimulatedTag } from './ProvenanceLabel'

/** Side panel showing how Reality Check read a post's (simulated) signature. */
export function ProvenanceDrawer({ post, onClose }: { post: Post | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!post) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [post, onClose])

  if (!post) return null
  const result = classifyManifest(post.manifest)
  const m = post.manifest

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="prov-title">
      <button type="button" className="absolute inset-0 animate-fade-in bg-ink/40" aria-label="Close" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-md animate-slide-up flex-col overflow-y-auto bg-white shadow-lift">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-7" />
            <div>
              <h2 id="prov-title" className="text-sm font-bold">Provenance details</h2>
              <p className="text-xs text-ink-soft">Read by Reality Check</p>
            </div>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="btn-ghost p-2" aria-label="Close provenance details">
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="rounded-xl border border-dashed border-warn/50 bg-warn-50 p-3 text-xs text-warn">
            <SimulatedTag className="mb-1.5" /> <p>{SIMULATION_NOTICE}</p>
          </div>

          <div className="flex gap-3">
            <img src={post.image} alt="" className="size-20 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0">
              <ProvenanceLabel value={result.classification} />
              <p className="mt-2 text-sm text-ink-soft">{result.explanation}</p>
            </div>
          </div>

          <section>
            <h3 className="text-xs font-semibold tracking-wide text-ink-soft uppercase">How the label was reached</h3>
            <ol className="mt-2 space-y-2">
              {result.trace.map((t, i) => (
                <li key={i} className="flex items-start gap-2.5 rounded-xl bg-mist px-3 py-2.5">
                  {t.ok === true ? (
                    <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-label="passed" />
                  ) : t.ok === false ? (
                    <CircleX className="mt-0.5 size-4 shrink-0 text-warn" aria-label="not passed" />
                  ) : (
                    <CircleMinus className="mt-0.5 size-4 shrink-0 text-ink-soft" aria-label="no data" />
                  )}
                  <div className="text-sm">
                    <p className="font-medium">{t.step}</p>
                    <p className="text-ink-soft">{t.result}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h3 className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Embedded signature (simulated)</h3>
            <dl className="mt-2 divide-y divide-line rounded-xl border border-line text-sm">
              {[
                ['Status', m.signatureStatus],
                ['Signed by', m.signer ?? '—'],
                ['Tool / model', m.tool ?? '—'],
                ['Signed at', m.signedAt ? new Date(m.signedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '—'],
                ['Type', m.generationType === 'generated' ? 'Generated' : m.generationType === 'edited' ? 'AI edits' : '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-3 py-2">
                  <dt className="text-ink-soft">{k}</dt>
                  <dd className="text-right font-medium capitalize">{v}</dd>
                </div>
              ))}
            </dl>
            {m.actions.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {m.actions.map((a, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <FileKey2 className="size-4 text-brand" aria-hidden />
                    <code className="rounded bg-mist px-1.5 py-0.5 text-xs">{a.action}</code>
                    <span className="text-ink-soft">
                      {a.description}
                      {a.region ? ` · ${a.region}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {m.note && <p className="mt-3 text-sm text-ink-soft">{m.note}</p>}
          </section>

          <div className="flex gap-2.5 rounded-xl border border-brand-100 bg-brand-50 p-3 text-sm text-brand-700">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>
              The absence of a signature is never treated as proof of authenticity. Labels describe provenance — they are
              not a verdict on whether content is true, good or allowed.
            </p>
          </div>
        </div>
      </aside>
    </div>
  )
}
