import { useEffect, useState } from 'react'
import { Bookmark, Eye, EyeOff, Hand, Heart, Info, MessageCircle, MoreHorizontal, Play, Send } from 'lucide-react'
import { PressToReveal } from '../components/PressToReveal'
import { useStore } from '../state/store'
import { ContentInfo } from '../ui/ContentInfo'
import { Sheet } from '../ui/Sheet'
import { Avatar, ContentLabel } from '../ui/Label'
import { labelText } from '../services/labels'
import type { Post } from '../types'

const nf = new Intl.NumberFormat('en-US')

function ShareSheet({ post, open, onClose }: { post: Post; open: boolean; onClose: () => void }) {
  const { showToast } = useStore()
  const isAi = post.analysis.contentClass === 'ai-generated' || post.analysis.contentClass === 'ai-modified'
  const [ack, setAck] = useState(!isAi)
  const [count, setCount] = useState(3)
  useEffect(() => {
    if (!open) return
    setAck(!isAi)
    setCount(3)
  }, [open, isAi])
  useEffect(() => {
    if (!open || ack || count <= 0) return
    const t = window.setTimeout(() => setCount((c) => c - 1), 1000)
    return () => window.clearTimeout(t)
  }, [open, ack, count])

  return (
    <Sheet open={open} onClose={onClose} title={ack ? 'Share' : 'Pause before sharing'}>
      {!ack ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-brand-50 text-brand">
              <Hand className="size-5" />
            </span>
            <p className="text-sm">
              This post is labelled <strong>{labelText(post.analysis)}</strong>. Take a moment before passing it on.
            </p>
          </div>
          <p className="rounded-xl bg-paper p-3 text-xs text-ink-soft">
            Share Pause applies only to AI content. Ordinary photos and videos share instantly.
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="btn-primary flex-1">
              Don’t share
            </button>
            <button type="button" disabled={count > 0} onClick={() => setAck(true)} className="btn-secondary flex-1">
              {count > 0 ? `Share anyway (${count})` : 'Share anyway'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-3">
          {['Mom', 'Family', 'Jun', 'Class 26'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                showToast(isAi ? `Sent to ${f} — label included` : `Sent to ${f}`)
                onClose()
              }}
              className="flex flex-col items-center gap-1.5 text-xs"
            >
              <span className="grid size-12 place-items-center rounded-full bg-mist font-semibold">{f[0]}</span>
              {f}
            </button>
          ))}
        </div>
      )}
    </Sheet>
  )
}

export function PostCard({ post, highlight, isDesktop }: { post: Post; highlight?: string | null; isDesktop: boolean }) {
  const { selectPost, selectedPostId, markEvent } = useStore()
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showOriginal, setShowOriginal] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const canReveal = Boolean(post.original) && post.analysis.original === 'available'
  const selected = selectedPostId === post.id
  const labelled = post.analysis.contentClass !== 'no-ai'

  const openInfo = () => {
    selectPost(post.id)
    if (!isDesktop) setInfoOpen(true)
  }

  return (
    <article
      id={`post-${post.id}`}
      className={`border-b border-line bg-white pb-3 transition-shadow ${selected && isDesktop ? 'shadow-[inset_3px_0_0_var(--color-sky)]' : ''} ${
        highlight === `post-${post.id}` ? 'guide-target' : ''
      }`}
    >
      <header className="flex items-center gap-2.5 px-3 py-2.5">
        <Avatar author={post.author} size="sm" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13px]">
            <span className="font-semibold">{post.author.handle}</span>
            <span className="text-ink-soft"> · {post.timeAgo}</span>
          </p>
          {labelled && (
            <button type="button" onClick={openInfo} className="mt-1 flex max-w-full items-center gap-1 text-left" aria-label="Content information">
              <ContentLabel analysis={post.analysis} />
              <Info className="size-3.5 shrink-0 text-ink-soft" aria-hidden />
            </button>
          )}
        </div>
        <MoreHorizontal className="size-5 text-ink-soft" aria-hidden />
      </header>

      <div className={`relative bg-mist ${highlight === `reveal-${post.id}` ? 'guide-target !rounded-none' : ''}`}>
        {canReveal ? (
          <PressToReveal
            id={`reveal-${post.id}`}
            compact
            modified={post.image}
            original={post.original!}
            modifiedAlt={post.imageAlt}
            originalAlt={post.originalAlt ?? 'Original image'}
            forceOriginal={showOriginal}
            onReveal={() => {
              markEvent('revealed')
              selectPost(post.id)
            }}
            onDoubleTap={() => setLiked(true)}
          />
        ) : (
          <div className="no-callout relative select-none" onDoubleClick={() => setLiked(true)} style={{ touchAction: 'manipulation' }}>
            <img src={post.image} alt={post.imageAlt} className="block h-auto w-full" draggable={false} loading="lazy" />
            {post.isVideo && (
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="absolute inset-0 m-auto grid size-14 place-items-center rounded-full bg-black/50 text-white"
                aria-label={playing ? 'Pause' : 'Play video'}
              >
                <Play className="ml-0.5 size-6 fill-white" />
              </button>
            )}
            {playing && (
              <p className="absolute inset-x-3 bottom-3 rounded-lg bg-black/70 px-3 py-2 text-xs text-white">Video playback is simulated in this prototype.</p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-0.5 px-1.5 pt-1">
        <button type="button" aria-pressed={liked} aria-label="Like" onClick={() => setLiked((l) => !l)} className="grid size-10 place-items-center">
          <Heart className={`size-[22px] ${liked ? 'fill-[#c2413a] text-[#c2413a]' : ''}`} />
        </button>
        <span className="grid size-10 place-items-center" aria-hidden>
          <MessageCircle className="size-[22px] -scale-x-100" />
        </span>
        <button type="button" aria-label="Share" onClick={() => setShareOpen(true)} className="grid size-10 place-items-center">
          <Send className="size-[22px]" />
        </button>
        {canReveal && (
          <button
            type="button"
            aria-pressed={showOriginal}
            onClick={() => {
              setShowOriginal((s) => !s)
              markEvent('revealed')
              selectPost(post.id)
            }}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-brand hover:bg-brand-50"
          >
            {showOriginal ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
            {showOriginal ? 'Show published' : 'Show original'}
          </button>
        )}
        <button type="button" aria-label="Save" aria-pressed={saved} onClick={() => setSaved((s) => !s)} className="ml-auto grid size-10 place-items-center">
          <Bookmark className={`size-[22px] ${saved ? 'fill-ink' : ''}`} />
        </button>
      </div>

      <div className="space-y-1 px-3 text-[13px]">
        <p className="font-semibold">{nf.format(post.stats.likes + (liked ? 1 : 0))} likes</p>
        <p>
          <span className="mr-1 font-semibold">{post.author.handle}</span>
          {post.caption}
        </p>
        {labelled && (
          <button type="button" onClick={openInfo} className="text-xs text-ink-soft hover:text-ink">
            Content information
          </button>
        )}
      </div>

      {!isDesktop && (
        <Sheet open={infoOpen} onClose={() => setInfoOpen(false)} title="Content information">
          <ContentInfo analysis={post.analysis} />
        </Sheet>
      )}
      <ShareSheet post={post} open={shareOpen} onClose={() => setShareOpen(false)} />
    </article>
  )
}
