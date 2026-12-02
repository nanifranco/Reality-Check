import { Ban, CircleCheck, Clock3 } from 'lucide-react'
import { IDENTITY_ATTEMPT } from '../data/content'
import { useStore, type Attempt } from '../state/store'
import { Avatar } from '../ui/Label'

const STATUS = {
  awaiting: { text: 'On hold — awaiting your decision', cls: 'bg-warn-50 text-warn', Icon: Clock3 },
  approved: { text: 'Published with an “AI-generated” label', cls: 'bg-ok-50 text-ok', Icon: CircleCheck },
  rejected: { text: 'Blocked — will not be published', cls: 'bg-danger-50 text-danger', Icon: Ban },
} as const

/** The Identity Shield notification with preview, details and decision. */
export function IdentityRequest({ attempt, highlight }: { attempt: Attempt; highlight?: boolean }) {
  const { decideAttempt } = useStore()
  const st = STATUS[attempt.status]
  return (
    <article id="identity-request" className={`overflow-hidden rounded-2xl border border-line bg-white ${highlight ? 'guide-target' : ''}`}>
      <p className="bg-brand px-4 py-3 text-sm font-medium text-white">
        Reality Check detected an attempt to publish AI-generated content using your likeness.
      </p>
      <div className="relative">
        <img src={IDENTITY_ATTEMPT.image} alt="Preview of the proposed AI-generated content showing your likeness" className={`block w-full ${attempt.status === 'rejected' ? 'opacity-40 grayscale' : ''}`} />
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-ink">Preview · not public</span>
      </div>
      <div className="space-y-3 p-4 text-sm">
        <div className="flex items-center gap-2.5">
          <Avatar author={IDENTITY_ATTEMPT.by} size="xs" />
          <p className="text-[13px]">
            <strong>@{IDENTITY_ATTEMPT.by.handle}</strong> “{IDENTITY_ATTEMPT.caption}”
          </p>
        </div>
        <dl className="divide-y divide-line rounded-xl border border-line text-[13px]">
          <div className="flex justify-between gap-3 px-3 py-2">
            <dt className="text-ink-soft">Platform</dt>
            <dd className="font-medium">{IDENTITY_ATTEMPT.platform}</dd>
          </div>
          <div className="flex justify-between gap-3 px-3 py-2">
            <dt className="text-ink-soft">Detected use of AI</dt>
            <dd className="text-right font-medium">{IDENTITY_ATTEMPT.aiUse}</dd>
          </div>
          <div className="space-y-1.5 px-3 py-2">
            <dt className="text-ink-soft">Publication status</dt>
            <dd className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>
              <st.Icon className="size-3.5" /> {st.text}
            </dd>
          </div>
        </dl>
        {attempt.status === 'awaiting' ? (
          <div className="flex gap-2">
            <button type="button" id="identity-reject" onClick={() => decideAttempt(attempt.id, false)} className="btn-secondary flex-1">
              <Ban className="size-4" /> Reject
            </button>
            <button type="button" id="identity-approve" onClick={() => decideAttempt(attempt.id, true)} className="btn-primary flex-1">
              <CircleCheck className="size-4" /> Approve
            </button>
          </div>
        ) : (
          <p className="text-xs text-ink-soft">
            {attempt.status === 'approved'
              ? 'Approval only covers your consent. The post still had to pass the platform’s other policies.'
              : 'The uploader was told the person shown did not consent. Nobody saw the post.'}
          </p>
        )}
      </div>
    </article>
  )
}
