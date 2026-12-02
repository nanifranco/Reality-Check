import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_PREFERENCES } from '../services/feedService'
import { clearPreferences, loadPreferences, savePreferences } from '../services/storage'
import type { FeedPreferences, Post } from '../types'

export type View = 'home' | 'explore' | 'profile'
export type Modal = 'none' | 'create' | 'settings'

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
  view: View
  setView: (v: View) => void
  modal: Modal
  setModal: (m: Modal) => void
  events: Set<DemoEvent>
  markEvent: (e: DemoEvent) => void
  guideOpen: boolean
  setGuideOpen: (o: boolean) => void
  guideStep: number
  setGuideStep: (n: number) => void
  toast: string | null
  showToast: (msg: string) => void
  /** Increments on reset; used as a React key to remount stateful widgets. */
  resetKey: number
  resetDemo: () => void
}

const Ctx = createContext<DemoState | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefsState] = useState<FeedPreferences>(() => loadPreferences())
  const [userPosts, setUserPosts] = useState<Post[]>([])
  const [view, setView] = useState<View>('home')
  const [modal, setModal] = useState<Modal>('none')
  const [events, setEvents] = useState<Set<DemoEvent>>(new Set())
  const [guideOpen, setGuideOpen] = useState(false)
  const [guideStep, setGuideStep] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)

  useEffect(() => {
    savePreferences(prefs)
  }, [prefs])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(t)
  }, [toast])

  const markEvent = useCallback((e: DemoEvent) => {
    setEvents((s) => (s.has(e) ? s : new Set(s).add(e)))
  }, [])

  const setPrefs = useCallback(
    (p: FeedPreferences) => {
      setPrefsState(p)
      if (p.hideAiGenerated) markEvent('hid-ai-generated')
    },
    [markEvent],
  )

  const addUserPost = useCallback((p: Post) => setUserPosts((ps) => [p, ...ps]), [])
  const showToast = useCallback((msg: string) => setToast(msg), [])

  const resetDemo = useCallback(() => {
    clearPreferences()
    setPrefsState({ ...DEFAULT_PREFERENCES })
    setUserPosts([])
    setEvents(new Set())
    setView('home')
    setModal('none')
    setGuideStep(0)
    setToast(null)
    setResetKey((k) => k + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const value = useMemo<DemoState>(
    () => ({
      prefs,
      setPrefs,
      userPosts,
      addUserPost,
      view,
      setView,
      modal,
      setModal,
      events,
      markEvent,
      guideOpen,
      setGuideOpen,
      guideStep,
      setGuideStep,
      toast,
      showToast,
      resetKey,
      resetDemo,
    }),
    [prefs, setPrefs, userPosts, addUserPost, view, modal, events, markEvent, guideOpen, guideStep, toast, showToast, resetKey, resetDemo],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDemo() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>')
  return ctx
}
