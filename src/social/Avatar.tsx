import type { Post } from '../types'

const SIZES = { xs: 'size-7 text-[10px]', sm: 'size-9 text-xs', md: 'size-14 text-base', lg: 'size-20 text-2xl' }

/** Initials avatar (no photos of people) with an optional story ring. */
export function Avatar({
  author,
  size = 'sm',
  ring = false,
  seen = false,
}: {
  author: Pick<Post['author'], 'initials' | 'tone'>
  size?: keyof typeof SIZES
  ring?: boolean
  seen?: boolean
}) {
  const inner = (
    <span className={`grid shrink-0 place-items-center rounded-full font-bold ${SIZES[size]} ${author.tone}`} aria-hidden>
      {author.initials}
    </span>
  )
  if (!ring) return inner
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full p-[2px] ${
        seen ? 'bg-line' : 'bg-[conic-gradient(from_200deg,#2868CE,#8EB8F0,#2868CE)]'
      }`}
    >
      <span className="grid place-items-center rounded-full bg-white p-[2px]">{inner}</span>
    </span>
  )
}
