/** Reality Check mark: layered image frames with a verification tick. */
export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#2868CE" />
      <rect x="13" y="13" width="26" height="26" rx="5" fill="none" stroke="#8EB8F0" strokeWidth="4" />
      <rect x="23" y="23" width="28" height="28" rx="6" fill="#fff" />
      <path d="M30 37.5l4.5 4.5L44 32.5" fill="none" stroke="#2868CE" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo({ className = '', dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className={`text-[17px] font-bold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>
        Reality<span className="text-brand">Check</span>
      </span>
    </span>
  )
}
