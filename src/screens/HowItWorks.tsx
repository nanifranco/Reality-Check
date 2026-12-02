import type { ReactNode } from 'react'
import { ArrowRight, Ban, Clock3, Code2, FileKey2, Gavel, Landmark, Scale, ScanSearch, Smartphone } from 'lucide-react'
import { PressToReveal } from '../components/PressToReveal'
import { FEED, IMAGES } from '../data/content'
import { ANALYSIS_STAGES } from '../services/detectionService'
import { CLASS_HELP } from '../services/labels'
import { useStore } from '../state/store'
import type { Analysis, ContentClass } from '../types'
import { ContentLabel, SimTag } from '../ui/Label'

const CLASSES: { c: ContentClass; a: Analysis }[] = (
  [
    ['ai-generated', {}],
    ['ai-modified', { original: 'available' }],
    ['ai-modified', { original: 'not-verified' }],
    ['minor-edits', {}],
    ['no-ai', {}],
    ['inconclusive', {}],
  ] as const
).map(([c, extra]) => ({ c, a: { contentClass: c, confidence: 'high', signature: { available: false }, findings: [], ...extra } as Analysis }))

function H({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-2xl">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-sky uppercase">{eyebrow}</p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">{title}</h2>
      {children && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{children}</p>}
    </div>
  )
}

export function HowItWorks() {
  const { loadScenario, setSection, setPerspective } = useStore()
  const beach = FEED.find((p) => p.id === 'p-beach')!
  const protest = FEED.find((p) => p.id === 'p-protest')!

  const tryScenario = (id: string) => {
    setPerspective('creator', false)
    setSection('create')
    loadScenario(id)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-16 px-1 py-2">
      <section>
        <H eyebrow="How Reality Check works" title="A trust layer inside the platforms people already use">
          Reality Check is a B2B service. Platforms such as Instagram, TikTok or YouTube integrate it into their upload and
          viewing flows. It doesn’t remove AI from the internet or decide what is true — it makes AI use visible, stops clearly
          harmful uses before they spread, and gives people more control.
        </H>
        <ol className="mt-8 grid gap-3 sm:grid-cols-5">
          {ANALYSIS_STAGES.map((s, i) => (
            <li key={s} className="relative rounded-2xl border border-line bg-white p-4">
              <span className="text-xs font-semibold text-sky">0{i + 1}</span>
              <p className="mt-2 text-sm font-medium">{s}</p>
              {i < ANALYSIS_STAGES.length - 1 && <ArrowRight className="absolute top-1/2 -right-3 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-paper text-sky sm:block" />}
            </li>
          ))}
        </ol>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <ScanSearch className="size-4 text-sky" /> Works without signatures
            </p>
            <p className="mt-1.5 text-sm text-ink-soft">
              Image-pattern analysis classifies content even when no digital signature exists — with a confidence level and an
              “inconclusive” result when signals disagree.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <FileKey2 className="size-4 text-sky" /> Better with signatures
            </p>
            <p className="mt-1.5 text-sm text-ink-soft">
              If AI companies adopt standardised digital signatures, Reality Check reads them to confirm how content was made —
              making results more reliable over time.
            </p>
          </div>
        </div>
      </section>

      <section>
        <H eyebrow="Labels" title="Information, not verdicts" />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CLASSES.map(({ c, a }, i) => (
            <div key={i} className="rounded-2xl border border-line bg-white p-4">
              <ContentLabel analysis={a} size="md" />
              <p className="mt-2 text-sm text-ink-soft">
                {c === 'ai-modified' ? (a.original === 'available' ? 'The uploader provided the original and it matched. Viewers can press and hold to compare.' : 'The uploader published without providing the original.') : CLASS_HELP[c]}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm font-semibold">False confidence</p>
          <p className="mt-1.5 text-sm text-ink-soft">
            Reality Check never says an image is “real” or “authentic”. We say “No AI detected”, “Detection inconclusive” or
            “Original not verified”. Even an unmodified photograph can mislead: the travel photo in the feed has no AI — but the
            same picture captioned “The city empty during yesterday’s strike” would still be false.
          </p>
        </div>
      </section>

      <section>
        <H eyebrow="Ethics · Context matters" title="The same edit can mean very different things">
          Both photos were edited with the same AI technique — removing people. On a holiday photo that is usually harmless. On
          a photo of a public protest it can change how many people seem to have taken part. Reality Check cannot reliably know
          the context, so it labels both the same way, asks for the original, and leaves the judgement to people.
        </H>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            { p: beach, t: 'Vacation photo', d: 'Strangers removed from the background' },
            { p: protest, t: 'Protest photo', d: 'Marchers removed from a public event' },
          ].map(({ p, t, d }) => (
            <div key={p.id} className="overflow-hidden rounded-2xl border border-line bg-white">
              <PressToReveal compact modified={p.image} original={p.original!} modifiedAlt={p.imageAlt} originalAlt={p.originalAlt!} />
              <div className="p-4">
                <p className="font-semibold">{t}</p>
                <p className="text-sm text-ink-soft">{d} · same technique: object removal</p>
                <ContentLabel analysis={p.analysis} className="mt-2" />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-ink-soft">
          Minor cosmetic changes — brightness, colour, light retouching — are labelled “Minor edits” and never require sharing
          an original.
        </p>
      </section>

      <section>
        <H eyebrow="Ethics · Consent and freedom of expression" title="Protecting identity without silencing criticism">
          The same fictional councillor, the same AI technique, two very different uses. Identity Shield should not give anyone
          the power to block legitimate political criticism.
        </H>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <img src={IMAGES.politicianStatement} alt="AI video still presented as a real news statement" className="w-full" />
            <div className="p-4">
              <p className="flex items-center gap-2 font-semibold text-danger">
                <Ban className="size-4" /> Presented as a real statement
              </p>
              <p className="mt-1 text-sm text-ink-soft">News styling, no satire framing, could mislead voters → eligible for blocking as deceptive impersonation.</p>
              <button type="button" onClick={() => tryScenario('politician-real')} className="mt-3 text-sm font-medium text-brand">
                Try it in Create →
              </button>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <img src={IMAGES.politicianSatire} alt="AI video still clearly labelled as parody" className="w-full" />
            <div className="p-4">
              <p className="flex items-center gap-2 font-semibold text-warn">
                <Clock3 className="size-4" /> Clearly presented as satire
              </p>
              <p className="mt-1 text-sm text-ink-soft">The councillor refused consent, but satire is protected expression → human review weighs both rights.</p>
              <button type="button" onClick={() => tryScenario('politician-satire')} className="mt-3 text-sm font-medium text-brand">
                Try it in Create →
              </button>
            </div>
          </div>
        </div>
      </section>

      <section>
        <H eyebrow="Shared responsibility" title="Who does what" />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { Icon: Code2, t: 'AI developers', d: 'Adopt standardised digital signatures in their tools.' },
            { Icon: Smartphone, t: 'Social platforms', d: 'Integrate Reality Check into upload and viewing flows.' },
            { Icon: Landmark, t: 'Regulators', d: 'Set standards for labelling and protection of likeness.' },
            { Icon: Gavel, t: 'Independent oversight', d: 'Review appeals and hard cases; publish error rates.' },
          ].map(({ Icon, t, d }) => (
            <div key={t} className="rounded-2xl border border-line bg-white p-4">
              <Icon className="size-5 text-sky" />
              <p className="mt-2 font-semibold">{t}</p>
              <p className="mt-1 text-sm text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-brand p-6 text-white">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Scale className="size-4" /> About this prototype <SimTag className="border-white/40 text-white/80" />
        </p>
        <p className="mt-2 text-sm text-white/80">
          This is a university demonstration. No real AI detection, biometric recognition or content verification takes place:
          analysis results, face registration and moderation decisions are simulated. The difference highlight in the original
          comparison is a simple pixel comparison. All people, accounts and organisations are fictional.
        </p>
      </section>
    </div>
  )
}
