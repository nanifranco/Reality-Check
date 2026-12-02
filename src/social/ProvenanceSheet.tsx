import { CircleCheck, CircleMinus, CircleX, FileKey2, ShieldAlert, SlidersHorizontal } from 'lucide-react'
import { LogoMark } from '../components/Logo'
import { ProvenanceLabel, SimulatedTag } from '../components/ProvenanceLabel'
import { useDemo } from '../context/DemoContext'
import { classifyManifest, SIMULATION_NOTICE } from '../services/provenanceService'
import type { Post } from '../types'
import { Modal } from './Modal'

/** "About this content" sheet — Feature 1, how the signature was read. */
export function ProvenanceSheet({ post, onClose }: { post: Post | null; onClose: () => void }) {
  const { setModal } = useDemo()
  if (!post) return null
  const result = classifyManifest(post.manifest)
  const m = post.manifest

  return (
    <Modal
      open
      onClose={onClose}
      title={
        <span className="inline-flex items-center gap-2">
          <LogoMark className="size-5" /> About this content
        </span>
      }
    >
      <div className="space-y-5 p-5">
        <div className="flex gap-3">
          <img src={post.image} alt="" className="size-20 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0">
            <ProvenanceLabel value={result.classification} />
            <p className="mt-2 text-sm text-ink-soft">{result.explanation}</p>
          </div>
        </div>

        <section>
          <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-ink-soft uppercase">
            How Reality Check read this post <SimulatedTag />
          </h3>
          <ol className="mt-2 space-y-2">
            {result.trace.map((t, i) => (
              <li key={i} className="flex animate-slide-up items-start gap-2.5 rounded-xl bg-mist px-3 py-2.5" style={{ animationDelay: `${i * 90}ms` }}>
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

        {(m.signer || m.actions.length > 0 || m.note) && (
          <section>
            <h3 className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Embedded AI signature</h3>
            {m.signer && (
              <p className="mt-2 text-sm">
                Signed by <strong>{m.signer}</strong>
                {m.tool && (
                  <>
                    {' '}
                    using <strong>{m.tool}</strong>
                  </>
                )}
              </p>
            )}
            {m.actions.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {m.actions.map((a, i) => (
                  <li key={i} className="flex flex-wrap items-center gap-2 text-sm">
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
            {m.note && <p className="mt-2 text-sm text-ink-soft">{m.note}</p>}
          </section>
        )}

        <div className="flex gap-2.5 rounded-xl border border-brand-100 bg-brand-50 p-3 text-sm text-brand-700">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>Labels describe where content comes from — not whether it is true, good or allowed. No signature is never proof of authenticity.</p>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose()
            setModal('settings')
          }}
          className="btn-secondary w-full"
        >
          <SlidersHorizontal className="size-4" aria-hidden /> Manage what you see in your feed
        </button>
        <p className="text-center text-[11px] text-ink-soft">{SIMULATION_NOTICE}</p>
      </div>
    </Modal>
  )
}
