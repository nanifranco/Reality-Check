import { useMemo, useState } from 'react'
import { CircleAlert, EyeOff, SlidersHorizontal } from 'lucide-react'
import { FEED } from '../data/content'
import { CLASS_NAME, FALSE_CONFIDENCE_NOTICE } from '../services/labels'
import { isVisible } from '../services/feedService'
import { useStore } from '../state/store'
import { PostCard } from './PostCard'

export function FeedScreen({ highlight, isDesktop }: { highlight: string | null; isDesktop: boolean }) {
  const { prefs, userPosts, setSection } = useStore()
  const [shown, setShown] = useState<Set<string>>(new Set())
  const posts = useMemo(() => [...userPosts, ...FEED], [userPosts])
  const hidden = posts.filter((p) => !isVisible(p, prefs)).length
  const filtersOn = prefs.hideAiGenerated || prefs.hideAiModified

  return (
    <div>
      <div id="feed-top" className={highlight === 'feed-top' ? 'guide-target' : ''}>
        {/* Stories-like row of accounts */}
        <div className="no-scrollbar flex gap-3 overflow-x-auto border-b border-line px-3 py-3">
          {posts.slice(0, 8).map((p) => (
            <div key={p.id} className="flex w-14 shrink-0 flex-col items-center gap-1">
              <span className="rounded-full p-[2px] ring-[1.5px] ring-sky">
                <img src={p.image} alt="" className="size-12 rounded-full object-cover" />
              </span>
              <span className="w-full truncate text-center text-[10px] text-ink-soft">{p.author.handle}</span>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setSection('preferences')}
          className="flex w-full items-center gap-2 border-b border-line bg-paper px-3 py-2 text-left text-xs text-ink-soft"
        >
          <SlidersHorizontal className="size-3.5 text-brand" />
          <span className="flex-1">
            AI content filters: <strong className="text-ink">{filtersOn ? `On · ${hidden} hidden` : 'Off'}</strong>
          </span>
          <span className="font-medium text-brand">Preferences</span>
        </button>
      </div>

      {posts.map((p) =>
        isVisible(p, prefs) || shown.has(p.id) ? (
          <PostCard key={p.id} post={p} highlight={highlight} isDesktop={isDesktop} />
        ) : (
          <div key={p.id} className="flex items-center gap-2 border-b border-line bg-paper px-3 py-3 text-xs text-ink-soft">
            <EyeOff className="size-4 shrink-0" />
            <span className="flex-1">
              Hidden by your preferences · {CLASS_NAME[p.analysis.contentClass]}
            </span>
            <button type="button" onClick={() => setShown((s) => new Set(s).add(p.id))} className="font-medium text-brand">
              Show
            </button>
          </div>
        ),
      )}

      <p className="flex items-start gap-2 px-4 py-6 text-xs text-ink-soft">
        <CircleAlert className="mt-0.5 size-3.5 shrink-0" /> {FALSE_CONFIDENCE_NOTICE}
      </p>
    </div>
  )
}
