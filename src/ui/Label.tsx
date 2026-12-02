import { CircleHelp, Info, ScanSearch, Sparkles, Wand2 } from 'lucide-react'
import { labelText } from '../services/labels'
import type { Analysis, ContentClass } from '../types'

const STYLE: Record<ContentClass, { cls: string; Icon: typeof Info }> = {
  'ai-generated': { cls: 'bg-brand text-white border-brand', Icon: Sparkles },
  'ai-modified': { cls: 'bg-brand-50 text-brand border-brand-100', Icon: Wand2 },
  'no-ai': { cls: 'bg-white text-ink-soft border-line', Icon: ScanSearch },
  inconclusive: { cls: 'bg-warn-50 text-warn border-[#ead7b5]', Icon: CircleHelp },
}

/** Subtle provenance label shown on posts. */
export function ContentLabel({ analysis, size = 'sm', className = '' }: { analysis: Analysis; size?: 'sm' | 'md'; className?: string }) {
  // Posts without AI carry no label at all.
  if (analysis.contentClass === 'no-ai') return null
  const { cls, Icon } = STYLE[analysis.contentClass]
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border font-medium ${cls} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${className}`}
    >
      <Icon className={size === 'sm' ? 'size-3 shrink-0' : 'size-3.5 shrink-0'} aria-hidden />
      <span className="truncate">{labelText(analysis)}</span>
    </span>
  )
}

/** Marks simulated output so it is never mistaken for real AI analysis. */
export function SimTag({ children = 'Simulated', className = '' }: { children?: string; className?: string }) {
  return (
    <span
      title="Prototype demonstration — this result is simulated, not real AI analysis."
      className={`inline-flex items-center rounded border border-dashed border-ink-soft/40 px-1.5 py-px text-[10px] font-semibold tracking-wide text-ink-soft uppercase ${className}`}
    >
      {children}
    </span>
  )
}

export function Avatar({
  author,
  size = 'sm',
}: {
  author: { initials: string; tone: string; avatar?: string }
  size?: 'xs' | 'sm' | 'md' | 'lg'
}) {
  const s = { xs: 'size-7 text-[10px]', sm: 'size-9 text-xs', md: 'size-12 text-sm', lg: 'size-20 text-xl' }[size]
  if (author.avatar) return <img src={author.avatar} alt="" className={`${s} shrink-0 rounded-full object-cover`} />
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-semibold ${s} ${author.tone}`} aria-hidden>
      {author.initials}
    </span>
  )
}
