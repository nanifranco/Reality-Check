import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Hand, Plus, ShieldCheck, SlidersHorizontal, Tags, X } from 'lucide-react'
import { LogoMark } from '../components/Logo'
import { ProvenanceLabel } from '../components/ProvenanceLabel'
import { useDemo } from '../context/DemoContext'
import { DEMO_POSTS } from '../data/posts'
import { postClass } from '../services/feedService'
import type { Post } from '../types'
import { Avatar } from './Avatar'

type Slide =
  | { kind: 'tip'; Icon: typeof Hand; title: string; text: string; cta?: 'settings' | 'create' }
  | { kind: 'post'; post: Post }

interface Story {
  id: string
  handle: string
  author: Post['author']
  slides: Slide[]
}

const RC_AUTHOR: Post['author'] = { name: 'Reality Check', handle: 'realitycheck', initials: 'RC', tone: 'bg-brand text-white', verified: true }

const STORIES: Story[] = [
  {
    id: 'rc',
    handle: 'realitycheck',
    author: RC_AUTHOR,
    slides: [
      { kind: 'tip', Icon: Tags, title: 'Every post now has a label', text: 'Labels come from digital signatures that AI companies embed in what their tools create or edit.' },
      { kind: 'tip', Icon: Hand, title: 'Hold to reveal the original', text: 'Press and hold any AI-modified photo to see what it looked like before. Let go to go back.' },
      { kind: 'tip', Icon: SlidersHorizontal, title: 'Your feed, your choice', text: 'Decide whether you want to see AI-generated or AI-modified content.', cta: 'settings' },
      { kind: 'tip', Icon: ShieldCheck, title: 'Scams stopped before they spread', text: 'Impersonation, financial scams and non-consensual content are checked before posting — with appeals.', cta: 'create' },
    ],
  },
  ...['p-psa', 'p-crowd', 'p-memecat', 'p-memerally', 'p-rainbow', 'p-ailake'].map((id) => {
    const post = DEMO_POSTS.find((p) => p.id === id)!
    return { id, handle: post.author.handle, author: post.author, slides: [{ kind: 'post', post } as Slide] }
  }),
]

const DURATION = 5000

function StoryViewer({ startIndex, onClose }: { startIndex: number; onClose: () => void }) {
  const { setModal } = useDemo()
  const [storyIdx, setStoryIdx] = useState(startIndex)
  const [slideIdx, setSlideIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const story = STORIES[storyIdx]
  const slide = story.slides[slideIdx]

  const next = () => {
    if (slideIdx < story.slides.length - 1) setSlideIdx(slideIdx + 1)
    else if (storyIdx < STORIES.length - 1) {
      setStoryIdx(storyIdx + 1)
      setSlideIdx(0)
    } else onClose()
  }
  const prev = () => {
    if (slideIdx > 0) setSlideIdx(slideIdx - 1)
    else if (storyIdx > 0) {
      setStoryIdx(storyIdx - 1)
      setSlideIdx(0)
    }
  }

  useEffect(() => {
    if (paused) return
    const t = window.setTimeout(next, DURATION)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyIdx, slideIdx, paused])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#1a1a1a]" role="dialog" aria-modal="true" aria-label={`Story by ${story.handle}`}>
      <button type="button" onClick={onClose} className="absolute top-4 right-4 z-10 text-white" aria-label="Close story">
        <X className="size-7" />
      </button>
      <button type="button" onClick={prev} className="absolute left-4 hidden size-9 place-items-center rounded-full bg-white/80 sm:grid" aria-label="Previous">
        <ChevronLeft className="size-5" />
      </button>
      <button type="button" onClick={next} className="absolute right-4 hidden size-9 place-items-center rounded-full bg-white/80 sm:grid" aria-label="Next">
        <ChevronRight className="size-5" />
      </button>

      <div
        className="no-callout relative h-dvh w-full overflow-hidden bg-ink select-none sm:h-[86dvh] sm:max-h-[860px] sm:w-auto sm:aspect-[9/16] sm:rounded-xl"
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* progress */}
        <div className="absolute inset-x-2 top-2 z-10 flex gap-1">
          {story.slides.map((_, i) => (
            <div key={i} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/35">
              {i < slideIdx && <div className="h-full w-full bg-white" />}
              {i === slideIdx && (
                <div
                  key={`${storyIdx}-${slideIdx}`}
                  className="h-full animate-story bg-white"
                  style={{ animationDuration: `${DURATION}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                />
              )}
            </div>
          ))}
        </div>
        <div className="absolute inset-x-3 top-5 z-10 flex items-center gap-2 text-white">
          <Avatar author={story.author} size="xs" />
          <span className="text-sm font-semibold">{story.handle}</span>
        </div>

        {slide.kind === 'tip' ? (
          <div className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-brand to-brand-700 px-8 text-center text-white">
            <LogoMark className="mb-6 size-12" />
            <slide.Icon className="size-14 text-sky" aria-hidden />
            <h3 className="mt-6 text-2xl font-bold">{slide.title}</h3>
            <p className="mt-3 text-base text-white/85">{slide.text}</p>
            {slide.cta && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  onClose()
                  setModal(slide.cta === 'settings' ? 'settings' : 'create')
                }}
                className="mt-8 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand"
              >
                {slide.cta === 'settings' ? 'Open content preferences' : 'Try posting something'}
              </button>
            )}
          </div>
        ) : (
          <div className="flex h-full items-center bg-black">
            <img src={slide.post.image} alt={slide.post.imageAlt} className="w-full" draggable={false} />
            <div className="absolute inset-x-3 bottom-6 space-y-2">
              <ProvenanceLabel value={postClass(slide.post)} />
              <p className="text-sm text-white drop-shadow">{slide.post.caption}</p>
            </div>
          </div>
        )}

        {/* tap zones (mobile) */}
        <button type="button" className="absolute inset-y-16 left-0 w-1/3" onClick={prev} aria-label="Previous" tabIndex={-1} />
        <button type="button" className="absolute inset-y-16 right-0 w-1/3" onClick={next} aria-label="Next" tabIndex={-1} />
      </div>
    </div>
  )
}

export function Stories() {
  const { setModal } = useDemo()
  const [open, setOpen] = useState<number | null>(null)
  const [seen, setSeen] = useState<Set<string>>(new Set())

  return (
    <>
      <div className="no-scrollbar flex gap-4 overflow-x-auto px-3 py-3" role="list" aria-label="Stories">
        <button type="button" onClick={() => setModal('create')} className="flex w-16 shrink-0 flex-col items-center gap-1" role="listitem">
          <span className="relative">
            <Avatar author={{ initials: 'Y', tone: 'bg-brand text-white' }} size="md" />
            <span className="absolute -right-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full border-2 border-white bg-brand text-white">
              <Plus className="size-3" strokeWidth={3} />
            </span>
          </span>
          <span className="w-full truncate text-center text-xs text-ink-soft">Your story</span>
        </button>
        {STORIES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="listitem"
            onClick={() => {
              setOpen(i)
              setSeen((x) => new Set(x).add(s.id))
            }}
            className="flex w-16 shrink-0 flex-col items-center gap-1"
          >
            <Avatar author={s.author} size="md" ring seen={seen.has(s.id)} />
            <span className="w-full truncate text-center text-xs">{s.handle}</span>
          </button>
        ))}
      </div>
      {open !== null && <StoryViewer startIndex={open} onClose={() => setOpen(null)} />}
    </>
  )
}
