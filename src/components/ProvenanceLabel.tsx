import { BadgeCheck, CircleHelp, Info, Sparkles, Wand2 } from 'lucide-react'
import { CLASS_LABEL } from '../services/provenanceService'
import type { ProvenanceClass } from '../types'

const STYLE: Record<ProvenanceClass, { cls: string; Icon: typeof Info }> = {
  'no-indicators': { cls: 'bg-mist text-ink-soft border-line', Icon: Info },
  'ai-modified': { cls: 'bg-brand-50 text-brand-700 border-brand-100', Icon: Wand2 },
  'ai-generated': { cls: 'bg-ink text-white border-ink', Icon: Sparkles },
  unverified: { cls: 'bg-warn-50 text-warn border-amber-200', Icon: CircleHelp },
}

export function ProvenanceLabel({
  value,
  size = 'md',
  className = '',
}: {
  value: ProvenanceClass
  size?: 'sm' | 'md'
  className?: string
}) {
  const { cls, Icon } = STYLE[value]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${cls} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${className}`}
    >
      <Icon className={size === 'sm' ? 'size-3' : 'size-3.5'} aria-hidden />
      {CLASS_LABEL[value]}
    </span>
  )
}

/** Small marker that distinguishes simulated output from functional UI. */
export function SimulatedTag({ className = '', children = 'Simulated' }: { className?: string; children?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-dashed border-warn/50 bg-warn-50 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-warn uppercase ${className}`}
      title="This result is simulated for the prototype and is not real AI analysis."
    >
      {children}
    </span>
  )
}

export function VerifiedTick() {
  return <BadgeCheck className="size-4 text-brand" aria-label="Verified account" />
}
