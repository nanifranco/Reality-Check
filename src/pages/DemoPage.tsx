import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Bell,
  Compass,
  FlaskConical,
  Home,
  PlusSquare,
  Presentation,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  User,
} from 'lucide-react'
import { FeedPreferencesPanel } from '../components/FeedPreferencesPanel'
import { GuidedDemo } from '../components/GuidedDemo'
import { LogoMark } from '../components/Logo'
import { PostCard } from '../components/PostCard'
import { ProvenanceDrawer } from '../components/ProvenanceDrawer'
import { ProvenanceLabel, SimulatedTag } from '../components/ProvenanceLabel'
import { PublishFlow } from '../components/PublishFlow'
import { SafetyCenter } from '../components/SafetyCenter'
import { SignatureLab } from '../components/SignatureLab'
import { useDemo, type DemoTab } from '../context/DemoContext'
import { GUIDE_STEPS } from '../data/guideSteps'
import { DEMO_POSTS } from '../data/posts'
import { filterFeed } from '../services/feedService'
import { CLASS_SHORT_HELP } from '../services/provenanceService'
import type { Post, ProvenanceClass } from '../types'

const TABS: { id: DemoTab; label: string; Icon: typeof Home; rc?: boolean }[] = [
  { id: 'feed', label: 'Home feed', Icon: Home },
  { id: 'create', label: 'Create', Icon: PlusSquare },
  { id: 'signatures', label: 'Signature reader', Icon: ScanLine, rc: true },
  { id: 'safety', label: 'Safety center', Icon: ShieldCheck, rc: true },
]

function Legend() {
  const classes: ProvenanceClass[] = ['no-indicators', 'ai-modified', 'ai-generated', 'unverified']
  return (
    <section className="card p-4" aria-labelledby="legend-title">
      <h2 id="legend-title" className="px-1 text-sm font-bold">
        What the labels mean
      </h2>
      <ul className="mt-3 space-y-3">
        {classes.map((c) => (
          <li key={c} className="px-1">
            <ProvenanceLabel value={c} size="sm" />
            <p className="mt-1 text-xs text-ink-soft">{CLASS_SHORT_HELP[c]}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function DemoPage() {
  const { prefs, userPosts, tab, setTab, markEvent, guideOpen, setGuideOpen, guideStep, resetKey, resetDemo } = useDemo()
  const [inspect, setInspect] = useState<Post | null>(null)
  const highlight = guideOpen ? GUIDE_STEPS[guideStep].target : null

  const allPosts = useMemo(() => [...userPosts, ...DEMO_POSTS], [userPosts])
  const { visible, hidden } = useMemo(() => filterFeed(allPosts, prefs), [allPosts, prefs])

  const onReveal = useCallback(() => markEvent('revealed'), [markEvent])
  const closeInspect = useCallback(() => setInspect(null), [])

  useEffect(() => {
    document.title = 'Interactive demo — Reality Check'
  }, [])

  return (
    <div className="bg-mist/70 pb-28">
      {/* Intro strip */}
      <div className="border-b border-line bg-white">
        <div className="container-page flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="eyebrow">Interactive demo</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">Reality Check inside a social platform</h1>
            <p className="mt-1 max-w-2xl text-sm text-ink-soft">
              “Orbit” is a fictional social network used to show how platforms could integrate Reality Check. Interactions
              are functional; AI detection, provenance verification and moderation results are{' '}
              <SimulatedTag className="align-middle" />.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => setGuideOpen(true)} className="btn-primary">
              <Presentation className="size-4" aria-hidden /> Start guided demo
            </button>
            <button type="button" onClick={resetDemo} className="btn-secondary">
              <RotateCcw className="size-4" aria-hidden /> Reset demo
            </button>
          </div>
        </div>
      </div>

      {/* Platform frame */}
      <div className="container-page pt-6">
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          {/* Fake platform top bar */}
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-full bg-ink text-sm font-black text-white">O</span>
              <span className="text-lg font-extrabold tracking-tight">orbit</span>
              <span className="ml-2 hidden items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand sm:inline-flex">
                <LogoMark className="size-3.5" /> Reality Check integrated
              </span>
            </div>
            <div className="flex items-center gap-1 text-ink-soft">
              <span className="btn-ghost p-2" aria-hidden><Compass className="size-5" /></span>
              <span className="btn-ghost p-2" aria-hidden><Bell className="size-5" /></span>
              <span className="grid size-8 place-items-center rounded-full bg-brand text-xs font-bold text-white" aria-hidden>Y</span>
            </div>
          </div>

          {/* Mobile tabs */}
          <nav className="flex gap-1 overflow-x-auto border-b border-line px-2 py-2 lg:hidden" aria-label="Demo sections">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                aria-current={tab === id ? 'page' : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium ${
                  tab === id ? 'bg-brand-50 text-brand' : 'text-ink-soft'
                }`}
              >
                <Icon className="size-4" aria-hidden /> {label}
              </button>
            ))}
          </nav>

          <div className="grid lg:grid-cols-[220px_1fr]">
            {/* Desktop sidebar */}
            <nav className="hidden border-r border-line p-3 lg:block" aria-label="Demo sections">
              <ul className="space-y-1">
                {TABS.filter((t) => !t.rc).map(({ id, label, Icon }) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setTab(id)}
                      aria-current={tab === id ? 'page' : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        tab === id ? 'bg-mist text-ink' : 'text-ink-soft hover:bg-mist'
                      }`}
                    >
                      <Icon className="size-5" aria-hidden /> {label}
                    </button>
                  </li>
                ))}
                <li className="flex items-center gap-3 px-3 py-2.5 text-sm text-ink-soft/60">
                  <User className="size-5" aria-hidden /> Profile
                </li>
              </ul>
              <p className="mt-5 mb-1 flex items-center gap-1.5 px-3 text-[11px] font-semibold tracking-wide text-brand uppercase">
                <LogoMark className="size-3.5" /> Reality Check
              </p>
              <ul className="space-y-1">
                {TABS.filter((t) => t.rc).map(({ id, label, Icon }) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setTab(id)}
                      aria-current={tab === id ? 'page' : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        tab === id ? 'bg-brand-50 text-brand' : 'text-ink-soft hover:bg-mist'
                      }`}
                    >
                      <Icon className="size-5" aria-hidden /> {label}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-xl bg-mist p-3 text-xs text-ink-soft">
                <FlaskConical className="mb-1 size-4 text-brand" aria-hidden />
                Prototype for a university proposal. No data leaves your browser.
              </div>
            </nav>

            <div key={resetKey} className="min-w-0 bg-mist/40 p-3 sm:p-5">
              {tab === 'feed' && (
                <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
                  <div className="order-2 xl:order-1">
                    <div id="demo-feed" className={`mx-auto max-w-xl space-y-5 ${highlight === 'demo-feed' ? 'guide-target' : ''}`}>
                      {hidden.length > 0 && (
                        <div className="rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink-soft" role="status">
                          <strong className="text-ink">{hidden.length}</strong> post{hidden.length === 1 ? '' : 's'} hidden by your
                          preferences.{' '}
                          <a
                            href="#feed-preferences"
                            onClick={(e) => {
                              e.preventDefault()
                              document.getElementById('feed-preferences')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                            }}
                            className="font-semibold text-brand hover:underline"
                          >
                            Change
                          </a>
                        </div>
                      )}
                      {visible.map((p) => (
                        <PostCard key={p.id} post={p} onInspect={setInspect} onReveal={onReveal} highlight={highlight} />
                      ))}
                      {visible.length === 0 && (
                        <p className="card p-6 text-center text-sm text-ink-soft">All posts are hidden by your preferences.</p>
                      )}
                    </div>
                  </div>
                  <aside className="order-1 space-y-4 xl:order-2 xl:sticky xl:top-20 xl:self-start">
                    <FeedPreferencesPanel hiddenCount={hidden.length} highlight={highlight === 'feed-preferences'} />
                    <div className="hidden xl:block">
                      <Legend />
                    </div>
                  </aside>
                </div>
              )}
              {tab === 'create' && <PublishFlow preloadSample={guideOpen} highlight={highlight === 'publish-flow'} />}
              {tab === 'signatures' && <SignatureLab />}
              {tab === 'safety' && <SafetyCenter highlightId={highlight} />}
            </div>
          </div>
        </div>
      </div>

      <ProvenanceDrawer post={inspect} onClose={closeInspect} />
      <GuidedDemo />
    </div>
  )
}
