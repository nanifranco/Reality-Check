import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { IDENTITY_ATTEMPT, PEOPLE, SCENARIOS } from '../data/content'
import { DEFAULT_PREFERENCES } from '../services/feedService'
import { moderate } from '../services/moderationService'
import { clearPreferences, loadPreferences, savePreferences } from '../services/storage'
import type { FeedPreferences, Perspective, Post, Section } from '../types'

export type ShieldStatus = 'off' | 'registering' | 'consent' | 'active'

export interface Attempt {
  id: string
  status: 'awaiting' | 'approved' | 'rejected'
  at: number
}

export interface Review {
  id: string
  scenarioId: string
  title: string
  image: string
  status: 'received' | 'queued' | 'assigned' | 'decided'
  outcome?: string
}

export interface Notice {
  id: string
  kind: 'identity' | 'review' | 'blocked' | 'published' | 'shield'
  audience: Perspective
  title: string
  text: string
  image?: string
  refId?: string
  read: boolean
  at: number
}

/** Milestones the presentation mode listens for. */
export type DemoEvent = 'revealed' | 'inspected' | 'prefs-changed' | 'fraud-blocked' | 'identity-rejected' | 'satire-reviewed' | 'identity-decided'

interface Store {
  perspective: Perspective
  setPerspective: (p: Perspective, goTo?: boolean) => void
  section: Section
  setSection: (s: Section) => void
  prefs: FeedPreferences
  setPrefs: (p: FeedPreferences) => void
  userPosts: Post[]
  publish: (p: Post) => void
  selectedPostId: string | null
  selectPost: (id: string | null) => void
  shield: ShieldStatus
  setShield: (s: ShieldStatus) => void
  registeredAt: number | null
  deleteRegistration: () => void
  attempts: Attempt[]
  simulateAttempt: () => void
  decideAttempt: (id: string, approve: boolean) => void
  reviews: Review[]
  startReview: (scenarioId: string, image: string) => void
  notices: Notice[]
  notify: (n: Omit<Notice, 'id' | 'read' | 'at'>) => void
  markAllRead: (audience?: Perspective) => void
  createPreset: { id: string; nonce: number } | null
  loadScenario: (id: string | null) => void
  events: Set<DemoEvent>
  markEvent: (e: DemoEvent) => void
  guideOpen: boolean
  setGuideOpen: (o: boolean) => void
  guideStep: number
  setGuideStep: (n: number) => void
  toast: string | null
  showToast: (m: string) => void
  resetKey: number
  resetDemo: () => void
}

const Ctx = createContext<Store | null>(null)
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

export function StoreProvider({ children }: { children: ReactNode }) {
  const [perspective, setPerspectiveState] = useState<Perspective>('viewer')
  const [section, setSection] = useState<Section>('feed')
  const [prefs, setPrefsState] = useState<FeedPreferences>(() => loadPreferences())
  const [userPosts, setUserPosts] = useState<Post[]>([])
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)
  const [shield, setShieldState] = useState<ShieldStatus>('off')
  const [registeredAt, setRegisteredAt] = useState<number | null>(null)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [notices, setNotices] = useState<Notice[]>([])
  const [createPreset, setCreatePreset] = useState<Store['createPreset']>(null)
  const [events, setEvents] = useState<Set<DemoEvent>>(new Set())
  const [guideOpen, setGuideOpen] = useState(false)
  const [guideStep, setGuideStep] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const timers = useRef<number[]>([])

  useEffect(() => {
    savePreferences(prefs)
  }, [prefs])
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2800)
    return () => window.clearTimeout(t)
  }, [toast])

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  const markEvent = useCallback((e: DemoEvent) => setEvents((s) => (s.has(e) ? s : new Set(s).add(e))), [])
  const showToast = useCallback((m: string) => setToast(m), [])

  const notify = useCallback((n: Omit<Notice, 'id' | 'read' | 'at'>) => {
    setNotices((list) => [{ ...n, id: uid('n'), read: false, at: Date.now() }, ...list])
  }, [])

  const setPerspective = useCallback((p: Perspective, goTo = true) => {
    setPerspectiveState(p)
    if (goTo) setSection(p === 'viewer' ? 'feed' : p === 'creator' ? 'create' : 'shield')
  }, [])

  const setPrefs = useCallback(
    (p: FeedPreferences) => {
      setPrefsState(p)
      markEvent('prefs-changed')
    },
    [markEvent],
  )

  const publish = useCallback((p: Post) => setUserPosts((ps) => [p, ...ps.filter((x) => x.id !== p.id)]), [])

  const selectPost = useCallback(
    (id: string | null) => {
      setSelectedPostId(id)
      if (id) markEvent('inspected')
    },
    [markEvent],
  )

  const setShield = useCallback(
    (s: ShieldStatus) => {
      setShieldState(s)
      if (s === 'active') {
        setRegisteredAt(Date.now())
        notify({
          kind: 'shield',
          audience: 'protected',
          title: 'Identity Shield is active',
          text: 'Reality Check will ask for your decision before AI-generated content using your likeness is published.',
        })
      }
    },
    [notify],
  )

  const deleteRegistration = useCallback(() => {
    setShieldState('off')
    setRegisteredAt(null)
    setAttempts([])
    showToast('Protection deactivated and registration deleted')
  }, [showToast])

  const simulateAttempt = useCallback(() => {
    const id = uid('att')
    setAttempts((a) => [{ id, status: 'awaiting', at: Date.now() }, ...a])
    notify({
      kind: 'identity',
      audience: 'protected',
      title: 'Identity Shield',
      text: 'Reality Check detected an attempt to publish AI-generated content using your likeness.',
      image: IDENTITY_ATTEMPT.image,
      refId: id,
    })
    showToast('New Identity Shield notification for Hana Lim')
  }, [notify, showToast])

  const decideAttempt = useCallback(
    (id: string, approve: boolean) => {
      setAttempts((a) => a.map((x) => (x.id === id ? { ...x, status: approve ? 'approved' : 'rejected' } : x)))
      markEvent('identity-decided')
      if (!approve) {
        markEvent('identity-rejected')
        showToast('Rejected — the post will not be published')
        return
      }
      // Approval only lifts the consent requirement; other policies still apply.
      const result = moderate({ aiClass: 'ai-generated', depictsRealPerson: true, consent: 'given' })
      if (result.decision === 'approved') {
        publish({
          id: `post-${id}`,
          author: IDENTITY_ATTEMPT.by,
          timeAgo: 'now',
          caption: IDENTITY_ATTEMPT.caption,
          image: IDENTITY_ATTEMPT.image,
          imageAlt: 'AI-generated illustration of Hana Lim on a festival stage.',
          analysis: {
            contentClass: 'ai-generated',
            confidence: 'high',
            tag: 'Shared with consent',
            signature: { available: false },
            findings: ['Face synthesis of Hana Lim detected', 'Hana Lim approved this use through Identity Shield'],
          },
          stats: { likes: 0, comments: 0, shares: 0 },
        })
        notify({
          kind: 'published',
          audience: 'protected',
          title: 'Approved post published',
          text: '@daebong.festival’s post was published on Orbit with an “AI-generated” label.',
          image: IDENTITY_ATTEMPT.image,
        })
        showToast('Approved — published with an AI label')
      }
    },
    [markEvent, notify, publish, showToast],
  )

  const startReview = useCallback(
    (scenarioId: string, image: string) => {
      const sc = SCENARIOS.find((s) => s.id === scenarioId)!
      const id = uid('rev')
      setReviews((r) => [{ id, scenarioId, title: sc.title, image, status: 'received' }, ...r])
      const set = (status: Review['status'], outcome?: string) =>
        setReviews((r) => r.map((x) => (x.id === id ? { ...x, status, outcome: outcome ?? x.outcome } : x)))
      notify({
        kind: 'review',
        audience: 'creator',
        title: 'Held for human review',
        text: `“${sc.title}” will not be shown to anyone until a reviewer decides.`,
        image,
        refId: id,
      })
      later(1800, () => set('queued'))
      later(3800, () => set('assigned'))
      if (scenarioId === 'politician-satire') {
        later(7000, () => {
          set('decided', 'Approved as political satire. Published with the label “AI-generated · Satire”.')
          markEvent('satire-reviewed')
          publish({
            id: `post-${id}`,
            author: PEOPLE.creator,
            timeAgo: 'now',
            caption: sc.caption,
            image,
            imageAlt: 'AI-generated parody video still of a fictional councillor at a podium, labelled satire.',
            isVideo: true,
            analysis: { ...sc.analysis, findings: [...sc.analysis.findings, 'Human reviewer: legitimate political satire'] },
            stats: { likes: 0, comments: 0, shares: 0 },
            userCreated: true,
          })
          notify({
            kind: 'review',
            audience: 'creator',
            title: 'Review complete',
            text: 'Your satire video was approved and published with an “AI-generated · Satire” label.',
            image,
            refId: id,
          })
        })
      }
    },
    [later, markEvent, notify, publish],
  )

  const markAllRead = useCallback((audience?: Perspective) => {
    setNotices((l) => l.map((n) => (!audience || n.audience === audience ? { ...n, read: true } : n)))
  }, [])

  const loadScenario = useCallback((id: string | null) => {
    setCreatePreset(id ? { id, nonce: Date.now() } : null)
  }, [])

  const resetDemo = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    clearPreferences()
    setPrefsState({ ...DEFAULT_PREFERENCES })
    setPerspectiveState('viewer')
    setSection('feed')
    setUserPosts([])
    setSelectedPostId(null)
    setShieldState('off')
    setRegisteredAt(null)
    setAttempts([])
    setReviews([])
    setNotices([])
    setCreatePreset(null)
    setEvents(new Set())
    setGuideStep(0)
    setToast(null)
    setResetKey((k) => k + 1)
  }, [])

  const value = useMemo<Store>(
    () => ({
      perspective,
      setPerspective,
      section,
      setSection,
      prefs,
      setPrefs,
      userPosts,
      publish,
      selectedPostId,
      selectPost,
      shield,
      setShield,
      registeredAt,
      deleteRegistration,
      attempts,
      simulateAttempt,
      decideAttempt,
      reviews,
      startReview,
      notices,
      notify,
      markAllRead,
      createPreset,
      loadScenario,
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
    [
      perspective, setPerspective, section, prefs, setPrefs, userPosts, publish, selectedPostId, selectPost, shield, setShield,
      registeredAt, deleteRegistration, attempts, simulateAttempt, decideAttempt, reviews, startReview, notices, notify, markAllRead,
      createPreset, loadScenario, events, markEvent, guideOpen, guideStep, toast, showToast, resetKey, resetDemo,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside <StoreProvider>')
  return s
}
