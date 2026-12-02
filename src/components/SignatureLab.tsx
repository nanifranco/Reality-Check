import { useEffect, useState } from 'react'
import { CircleCheck, CircleMinus, CircleX, Loader2, ScanLine } from 'lucide-react'
import { DEMO_POSTS } from '../data/posts'
import { classifyManifest, SIMULATION_NOTICE } from '../services/provenanceService'
import { LogoMark } from './Logo'
import { ProvenanceLabel, SimulatedTag } from './ProvenanceLabel'

const SAMPLES = [
  { postId: 'p-snow', file: 'IMG_2291.jpg' },
  { postId: 'p-rainbow', file: 'meadow_edit.jpg' },
  { postId: 'p-ailake', file: 'dreamscape_14.png' },
  { postId: 'p-aerial', file: 'screenshot_0412.jpg' },
].map((s) => ({ ...s, post: DEMO_POSTS.find((p) => p.id === s.postId)! }))

/** Feature 1 — shows step by step how Reality Check reads an embedded signature. */
export function SignatureLab() {
  const [selected, setSelected] = useState(SAMPLES[1].postId)
  const [shown, setShown] = useState(0)
  const sample = SAMPLES.find((s) => s.postId === selected)!
  const result = classifyManifest(sample.post.manifest)
  const done = shown >= result.trace.length

  useEffect(() => {
    setShown(0)
    const id = window.setInterval(() => setShown((n) => n + 1), 450)
    return () => window.clearInterval(id)
  }, [selected])

  const manifestJson = JSON.stringify(
    {
      signature: sample.post.manifest.signatureStatus,
      signer: sample.post.manifest.signer ?? null,
      tool: sample.post.manifest.tool ?? null,
      type: sample.post.manifest.generationType ?? null,
      actions: sample.post.manifest.actions.map((a) => a.action),
    },
    null,
    2,
  )

  return (
    <section className="card overflow-hidden" aria-labelledby="lab-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-7" />
          <div>
            <h2 id="lab-title" className="text-base font-bold">Digital AI signature reader</h2>
            <p className="text-xs text-ink-soft">How a platform reads the signatures AI companies are required to embed</p>
          </div>
        </div>
        <SimulatedTag>Simulated metadata</SimulatedTag>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h3 className="text-sm font-semibold">Choose a file</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {SAMPLES.map((s) => (
              <button
                key={s.postId}
                type="button"
                onClick={() => setSelected(s.postId)}
                aria-pressed={selected === s.postId}
                className={`overflow-hidden rounded-xl border text-left transition ${
                  selected === s.postId ? 'border-brand ring-2 ring-brand' : 'border-line hover:border-sky'
                }`}
              >
                <img src={s.post.image} alt="" className="aspect-[4/3] w-full object-cover" />
                <span className="block truncate px-2.5 py-2 font-mono text-xs">{s.file}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-ink-soft">{SIMULATION_NOTICE}</p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-ink p-4 font-mono text-xs leading-relaxed text-sky">
            <p className="mb-2 flex items-center gap-2 font-sans text-[11px] font-semibold tracking-wide text-white/70 uppercase">
              <ScanLine className="size-3.5" /> {sample.file} · provenance block
            </p>
            <pre className="whitespace-pre-wrap">{manifestJson}</pre>
          </div>

          <ol className="space-y-2" aria-live="polite">
            {result.trace.slice(0, shown).map((t, i) => (
              <li key={i} className="flex animate-slide-up items-start gap-2.5 rounded-xl bg-mist px-3 py-2.5 text-sm">
                {t.ok === true ? (
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" />
                ) : t.ok === false ? (
                  <CircleX className="mt-0.5 size-4 shrink-0 text-warn" />
                ) : (
                  <CircleMinus className="mt-0.5 size-4 shrink-0 text-ink-soft" />
                )}
                <span>
                  <span className="font-medium">{t.step}:</span> <span className="text-ink-soft">{t.result}</span>
                </span>
              </li>
            ))}
            {!done && (
              <li className="flex items-center gap-2 px-3 text-sm text-ink-soft">
                <Loader2 className="size-4 animate-spin" /> Reading…
              </li>
            )}
          </ol>

          {done && (
            <div className="animate-slide-up rounded-xl border border-line p-4">
              <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Label shown to viewers</p>
              <ProvenanceLabel value={result.classification} className="mt-2" />
              <p className="mt-2 text-sm text-ink-soft">{result.explanation}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
