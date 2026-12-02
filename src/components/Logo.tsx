/** Reality Check mark: a checkmark surrounded by four scanning corners. */
export function LogoMark({ className = 'size-8', inverted = false }: { className?: string; inverted?: boolean }) {
  const fg = inverted ? '#ffffff' : '#1b2a4a'
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <g stroke={fg} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 15V8a3 3 0 0 1 3-3h7" />
        <path d="M33 5h7a3 3 0 0 1 3 3v7" />
        <path d="M43 33v7a3 3 0 0 1-3 3h-7" />
        <path d="M15 43H8a3 3 0 0 1-3-3v-7" />
      </g>
      <path d="M15 24.5l6 6L33.5 18" stroke={inverted ? '#c9d6e8' : '#6f8db8'} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo({ className = '', inverted = false, subtitle = false }: { className?: string; inverted?: boolean; subtitle?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark inverted={inverted} />
      <span className="leading-tight">
        <span className={`block text-[16px] font-semibold tracking-tight ${inverted ? 'text-white' : 'text-ink'}`}>Reality Check</span>
        {subtitle && <span className={`block text-[11px] ${inverted ? 'text-white/60' : 'text-ink-soft'}`}>Redefining digital trust in the age of AI</span>}
      </span>
    </span>
  )
}
