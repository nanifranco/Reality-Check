import { useEffect } from 'react'
import { Ban, Bell, CircleCheck, Clock3, ScanFace, ShieldCheck } from 'lucide-react'
import { useStore, type Notice } from '../state/store'

const ICON: Record<Notice['kind'], typeof Bell> = {
  identity: ScanFace,
  review: Clock3,
  blocked: Ban,
  published: CircleCheck,
  shield: ShieldCheck,
}

export function NotificationsScreen() {
  const { notices, reviews, markAllRead, setSection, decisions, requestImages } = useStore()
  useEffect(() => {
    markAllRead()
  }, [notices.length, markAllRead])

  const list = notices

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold">Notifications</h2>
      {list.length === 0 ? (
        <div className="mt-10 flex flex-col items-center text-center text-sm text-ink-soft">
          <Bell className="size-8" />
          <p className="mt-2">No notifications yet.</p>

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
                    onClick={() => setSection('shield')}
                    className="w-full overflow-hidden rounded-2xl border border-brand-100 bg-white text-left"
                  >
                    <span className="flex items-center gap-2 bg-brand-50 px-3 py-2.5 text-sm font-medium">
                      <ScanFace className="size-4 shrink-0 text-brand" /> Someone wants to post this about you
                    </span>
                    {requestImages[n.refId] && (
                      <img src={requestImages[n.refId]} alt="" className={`block w-full ${d === 'declined' ? 'opacity-40 grayscale' : ''}`} />
                    )}
                    <span className={`block px-3 py-2.5 text-xs font-semibold ${d === 'accepted' ? 'text-ok' : d === 'declined' ? 'text-danger' : 'text-brand'}`}>
                      {d === 'accepted' ? 'Accepted · published' : d === 'declined' ? 'Declined · not published' : 'Accept or decline →'}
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
