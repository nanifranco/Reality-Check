import { useState } from 'react'
import { Bookmark, Eye, EyeOff, Heart, MessageCircle, MoreHorizontal, Pause, Play, Send, TriangleAlert, Volume2 } from 'lucide-react'
import { PressToReveal } from '../components/PressToReveal'
import { ProvenanceLabel, VerifiedTick } from '../components/ProvenanceLabel'
import { postClass } from '../services/feedService'
import type { Post } from '../types'
import { Avatar } from './Avatar'
import { CommentsSheet } from './CommentsSheet'
import { ShareSheet } from './ShareSheet'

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
  const [coverOpen, setCoverOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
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
            {!post.userCreated && !post.id.startsWith('pending') && <button type="button" className="ml-1 text-sm font-semibold text-brand hover:text-ink">Follow</button>}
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
          <div className="no-callout relative select-none" style={{ touchAction: 'manipulation' }} onDoubleClick={doubleTapLike}>
            <img
              src={post.image}
              alt={post.imageAlt}
              className={`block h-auto w-full transition ${post.sensitive && !coverOpen ? 'scale-110 blur-2xl brightness-75' : ''}`}
              loading="lazy"
              draggable={false}
            />
            {cls === 'ai-modified' && post.manifest.originalPrivate && (
              <span className="absolute bottom-3 left-3 rounded-full bg-ink/75 px-3 py-1.5 text-xs font-medium text-white">
                Original verified privately
              </span>
            )}
            {post.video && (!post.sensitive || coverOpen) && (
              <>
                <button
                  type="button"
                  onClick={() => setPlaying((v) => !v)}
                  className="absolute inset-0 m-auto grid size-16 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/70"
                  aria-label={playing ? 'Pause' : 'Play'}
                >
                  {playing ? <Pause className="size-7 fill-white" /> : <Play className="ml-1 size-7 fill-white" />}
                </button>
                <span className="absolute top-3 left-3 rounded-md bg-black/60 px-2 py-0.5 text-xs font-semibold text-white">{post.video.duration}</span>
                {playing && (
                  <div className="absolute inset-x-3 bottom-3 animate-slide-up rounded-xl bg-black/75 p-3 text-white backdrop-blur" aria-live="polite">
                    <p className="flex items-center gap-2 text-xs font-semibold text-sky">
                      <Volume2 className="size-4" /> Synthetic voice · AI-generated
                    </p>
                    <div className="mt-2 flex h-6 items-end gap-0.5" aria-hidden>
                      {Array.from({ length: 36 }).map((_, i) => (
                        <span key={i} className="w-1 animate-pulse rounded-full bg-white/80" style={{ height: `${20 + ((i * 37) % 80)}%`, animationDelay: `${(i % 6) * 120}ms` }} />
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-white/80">Playback is simulated in this demo.</p>
                  </div>
                )}
              </>
            )}
            {post.sensitive && !coverOpen && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 px-8 text-center text-white">
                <TriangleAlert className="size-9" aria-hidden />
                <p className="mt-3 text-base font-bold">{post.sensitive.title}</p>
                <p className="mt-1.5 text-sm text-white/85">{post.sensitive.text}</p>
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => onInspect(post)} className="rounded-full border border-white/60 px-4 py-2 text-sm font-semibold">
                    Why?
                  </button>
                  <button type="button" onClick={() => setCoverOpen(true)} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink">
                    {post.video ? 'Watch anyway' : 'See post'}
                  </button>
                </div>
                <p className="mt-3 text-[11px] text-white/70">Labelled by Reality Check — not removed</p>
              </div>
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
        <button type="button" onClick={() => setShareOpen(true)} className="grid size-10 place-items-center rounded-full" aria-label="Share">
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
      <ShareSheet post={post} open={shareOpen} onClose={() => setShareOpen(false)} />
    </article>
  )
}
