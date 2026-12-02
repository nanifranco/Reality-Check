import type { ReactNode } from 'react'
import { CircleAlert, Hand, Info, MousePointerClick, ScanFace, SlidersHorizontal } from 'lucide-react'
import { CROWD_POST_ID, FEED } from '../data/content'
import { FALSE_CONFIDENCE_NOTICE, SIMULATION_NOTICE } from '../services/labels'
import { useStore } from '../state/store'
import { ContentInfo } from '../ui/ContentInfo'
import { LogoMark } from '../components/Logo'

function Card({ title, children, icon }: { title: string; children: ReactNode; icon?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        {icon} {title}
      </h3>
      <div className="mt-3 text-sm text-ink-soft">{children}</div>
    </section>
  )
}

/** Desktop side panel: Reality Check's explanation of what's on the phone. */
export function InfoPanel() {
  const { section, selectedPostId, userPosts } = useStore()
  const post = [...userPosts, ...FEED].find((p) => p.id === (selectedPostId ?? CROWD_POST_ID))

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 px-1 text-xs font-semibold tracking-wider text-ink-soft uppercase">
        <LogoMark className="size-4" /> Reality Check panel
      </div>

      {section === 'feed' && post && (
        <section id="info-panel" className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center gap-3">
            <img src={post.image} alt="" className="size-12 rounded-lg object-cover" />
            <div className="min-w-0 text-xs">
              <p className="font-semibold text-ink">Content information</p>
              <p className="truncate text-ink-soft">@{post.author.handle}</p>
            </div>
          </div>
          <ContentInfo analysis={post.analysis} />
          {post.original && (
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-paper p-3 text-xs">
              <Hand className="size-4 shrink-0 text-sky" /> Press and hold the image on the phone to see the original.
            </p>
          )}
          <p className="mt-4 flex items-center gap-2 text-[11px] text-ink-soft">
            <MousePointerClick className="size-3.5" /> Tap any label on the phone to inspect that post.
          </p>
        </section>
      )}

      {section === 'create' && (
        <>
          <Card title="Analysed before publication" icon={<Info className="size-4 text-sky" />}>
            <p>
              Every upload goes through the same five stages. Significantly AI-modified images ask for the original; minor
              cosmetic edits don’t. Harmful uses are stopped <em>before</em> anyone sees them.
            </p>
          </Card>
          <Card title="Three moderation outcomes">
            <ul className="space-y-2">
              <li><strong className="text-ok">Approved</strong> — published with the right label (Scenario A).</li>
              <li><strong className="text-danger">Blocked</strong> — clear policy violation such as fraudulent impersonation (Scenario B).</li>
              <li><strong className="text-warn">Human review</strong> — the system can’t decide confidently (Scenario C, satire).</li>
            </ul>
          </Card>
        </>
      )}

      {section === 'preferences' && (
        <Card title="Your choice, not our judgement" icon={<SlidersHorizontal className="size-4 text-sky" />}>
          <p>The two toggles are independent: turn on either, both or neither. The feed updates immediately and your choice is saved on this device.</p>
          <p className="mt-3 flex items-start gap-2 text-xs">
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" /> {FALSE_CONFIDENCE_NOTICE}
          </p>
        </Card>
      )}

      {(section === 'shield' || section === 'notifications') && (
        <>
          <Card title="What Identity Shield covers" icon={<ScanFace className="size-4 text-sky" />}>
            <ul className="space-y-2">
              <li>✓ AI-generated or AI-manipulated content showing a registered person.</li>
              <li>✗ Ordinary photos and videos — it gives no control over those.</li>
              <li>✗ Legitimate satire or criticism — conflicts go to human review instead of automatic blocking.</li>
            </ul>
          </Card>
          <Card title="Decisions change publication">
            <p>Approve → the post is published with an AI label, if it passes the platform’s other policies. Reject → it is never published.</p>
          </Card>
        </>
      )}

      <p className="px-1 text-[11px] leading-relaxed text-ink-soft">{SIMULATION_NOTICE}</p>
    </div>
  )
}
