import { Bookmark, Heart, MessageCircle, MoreHorizontal, Send, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { postClass } from '../services/feedService'
import { CLASS_SHORT_HELP } from '../services/provenanceService'
import type { Post } from '../types'
import { PressToReveal } from './PressToReveal'
import { ProvenanceLabel, VerifiedTick } from './ProvenanceLabel'

interface Props {
  post: Post
  onInspect: (post: Post) => void
  onReveal?: (post: Post) => void
  highlight?: string | null
}

function fmt(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n)
}

export function PostCard({ post, onInspect, onReveal, highlight }: Props) {
  const cls = postClass(post)
  const [liked, setLiked] = useState(false)
  const canReveal = cls === 'ai-modified' && post.original && !post.manifest.originalPrivate

  return (
    <article
      id={`post-${post.id}`}
      className={`card overflow-hidden ${highlight === `post-${post.id}` ? 'guide-target' : ''}`}
      aria-label={`Post by ${post.author.name}`}
    >
      <header className="flex items-center gap-3 px-4 pt-4 pb-3">
        <div className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold ${post.author.tone}`} aria-hidden>
          {post.author.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-sm font-semibold">
            <span className="truncate">{post.author.name}</span>
            {post.author.verified && <VerifiedTick />}
          </p>
          <p className="text-xs text-ink-soft">
            @{post.author.handle} · {post.timeAgo}
            {post.userCreated && <span className="ml-1.5 rounded bg-ok-50 px-1.5 py-0.5 font-semibold text-ok">Your post</span>}
          </p>
        </div>
        <button type="button" className="btn-ghost p-2" aria-label="More options">
          <MoreHorizontal className="size-5" />
        </button>
      </header>

      <p className="px-4 pb-3 text-[15px] leading-relaxed">{post.caption}</p>

      {/* Reality Check provenance strip */}
      <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <ProvenanceLabel value={cls} size="sm" />
          <span className="hidden truncate text-xs text-ink-soft sm:inline">{CLASS_SHORT_HELP[cls]}</span>
        </div>
        <button
          type="button"
          onClick={() => onInspect(post)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand hover:bg-brand-50"
        >
          <ShieldCheck className="size-3.5" aria-hidden /> Details
        </button>
      </div>

      <div className={highlight === `reveal-${post.id}` ? 'guide-target !rounded-none' : ''}>
        {canReveal ? (
          <PressToReveal
            id={`reveal-${post.id}`}
            modified={post.image}
            original={post.original!}
            modifiedAlt={post.imageAlt}
            originalAlt={post.originalAlt ?? 'Original image'}
            changeSummary={post.changeSummary}
            onReveal={() => onReveal?.(post)}
          />
        ) : (
          <div className="relative bg-mist">
            <img src={post.image} alt={post.imageAlt} className="block h-auto w-full" loading="lazy" draggable={false} />
            {cls === 'ai-modified' && post.manifest.originalPrivate && (
              <span className="absolute bottom-3 left-3 rounded-full bg-ink/75 px-3 py-1.5 text-xs font-medium text-white">
                Original verified privately
              </span>
            )}
          </div>
        )}
      </div>

      <footer className="flex items-center gap-1 px-2 py-2">
        <button
          type="button"
          onClick={() => setLiked((l) => !l)}
          aria-pressed={liked}
          className={`btn-ghost px-2.5 py-2 ${liked ? 'text-danger' : ''}`}
        >
          <Heart className={`size-5 ${liked ? 'fill-current' : ''}`} aria-hidden />
          <span className="text-sm">{fmt(post.stats.likes + (liked ? 1 : 0))}</span>
        </button>
        <button type="button" className="btn-ghost px-2.5 py-2">
          <MessageCircle className="size-5" aria-hidden />
          <span className="text-sm">{fmt(post.stats.comments)}</span>
        </button>
        <button type="button" className="btn-ghost px-2.5 py-2">
          <Send className="size-5" aria-hidden />
          <span className="text-sm">{fmt(post.stats.shares)}</span>
        </button>
        <button type="button" className="btn-ghost ml-auto p-2" aria-label="Save">
          <Bookmark className="size-5" />
        </button>
      </footer>
    </article>
  )
}
