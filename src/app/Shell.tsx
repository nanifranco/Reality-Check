import { useEffect, useState } from 'react'
import { Bell, BookOpen, Home, PlusSquare, RotateCcw, ScanFace, SlidersHorizontal } from 'lucide-react'
import { Logo } from '../components/Logo'
import { PERSPECTIVES } from '../data/content'
import { GUIDE } from '../data/guide'
import { CreateScreen } from '../screens/CreateScreen'
import { FeedScreen } from '../screens/FeedScreen'
import { HowItWorks } from '../screens/HowItWorks'
import { NotificationsScreen } from '../screens/NotificationsScreen'
import { PreferencesScreen } from '../screens/PreferencesScreen'
import { ShieldScreen } from '../screens/ShieldScreen'
import { useStore } from '../state/store'
import type { Perspective, Section } from '../types'
import { Avatar } from '../ui/Label'
import { InfoPanel } from './InfoPanel'
import { PresentationButton, Presenter, usePresenterSteps } from './Presenter'

export const NAV: { id: Section; label: string; short: string; Icon: typeof Home }[] = [
  { id: 'feed', label: 'Social Feed', short: 'Feed', Icon: Home },
  { id: 'create', label: 'Create a Post', short: 'Create', Icon: PlusSquare },
  { id: 'preferences', label: 'Content Preferences', short: 'Filters', Icon: SlidersHorizontal },
  { id: 'shield', label: 'Identity Shield', short: 'Shield', Icon: ScanFace },
  { id: 'notifications', label: 'Notifications', short: 'Alerts', Icon: Bell },
  { id: 'how', label: 'How Reality Check Works', short: 'How', Icon: BookOpen },
]

function useIsDesktop() {
  const q = '(min-width: 1024px)'
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

function PerspectiveSwitch({ compact = false }: { compact?: boolean }) {
  const { perspective, setPerspective } = useStore()
  return (
    <div role="radiogroup" aria-label="Perspective" className="inline-flex rounded-xl border border-line bg-white p-1">
      {(Object.keys(PERSPECTIVES) as Perspective[]).map((p) => {
        const P = PERSPECTIVES[p]
        const active = perspective === p
        return (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setPerspective(p)}
            title={P.description}
            className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${active ? 'bg-brand text-white' : 'text-ink-soft hover:bg-mist'}`}
          >
            <Avatar author={P.who} size="xs" />
            <span className={compact ? 'text-[11px]' : ''}>
              {compact ? P.label.replace('Protected person', 'Protected') : P.label}
              <span className={`hidden xl:inline ${active ? 'text-white/70' : 'text-ink-soft/70'}`}> · {P.who.name.split(' ')[0]}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** The fictional platform, rendered inside a phone frame on desktop. */
function Phone({ highlight, isDesktop }: { highlight: string | null; isDesktop: boolean }) {
  const { section, setSection, perspective, notices, resetKey, guideOpen } = useStore()
  const who = PERSPECTIVES[perspective].who
  const unread = notices.filter((n) => !n.read).length
  const tabs = NAV.filter((n) => n.id !== 'how')

  const screen = (
    <>
      {section === 'feed' && <FeedScreen highlight={highlight} isDesktop={isDesktop} />}
      {section === 'create' && <CreateScreen />}
      {section === 'preferences' && <PreferencesScreen highlight={highlight} />}
      {section === 'shield' && <ShieldScreen highlight={highlight} />}
      {section === 'notifications' && <NotificationsScreen highlight={highlight} />}
    </>
  )

  return (
    <div className={isDesktop ? 'rounded-[3rem] bg-ink p-3 shadow-lift' : ''}>
      <div
        id="phone-root"
        className={`relative flex flex-col overflow-hidden bg-white ${
          isDesktop ? 'h-[min(820px,calc(100dvh-150px))] w-[390px] rounded-[2.4rem]' : guideOpen ? 'h-[calc(100dvh-290px)] w-full' : 'h-[calc(100dvh-130px)] w-full'
        }`}
      >
        {isDesktop && (
          <div className="flex items-center justify-between px-7 pt-3 pb-1 text-[11px] font-semibold" aria-hidden>
            <span>9:41</span>
            <span className="h-5 w-24 rounded-full bg-ink" />
            <span>5G ▮▮▮</span>
          </div>
        )}
        <header className="flex items-center justify-between border-b border-line px-4 py-2">
          <span className="text-[22px] font-semibold tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>
            orbit
          </span>
          <span className="flex items-center gap-2 text-[11px] text-ink-soft">
            {who.name}
            <Avatar author={who} size="xs" />
          </span>
        </header>
        <div id="phone-scroll" key={`${resetKey}`} className="flex-1 overflow-y-auto overscroll-contain">
          {screen}
        </div>
        <nav className="flex items-center justify-around border-t border-line bg-white pb-1" aria-label="App">
          {tabs.map(({ id, short, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              aria-current={section === id ? 'page' : undefined}
              className={`relative flex flex-col items-center gap-0.5 px-2 py-2 text-[10px] ${section === id ? 'text-brand' : 'text-ink-soft'}`}
            >
              <Icon className="size-[22px]" strokeWidth={section === id ? 2.4 : 1.8} />
              {short}
              {id === 'notifications' && unread > 0 && (
                <span className="absolute top-1 right-1.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[9px] font-bold text-white">{unread}</span>
              )}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}

export function Shell() {
  const { section, setSection, notices, resetDemo, guideOpen, guideStep, toast } = useStore()
  const isDesktop = useIsDesktop()
  usePresenterSteps()
  const highlight = guideOpen ? (GUIDE[guideStep].target ?? null) : null
  const unread = notices.filter((n) => !n.read).length

  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-3 border-b border-line bg-paper/95 px-4 backdrop-blur-sm lg:px-6">
        <Logo subtitle={isDesktop} />
        <div className="hidden md:block">
          <PerspectiveSwitch />
        </div>
        <div className="flex items-center gap-2">
          {!isDesktop && (
            <button type="button" onClick={() => setSection(section === 'how' ? 'feed' : 'how')} className="btn-ghost px-2 py-2 text-xs" aria-label="How Reality Check works">
              <BookOpen className="size-4" />
            </button>
          )}
          <button type="button" onClick={resetDemo} className="btn-ghost hidden px-3 py-2 text-xs sm:inline-flex">
            <RotateCcw className="size-4" /> Reset
          </button>
          <PresentationButton compact={!isDesktop} />
        </div>
      </header>

      {!isDesktop && (
        <div className="flex justify-center border-b border-line bg-paper py-2 md:hidden">
          <PerspectiveSwitch compact />
        </div>
      )}

      {isDesktop ? (
        <div className={`mx-auto grid max-w-[1440px] gap-8 px-6 pt-6 pb-10 ${section === 'how' ? 'grid-cols-[220px_1fr]' : 'grid-cols-[220px_1fr_340px]'}`}>
          <nav aria-label="Sections" className="sticky top-[84px] self-start">
            <ul className="space-y-1">
              {NAV.map(({ id, label, Icon }) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => setSection(id)}
                    aria-current={section === id ? 'page' : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                      section === id ? 'bg-white font-semibold text-brand shadow-card' : 'text-ink-soft hover:bg-white/70 hover:text-ink'
                    }`}
                  >
                    <Icon className="size-[18px] shrink-0" />
                    <span className="flex-1">{label}</span>
                    {id === 'notifications' && unread > 0 && <span className="rounded-full bg-danger px-1.5 text-[10px] font-bold text-white">{unread}</span>}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-6 px-3 text-[11px] leading-relaxed text-ink-soft">
              Orbit is a fictional platform showing how Reality Check could be integrated into existing social networks.
            </p>
          </nav>

          {section === 'how' ? (
            <main className="space-y-6">
              <div className="max-w-xl">
                <Presenter inline />
              </div>
              <HowItWorks />
            </main>
          ) : (
            <>
              <main className="flex justify-center">
                <Phone highlight={highlight} isDesktop />
              </main>
              <aside className="sticky top-[84px] max-h-[calc(100dvh-100px)] space-y-4 self-start overflow-y-auto pb-4">
                <Presenter inline />
                <InfoPanel />
              </aside>
            </>
          )}
        </div>
      ) : section === 'how' ? (
        <main className={`px-4 py-6 ${guideOpen ? 'pb-40' : ''}`}>
          <HowItWorks />
        </main>
      ) : (
        <main className="mx-auto max-w-md">
          <Phone highlight={highlight} isDesktop={false} />
        </main>
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-[60] flex justify-center px-4" role="status">
          <p className="animate-slide-up rounded-full bg-brand px-4 py-2.5 text-sm font-medium text-white shadow-lift">{toast}</p>
        </div>
      )}
      {!isDesktop && <Presenter />}
    </div>
  )
}
