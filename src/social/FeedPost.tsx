import { useState } from 'react'
import { Bookmark, Eye, EyeOff, Heart, MessageCircle, MoreHorizontal, Send } from 'lucide-react'
import { PressToReveal } from '../components/PressToReveal'
import { ProvenanceLabel, VerifiedTick } from '../components/ProvenanceLabel'
import { postClass } from '../services/feedService'
import type { Post } from '../types'
import { Avatar } from './Avatar'
import { CommentsSheet } from './CommentsSheet'

interface Props {
  post: Post
  onInspect: (post: Post) => void
  onReveal?: () => void
  highlight?: string | null
}

const nf = new Intl.NumberFormat('en-US')

export function FeedPost({ post, onInspect, onReveal, highlight }: Props) {
  const cls = postClass(post)
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [burst, setBurst] = useState(0)
  const [showOriginal, setShowOriginal] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const canReveal = cls === 'ai-modified' && Boolean(post.original) && !post.manifest.originalPrivate

  const doubleTapLike = () => {
    setLiked(true)
    setBurst((b) => b + 1)
  }

  const longCaption = Array.from(post.caption).length > 100 && !expanded

  return (
    <article
      id={`post-${post.id}`}
      className={`border-b border-line pb-4 sm:rounded-lg sm:border sm:pb-3 ${highlight === `post-${post.id}` ? 'guide-target' : ''}`}
      aria-label={`Post by ${post.author.handle}`}
    >
      {/* Header */}
      <header className="flex items-center gap-3 px-3 py-2.5">
        <Avatar author={post.author} size="sm" ring={!post.userCreated} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="flex items-center gap-1 text-sm">
            <span className="truncate font-semibold">{post.author.handle}</span>
            {post.author.verified && <VerifiedTick />}
            <span className="text-ink-soft">• {post.timeAgo}</span>
            {!post.userCreated && <button type="button" className="ml-1 text-sm font-semibold text-brand hover:text-ink">Follow</button>}
          </p>
          {/* Provenance lives where a location / partnership line would be. */}
          <button
            type="button"
            onClick={() => onInspect(post)}
            className="mt-1 inline-flex items-center gap-1.5 rounded-full text-left hover:opacity-80"
            aria-label={`Provenance: ${cls}. Open details`}
          >
            <ProvenanceLabel value={cls} size="sm" />
            <span className="text-[11px] font-medium text-ink-soft">Why?</span>
          </button>
        </div>
        <button type="button" className="grid size-8 place-items-center rounded-full hover:bg-mist" aria-label="More options">
          <MoreHorizontal className="size-5" />
        </button>
      </header>

      {/* Media */}
      <div className={`relative overflow-hidden bg-black sm:mx-0 ${highlight === `reveal-${post.id}` ? 'guide-target !rounded-none' : ''}`}>
        {canReveal ? (
          <PressToReveal
            id={`reveal-${post.id}`}
            compact
            modified={post.image}
            original={post.original!}
            modifiedAlt={post.imageAlt}
            originalAlt={post.originalAlt ?? 'Original image'}
            forceOriginal={showOriginal}
            onReveal={onReveal}
            onDoubleTap={doubleTapLike}
          />
        ) : (
          <div className="no-callout select-none" style={{ touchAction: "manipulation" }} onDoubleClick={doubleTapLike}>
            <img src={post.image} alt={post.imageAlt} className="block h-auto w-full" loading="lazy" draggable={false} />
            {cls === 'ai-modified' && post.manifest.originalPrivate && (
              <span className="absolute bottom-3 left-3 rounded-full bg-ink/75 px-3 py-1.5 text-xs font-medium text-white">
                Original verified privately
              </span>
            )}
          </div>
        )}
        {burst > 0 && (
          <Heart
            key={burst}
            className="pointer-events-none absolute inset-0 m-auto size-24 animate-heart-pop fill-white text-white drop-shadow-lg"
            aria-hidden
          />
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 px-1.5 pt-1.5">
        <button
          type="button"
          onClick={() => setLiked((l) => !l)}
          aria-pressed={liked}
          aria-label={liked ? 'Unlike' : 'Like'}
          className="grid size-10 place-items-center rounded-full transition-transform active:scale-90"
        >
          <Heart className={`size-6 ${liked ? 'fill-[#ED4956] text-[#ED4956]' : ''}`} />
        </button>
        <button type="button" onClick={() => setCommentsOpen(true)} className="grid size-10 place-items-center rounded-full" aria-label="Comment">
          <MessageCircle className="size-6 -scale-x-100" />
        </button>
        <button type="button" className="grid size-10 place-items-center rounded-full" aria-label="Share">
          <Send className="size-6" />
        </button>
        {canReveal && (
          <button
            type="button"
            onClick={() => setShowOriginal((s) => !s)}
            aria-pressed={showOriginal}
            className={`ml-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              showOriginal ? 'bg-ok-50 text-ok' : 'bg-brand-50 text-brand hover:bg-brand-100'
            }`}
          >
            {showOriginal ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            {showOriginal ? 'Show edited' : 'Show original'}
          </button>
        )}
        <button
          type="button"
          onClick={() => setSaved((s) => !s)}
          aria-pressed={saved}
          aria-label={saved ? 'Remove from saved' : 'Save'}
          className="ml-auto grid size-10 place-items-center rounded-full"
        >
          <Bookmark className={`size-6 ${saved ? 'fill-ink' : ''}`} />
        </button>
      </div>

      {/* Meta */}
      <div className="space-y-1 px-3 text-sm">
        <p className="font-semibold">{nf.format(post.stats.likes + (liked ? 1 : 0))} likes</p>
        {canReveal && post.changeSummary && (
          <p className="text-xs text-brand-700">
            <span className="font-semibold">Edited with AI:</span> {post.changeSummary}. Hold the photo to see the original.
          </p>
        )}
        <p>
          <span className="mr-1.5 font-semibold">{post.author.handle}</span>
          {longCaption ? (
            <>
              {Array.from(post.caption).slice(0, 90).join("")}…{' '}
              <button type="button" onClick={() => setExpanded(true)} className="text-ink-soft">
                more
              </button>
            </>
          ) : (
            post.caption
          )}
        </p>
        {post.stats.comments > 0 && (
          <button type="button" onClick={() => setCommentsOpen(true)} className="text-ink-soft">
            View all {nf.format(post.stats.comments)} comments
          </button>
        )}
        <button type="button" onClick={() => setCommentsOpen(true)} className="block text-ink-soft/70">
          Add a comment…
        </button>
      </div>

      <CommentsSheet post={post} open={commentsOpen} onClose={() => setCommentsOpen(false)} />
    </article>
  )
}
