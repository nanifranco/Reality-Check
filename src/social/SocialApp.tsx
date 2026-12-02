import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Compass,
  EyeOff,
  Home,
  Menu,
  MessageCircle,
  PlusSquare,
  RotateCcw,
  ScanFace,
  Search,
  SlidersHorizontal,
  User,
} from 'lucide-react'
import { GuidedDemo } from '../components/GuidedDemo'
import { LogoMark } from '../components/Logo'
import { SimulatedTag } from '../components/ProvenanceLabel'
import { useDemo, type View } from '../context/DemoContext'
import { GUIDE_STEPS } from '../data/guideSteps'
import { DEMO_POSTS } from '../data/posts'
import { isVisible, postClass } from '../services/feedService'
import { CLASS_LABEL } from '../services/provenanceService'
import type { Post } from '../types'
import { Avatar } from './Avatar'
import { ContentPreferences, PreferenceToggles } from './ContentPreferences'
import { CreatePostModal } from './CreatePostModal'
import { FeedPost } from './FeedPost'
import { PostGrid, ProfileView } from './Grid'
import { ProvenanceSheet } from './ProvenanceSheet'
import { ShieldView } from './ShieldView'
import { Stories } from './Stories'

function Wordmark({ className = '' }: { className?: string }) {
  return <span className={`text-[26px] font-extrabold tracking-tight ${className}`}>orbit</span>
}

function HiddenPost({ post, onShow }: { post: Post; onShow: () => void }) {
  const { setModal } = useDemo()
  return (
    <div className="mx-3 flex items-center gap-3 rounded-xl border border-dashed border-line bg-mist/60 px-4 py-3 sm:mx-0">
      <EyeOff className="size-5 shrink-0 text-ink-soft" aria-hidden />
      <p className="min-w-0 flex-1 text-sm text-ink-soft">
        Post from <strong className="text-ink">{post.author.handle}</strong> hidden · {CLASS_LABEL[postClass(post)]}
      </p>
      <button type="button" onClick={onShow} className="text-xs font-semibold text-brand">
        Show
      </button>
      <button type="button" onClick={() => setModal('settings')} className="text-xs font-semibold text-ink-soft">
        Settings
      </button>
    </div>
  )
}

const SUGGESTED = DEMO_POSTS.filter((p, i, a) => a.findIndex((q) => q.author.handle === p.author.handle) === i).slice(0, 4)

export function SocialApp() {
  const { prefs, userPosts, view, setView, setModal, markEvent, guideOpen, setGuideOpen, guideStep, resetKey, resetDemo, toast } = useDemo()
  const [inspect, setInspect] = useState<Post | null>(null)
  const [shown, setShown] = useState<Set<string>>(new Set())
  const highlight = guideOpen ? GUIDE_STEPS[guideStep].target : null

  // Create-flow key/preset for the guided demo: remount only at steps that start a new example.
  let presetIdx = -1
  if (guideOpen) for (let i = guideStep; i >= 0; i--) if (GUIDE_STEPS[i].preset) { presetIdx = i; break }
  const preset = presetIdx >= 0 ? GUIDE_STEPS[presetIdx].preset : undefined
  const createKey = `${resetKey}-${presetIdx}`

  const all = useMemo(() => [...userPosts, ...DEMO_POSTS], [userPosts])
  const hiddenCount = all.filter((p) => !isVisible(p, prefs)).length
  const onReveal = useCallback(() => markEvent('revealed'), [markEvent])
  const closeInspect = useCallback(() => setInspect(null), [])

  useEffect(() => {
    setShown(new Set())
  }, [prefs, resetKey])

  const nav: { id: View | 'create' | 'settings'; label: string; Icon: typeof Home }[] = [
    { id: 'home', label: 'Home', Icon: Home },
    { id: 'explore', label: 'Explore', Icon: Compass },
    { id: 'create', label: 'Create', Icon: PlusSquare },
    { id: 'settings', label: 'Content preferences', Icon: SlidersHorizontal },
    { id: 'shield', label: 'Likeness Shield', Icon: ScanFace },
    { id: 'profile', label: 'Profile', Icon: User },
  ]
  const go = (id: (typeof nav)[number]['id']) => {
    if (id === 'create' || id === 'settings') setModal(id)
    else {
      setView(id)
      window.scrollTo({ top: 0 })
    }
  }

  return (
    <div className="min-h-dvh bg-white">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col border-r border-line bg-white px-3 py-6 md:flex xl:w-[244px]">
        <button type="button" onClick={() => go('home')} className="mb-8 px-3 text-left" aria-label="Home">
          <Wordmark className="hidden xl:inline" />
          <span className="grid size-8 place-items-center rounded-lg bg-ink text-sm font-black text-white xl:hidden">o</span>
        </button>
        <nav className="flex flex-1 flex-col gap-1" aria-label="Main">
          {nav.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => go(id)}
              aria-current={view === id ? 'page' : undefined}
              className={`flex items-center gap-4 rounded-lg p-3 text-[15px] hover:bg-mist ${view === id ? 'font-bold' : ''}`}
            >
              <Icon className={`size-6 shrink-0 ${id === 'settings' || id === 'shield' ? 'text-brand' : ''}`} strokeWidth={view === id ? 2.5 : 2} aria-hidden />
              <span className="hidden xl:inline">{label}</span>
            </button>
          ))}
        </nav>
        <div className="space-y-1">
          <button type="button" onClick={resetDemo} className="flex w-full items-center gap-4 rounded-lg p-3 text-[15px] text-ink-soft hover:bg-mist">
            <RotateCcw className="size-6 shrink-0" aria-hidden />
            <span className="hidden xl:inline">Reset demo</span>
          </button>
          <button type="button" className="flex w-full items-center gap-4 rounded-lg p-3 text-[15px] hover:bg-mist">
            <Menu className="size-6 shrink-0" aria-hidden />
            <span className="hidden xl:inline">More</span>
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white px-4 md:hidden">
        <Wordmark />
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setView('shield')} className="grid size-10 place-items-center" aria-label="Likeness Shield">
            <ScanFace className="size-6 text-brand" />
          </button>
          <button type="button" onClick={() => setModal('settings')} className="grid size-10 place-items-center" aria-label="Content preferences">
            <SlidersHorizontal className="size-6 text-brand" />
          </button>
          <span className="grid size-10 place-items-center" aria-hidden><MessageCircle className="size-6 -scale-x-100" /></span>
        </div>
      </header>

      <main key={resetKey} className="pb-20 md:pb-10 md:pl-[72px] xl:pl-[244px]">
        {view === 'home' && (
          <div className="mx-auto flex max-w-[935px] justify-center gap-16 md:pt-6">
            <div className="w-full max-w-[470px]">
              <Stories />

              {/* Reality Check integration banner */}
              <button
                type="button"
                onClick={() => setModal('settings')}
                className="mx-3 mb-3 flex w-[calc(100%-1.5rem)] items-center gap-3 rounded-xl border border-brand-100 bg-brand-50 px-3.5 py-2.5 text-left sm:mx-0 sm:w-full"
              >
                <LogoMark className="size-7 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">
                    {hiddenCount === 0 ? 'Showing all content' : `${hiddenCount} post${hiddenCount === 1 ? '' : 's'} hidden by your preferences`}
                  </span>
                  <span className="block text-xs text-ink-soft">Labels by Reality Check · Tap to choose what you see</span>
                </span>
                <SlidersHorizontal className="size-5 text-brand" aria-hidden />
              </button>

              <div id="feed" className={`space-y-4 ${highlight === 'feed' ? 'guide-target' : ''}`}>
                {all.map((p) =>
                  isVisible(p, prefs) || shown.has(p.id) ? (
                    <FeedPost key={p.id} post={p} onInspect={setInspect} onReveal={onReveal} highlight={highlight} />
                  ) : (
                    <HiddenPost key={p.id} post={p} onShow={() => setShown((s) => new Set(s).add(p.id))} />
                  ),
                )}
                <p className="py-8 text-center text-sm text-ink-soft">You’re all caught up ✓</p>
              </div>
            </div>

            {/* Right column (desktop) */}
            <aside className="hidden w-[320px] shrink-0 pt-6 lg:block">
              <div className="sticky top-6 space-y-6">
                <div className="flex items-center gap-3">
                  <Avatar author={{ initials: 'Y', tone: 'bg-brand text-white' }} size="sm" />
                  <div className="flex-1 text-sm leading-tight">
                    <p className="font-semibold">you</p>
                    <p className="text-ink-soft">Demo account</p>
                  </div>
                  <button type="button" onClick={() => setView('profile')} className="text-xs font-semibold text-brand">
                    Profile
                  </button>
                </div>

                <section className="rounded-2xl border border-line p-4" aria-labelledby="quick-prefs">
                  <div className="flex items-center gap-2">
                    <LogoMark className="size-5" />
                    <h2 id="quick-prefs" className="text-sm font-semibold">
                      Your feed, your choice
                    </h2>
                  </div>
                  <div className="mt-2">
                    <PreferenceToggles compact />
                  </div>
                  <button type="button" onClick={() => setModal('settings')} className="mt-2 text-xs font-semibold text-brand">
                    See preview & details
                  </button>
                </section>

                <section>
                  <p className="text-sm font-semibold text-ink-soft">Suggested for you</p>
                  <ul className="mt-3 space-y-3">
                    {SUGGESTED.map((p) => (
                      <li key={p.author.handle} className="flex items-center gap-3">
                        <Avatar author={p.author} size="sm" />
                        <div className="min-w-0 flex-1 text-sm leading-tight">
                          <p className="truncate font-semibold">{p.author.handle}</p>
                          <p className="truncate text-xs text-ink-soft">{p.author.name}</p>
                        </div>
                        <button type="button" className="text-xs font-semibold text-brand">Follow</button>
                      </li>
                    ))}
                  </ul>
                </section>

                <div className="space-y-2 text-[11px] text-ink-soft">
                  <p>
                    Orbit is a fictional platform showing how <strong>Reality Check</strong> could be integrated. A proposal for
                    <em> AI, Robots, Virtual Humans, and People</em> · SKKU.
                  </p>
                  <p className="flex items-center gap-1.5">
                    Signatures, verification & moderation are <SimulatedTag />
                  </p>
                  <button type="button" onClick={() => setGuideOpen(true)} className="font-semibold text-brand">
                    Start guided demo
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {view === 'explore' && (
          <div className="mx-auto max-w-[935px] md:px-4 md:pt-6">
            <div className="flex items-center gap-2 p-3 md:px-0">
              <div className="flex flex-1 items-center gap-2 rounded-lg bg-mist px-3 py-2 text-sm text-ink-soft">
                <Search className="size-4" /> Search
              </div>
              <button type="button" onClick={() => setModal('settings')} className="btn-secondary py-2 text-xs">
                <SlidersHorizontal className="size-4" /> Filters
              </button>
            </div>
            <PostGrid posts={all.filter((p) => isVisible(p, prefs))} onInspect={setInspect} />
          </div>
        )}

        {view === 'profile' && <ProfileView onInspect={setInspect} />}
        {view === 'shield' && <ShieldView />}
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-around border-t border-line bg-white md:hidden" aria-label="Main">
        {nav
          .filter((n) => n.id !== 'settings' && n.id !== 'shield')
          .map(({ id, label, Icon }) => (
            <button key={id} type="button" onClick={() => go(id)} aria-label={label} aria-current={view === id ? 'page' : undefined} className="grid size-12 place-items-center">
              {id === 'profile' ? (
                <span className={`rounded-full ${view === 'profile' ? 'ring-2 ring-ink ring-offset-1' : ''}`}>
                  <Avatar author={{ initials: 'Y', tone: 'bg-brand text-white' }} size="xs" />
                </span>
              ) : (
                <Icon className="size-6" strokeWidth={view === id ? 2.6 : 2} />
              )}
            </button>
          ))}
      </nav>

      {toast && (
        <div className="fixed inset-x-0 bottom-20 z-[80] flex justify-center md:bottom-8" role="status">
          <p className="animate-slide-up rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-lift">{toast}</p>
        </div>
      )}

      <ProvenanceSheet post={inspect} onClose={closeInspect} />
      <ContentPreferences />
      <CreatePostModal key={createKey} preset={preset} />
      <GuidedDemo />
    </div>
  )
}
