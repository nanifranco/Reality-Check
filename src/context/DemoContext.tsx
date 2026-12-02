import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_PREFERENCES } from '../services/feedService'
import { clearPreferences, loadPreferences, savePreferences } from '../services/storage'
import type { FeedPreferences, Post } from '../types'

export type DemoTab = 'feed' | 'create' | 'signatures' | 'safety'

/** Milestones the guided demo listens for. */
export type DemoEvent =
  | 'feed-opened'
  | 'post-found'
  | 'revealed'
  | 'hid-ai-generated'
  | 'publish-restricted'
  | 'publish-approved'
  | 'harm-blocked'

interface DemoState {
  prefs: FeedPreferences
  setPrefs: (p: FeedPreferences) => void
  userPosts: Post[]
  addUserPost: (p: Post) => void
  tab: DemoTab
  setTab: (t: DemoTab) => void
  events: Set<DemoEvent>
  markEvent: (e: DemoEvent) => void
  guideOpen: boolean
  setGuideOpen: (o: boolean) => void
  guideStep: number
  setGuideStep: (n: number) => void
  /** Increments on reset; used as a React key to remount stateful widgets. */
  resetKey: number
  resetDemo: () => void
}

const Ctx = createContext<DemoState | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefsState] = useState<FeedPreferences>(() => loadPreferences())
  const [userPosts, setUserPosts] = useState<Post[]>([])
  const [tab, setTab] = useState<DemoTab>('feed')
  const [events, setEvents] = useState<Set<DemoEvent>>(new Set())
  const [guideOpen, setGuideOpen] = useState(false)
  const [guideStep, setGuideStep] = useState(0)
  const [resetKey, setResetKey] = useState(0)

  useEffect(() => {
    savePreferences(prefs)
  }, [prefs])

  const setPrefs = useCallback((p: FeedPreferences) => {
    setPrefsState(p)
    if (p.hideAiGenerated) setEvents((s) => (s.has('hid-ai-generated') ? s : new Set(s).add('hid-ai-generated')))
  }, [])

  const markEvent = useCallback((e: DemoEvent) => {
    setEvents((s) => (s.has(e) ? s : new Set(s).add(e)))
  }, [])

  const addUserPost = useCallback((p: Post) => setUserPosts((ps) => [p, ...ps]), [])

  const resetDemo = useCallback(() => {
    clearPreferences()
    setPrefsState({ ...DEFAULT_PREFERENCES })
    setUserPosts([])
    setEvents(new Set())
    setTab('feed')
    setGuideStep(0)
    setResetKey((k) => k + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const value = useMemo<DemoState>(
    () => ({
      prefs,
      setPrefs,
      userPosts,
      addUserPost,
      tab,
      setTab,
      events,
      markEvent,
      guideOpen,
      setGuideOpen,
      guideStep,
      setGuideStep,
      resetKey,
      resetDemo,
    }),
    [prefs, setPrefs, userPosts, addUserPost, tab, events, markEvent, guideOpen, guideStep, resetKey, resetDemo],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDemo() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>')
  return ctx
}
