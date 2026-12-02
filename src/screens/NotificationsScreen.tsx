import { useEffect, useState } from 'react'
import { Ban, Bell, CircleCheck, Clock3, ScanFace, ShieldCheck } from 'lucide-react'
import { PERSPECTIVES } from '../data/content'
import { useStore, type Notice } from '../state/store'
import type { Perspective } from '../types'

const ICON: Record<Notice['kind'], typeof Bell> = {
  identity: ScanFace,
  review: Clock3,
  blocked: Ban,
  published: CircleCheck,
  shield: ShieldCheck,
}

export function NotificationsScreen() {
  const { notices, perspective, reviews, markAllRead, setSection, setPerspective, decisions } = useStore()
  const [who, setWho] = useState<Perspective | 'all'>(perspective)
  useEffect(() => setWho(perspective), [perspective])
  useEffect(() => {
    markAllRead(who === 'all' ? undefined : who)
  }, [who, notices.length, markAllRead])

  const list = notices.filter((n) => who === 'all' || n.audience === who)

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold">Notifications</h2>
      <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto">
        {(['all', 'viewer', 'creator', 'protected'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setWho(p)}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs ${who === p ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink-soft'}`}
          >
            {p === 'all' ? 'All' : PERSPECTIVES[p].who.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mt-10 flex flex-col items-center text-center text-sm text-ink-soft">
          <Bell className="size-8" />
          <p className="mt-2">No notifications yet.</p>
          {who === 'protected' && <p className="mt-1 text-xs">Activate Identity Shield to start receiving alerts.</p>}
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {list.map((n) => {
            const Icon = ICON[n.kind]
            if (n.kind === 'identity' && n.refId) {
              const d = decisions[n.refId]
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    id={`notice-${n.refId}`}
                    onClick={() => {
                      setPerspective('protected', false)
                      setSection('shield')
                    }}
                    className="flex w-full gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-3 text-left"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white">
                      <ScanFace className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block font-medium">{n.title}</span>
                      <span className="block text-xs text-ink">{n.text}</span>
                      <span className={`mt-1 block text-xs font-semibold ${d === 'accepted' ? 'text-ok' : d === 'declined' ? 'text-danger' : 'text-brand'}`}>
                        {d === 'accepted' ? 'Accepted' : d === 'declined' ? 'Declined' : 'Review post →'}
                      </span>
                    </span>
                  </button>
                </li>
              )
            }
            const review = n.kind === 'review' && n.refId ? reviews.find((r) => r.id === n.refId) : null
            return (
              <li key={n.id} className="flex gap-3 rounded-2xl border border-line bg-white p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium">{n.title}</p>
                  <p className="text-xs text-ink-soft">{n.text}</p>
                  {review && (
                    <p className="mt-1 text-[11px] font-medium text-warn">
                      Status: {review.status === 'decided' ? 'Decided' : review.status === 'assigned' ? 'Reviewer assigned' : review.status === 'queued' ? 'In queue' : 'Received'}
                    </p>
                  )}
                  <p className="mt-1 text-[10px] text-ink-soft">For {PERSPECTIVES[n.audience].who.name}</p>
                </div>
                {n.image && <img src={n.image} alt="" className="size-12 shrink-0 rounded-lg object-cover" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
