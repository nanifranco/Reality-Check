import { CircleAlert, FileKey2, Link2, ScanSearch, Scale } from 'lucide-react'
import { CLASS_HELP, CLASS_NAME, FALSE_CONFIDENCE_NOTICE } from '../services/labels'
import type { Analysis } from '../types'
import { ContentLabel, SimTag } from './Label'

const CONF: Record<Analysis['confidence'], string> = { high: 'High', medium: 'Medium', low: 'Low' }

/** "Content information" — what was detected and how. Used in panels and sheets. */
export function ContentInfo({ analysis, compact = false }: { analysis: Analysis; compact?: boolean }) {
  const a = analysis
  return (
    <div className="space-y-4 text-sm">
      <div>
        <ContentLabel analysis={a} size="md" />
        <p className="mt-2 font-medium">{CLASS_NAME[a.contentClass]}</p>
        <p className="mt-0.5 text-ink-soft">{CLASS_HELP[a.contentClass]}</p>
      </div>

      <section>
        <h4 className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-ink-soft uppercase">
          <ScanSearch className="size-3.5" /> What was detected <SimTag />
        </h4>
        <ul className="mt-2 space-y-1.5">
          {a.findings.map((f) => (
            <li key={f} className="flex gap-2">
              <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-sky" aria-hidden />
              {f}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-ink-soft">Detection confidence: {CONF[a.confidence]}</p>
      </section>

      <section className="rounded-xl border border-line bg-paper p-3">
        <h4 className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-ink-soft uppercase">
          <FileKey2 className="size-3.5" /> Digital signature
        </h4>
        {a.signature.available ? (
          <p className="mt-1.5">
            Available — issued by <strong>{a.signature.issuer}</strong>
            {a.signature.tool && <> ({a.signature.tool})</>}. It confirms how the content was made.
          </p>
        ) : (
          <p className="mt-1.5">
            Not available. This result comes from image analysis alone. Standardised signatures from AI companies could make
            results more reliable in the future.
          </p>
        )}
      </section>

      {a.contentClass === 'ai-modified' && (
        <section className="flex gap-2.5 rounded-xl border border-line p-3">
          <Link2 className="mt-0.5 size-4 shrink-0 text-sky" />
          <p>
            {a.original === 'available'
              ? 'Original available — the uploader provided it and it matched. Press and hold the image to compare.'
              : 'Original not verified — the uploader chose to publish without providing the original.'}
          </p>
        </section>
      )}

      {a.context && (
        <section className="flex gap-2.5 rounded-xl border border-[#ead7b5] bg-warn-50 p-3 text-ink">
          <Scale className="mt-0.5 size-4 shrink-0 text-warn" />
          <p>{a.context}</p>
        </section>
      )}

      {!compact && (
        <p className="text-xs text-ink-soft">
          Reality Check shares what it found. It doesn’t tell you what to believe about this content — that decision is yours.
        </p>
      )}
      <p className="flex items-start gap-2 text-xs text-ink-soft">
        <CircleAlert className="mt-0.5 size-3.5 shrink-0" /> {FALSE_CONFIDENCE_NOTICE}
      </p>
    </div>
  )
}
