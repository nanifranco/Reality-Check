import { useEffect, useState } from 'react'
import { Hand, Search } from 'lucide-react'
import { LogoMark } from '../components/Logo'
import { PressToReveal } from '../components/PressToReveal'
import { ProvenanceLabel } from '../components/ProvenanceLabel'
import { useDemo } from '../context/DemoContext'
import { postClass } from '../services/feedService'
import { CLASS_SHORT_HELP } from '../services/provenanceService'
import type { Post } from '../types'
import { Avatar } from './Avatar'
import { Modal } from './Modal'

const FRIENDS = [
  { handle: 'mom', initials: 'MA', tone: 'bg-rose-500 text-white' },
  { handle: 'family chat', initials: 'FC', tone: 'bg-emerald-600 text-white' },
  { handle: 'jun.h', initials: 'JH', tone: 'bg-violet-600 text-white' },
  { handle: 'sora.k', initials: 'SK', tone: 'bg-amber-500 text-white' },
  { handle: 'class 2026', initials: 'CL', tone: 'bg-slate-600 text-white' },
  { handle: 'minji.c', initials: 'MC', tone: 'bg-cyan-600 text-white' },
]

const PAUSE_SECONDS = 3

/** Is this post subject to Share Pause? Only AI content — never real recordings. */
export function needsPause(post: Post) {
  const c = postClass(post)
  return c === 'ai-generated' || c === 'ai-modified'
}

export function ShareSheet({ post, open, onClose }: { post: Post; open: boolean; onClose: () => void }) {
  const { markEvent, showToast } = useDemo()
  const pause = needsPause(post)
  const [acknowledged, setAcknowledged] = useState(false)
  const [count, setCount] = useState(PAUSE_SECONDS)
  const [sent, setSent] = useState<Set<string>>(new Set())
  const cls = postClass(post)

  useEffect(() => {
    if (!open) return
    setAcknowledged(!pause)
    setCount(PAUSE_SECONDS)
    setSent(new Set())
    if (pause) markEvent('share-paused')
  }, [open, pause, markEvent])

  useEffect(() => {
    if (!open || acknowledged || count <= 0) return
    const t = window.setTimeout(() => setCount((c) => c - 1), 1000)
    return () => window.clearTimeout(t)
  }, [open, acknowledged, count])

  return (
    <Modal open={open} onClose={onClose} title={acknowledged ? 'Share' : 'Pause before sharing'} id="share-sheet">
      {!acknowledged ? (
        <div className="p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-50 text-brand">
              <Hand className="size-6" />
            </span>
            <div>
              <p className="font-semibold">This post was made with AI</p>
              <p className="text-sm text-ink-soft">{CLASS_SHORT_HELP[cls]}</p>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-line">
            {post.original && cls === 'ai-modified' ? (
              <PressToReveal
                compact
                modified={post.image}
                original={post.original}
                modifiedAlt={post.imageAlt}
                originalAlt={post.originalAlt ?? 'Original'}
              />
            ) : (
              <img src={post.image} alt={post.imageAlt} className={`w-full ${post.sensitive ? 'blur-md' : ''}`} />
            )}
            <div className="flex items-center gap-2 border-t border-line px-3 py-2">
              <ProvenanceLabel value={cls} size="sm" />
              {post.changeSummary && <span className="truncate text-xs text-ink-soft">{post.changeSummary}</span>}
            </div>
          </div>

          <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
            <li>• Would the people you send it to know it isn’t real?</li>
            {post.sensitive && <li>• It concerns an election candidate. Fakes spread fastest in the last days before a vote.</li>}
            {post.original && <li>• Hold the image above to compare with the original.</li>}
          </ul>

          <p className="mt-4 flex items-start gap-2 rounded-xl bg-mist p-3 text-xs text-ink-soft">
            <LogoMark className="size-4 shrink-0" /> Share Pause only applies to AI content. Real photos and videos share
            instantly — we never slow down genuine evidence.
          </p>

          <div className="mt-5 flex gap-2">
            <button type="button" onClick={onClose} className="btn-primary flex-1">
              Don’t share
            </button>
            <button
              type="button"
              id="share-anyway"
              disabled={count > 0}
              onClick={() => setAcknowledged(true)}
              className="btn-secondary flex-1"
            >
              {count > 0 ? `Share anyway (${count})` : 'Share anyway'}
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4">
          <div className="flex items-center gap-2 rounded-lg bg-mist px-3 py-2 text-sm text-ink-soft">
            <Search className="size-4" /> Search
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-6">
            {FRIENDS.map((f) => (
              <button
                key={f.handle}
                type="button"
                onClick={() => {
                  setSent((s) => new Set(s).add(f.handle))
                  showToast(pause ? `Sent to ${f.handle} — with its AI label attached` : `Sent to ${f.handle}`)
                }}
                className="flex flex-col items-center gap-1.5"
              >
                <Avatar author={{ initials: f.initials, tone: f.tone }} size="md" />
                <span className="w-full truncate text-center text-xs">{f.handle}</span>
                <span className={`text-[11px] font-semibold ${sent.has(f.handle) ? 'text-ok' : 'text-brand'}`}>{sent.has(f.handle) ? 'Sent' : 'Send'}</span>
              </button>
            ))}
          </div>
          {pause && (
            <p className="mt-4 text-center text-xs text-ink-soft">The Reality Check label travels with the post wherever you send it.</p>
          )}
        </div>
      )}
    </Modal>
  )
}
