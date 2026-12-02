import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  Code2,
  Eye,
  FileSignature,
  Gavel,
  Landmark,
  Link2,
  Scale,
  ScanLine,
  ShieldCheck,
  Smartphone,
  SlidersHorizontal,
  Upload,
  Wand2,
} from 'lucide-react'
import { LogoMark } from '../components/Logo'
import { SimulatedTag } from '../components/ProvenanceLabel'

const ACTORS = [
  {
    id: 'dev',
    Icon: Code2,
    title: 'AI developers',
    role: 'Generation & editing companies',
    duties: ['Embed standardised signatures in every output', 'Record what was generated or edited', 'Keep signing keys secure'],
    flow: 'Signed outputs',
  },
  {
    id: 'platform',
    Icon: Smartphone,
    title: 'Social media platforms',
    role: 'Integrate Reality Check',
    duties: ['Show provenance labels and Press to Reveal', 'Require originals for AI-modified uploads', 'Offer feed preferences'],
    flow: 'API: read · link · moderate',
  },
  {
    id: 'reg',
    Icon: Landmark,
    title: 'Regulators',
    role: 'Governments & standards bodies',
    duties: ['Make signatures mandatory for AI companies', 'Set the shared signature standard', 'Audit compliance'],
    flow: 'Standards & audits',
  },
  {
    id: 'oversight',
    Icon: Scale,
    title: 'Independent oversight',
    role: 'NGOs, researchers, review boards',
    duties: ['Decide moderation appeals', 'Publish transparency reports', 'Review error rates and bias'],
    flow: 'Appeals & accountability',
  },
]

const LIFECYCLE = [
  { Icon: Wand2, t: 'Create & sign', d: 'An AI tool generates or edits an image and embeds a signature.' },
  { Icon: Upload, t: 'Upload', d: 'A user posts the image on a participating platform.' },
  { Icon: ScanLine, t: 'Read signature', d: 'Reality Check reads the signature and classifies provenance.' },
  { Icon: Link2, t: 'Original & safety', d: 'AI-modified uploads need their original; harmful content is checked.' },
  { Icon: Eye, t: 'Label & reveal', d: 'The post is labelled; viewers can press to reveal the original.' },
  { Icon: Gavel, t: 'Appeal & audit', d: 'Decisions can be appealed; oversight bodies audit outcomes.' },
]

const MODULES = [
  { Icon: FileSignature, name: 'Signature reader', file: 'provenanceService.ts', status: 'simulated' as const, d: 'Interprets embedded manifests into four labels.' },
  { Icon: Link2, name: 'Original linking', file: 'provenanceService.ts · publicationService.ts', status: 'simulated' as const, d: 'Links originals to edits; toy 16×16 fingerprint stands in for forensic matching.' },
  { Icon: ShieldCheck, name: 'Moderation engine', file: 'moderationService.ts', status: 'simulated' as const, d: 'Policy rules over hand-written signals for fictional scenarios.' },
  { Icon: SlidersHorizontal, name: 'Feed preferences', file: 'feedService.ts · storage.ts', status: 'functional' as const, d: 'Real filtering, saved in local storage.' },
  { Icon: Eye, name: 'Press to Reveal', file: 'PressToReveal.tsx', status: 'functional' as const, d: 'Pointer, touch, mouse and keyboard; accessible toggle.' },
  { Icon: Gavel, name: 'Appeals', file: 'SafetyCenter.tsx', status: 'simulated' as const, d: 'Working appeal flow with a simulated reviewer outcome.' },
]

function ActorCard({ a }: { a: (typeof ACTORS)[number] }) {
  return (
    <div className="card h-full p-5">
      <div className="flex items-center gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
          <a.Icon className="size-5" aria-hidden />
        </div>
        <div>
          <h3 className="font-semibold">{a.title}</h3>
          <p className="text-xs text-ink-soft">{a.role}</p>
        </div>
      </div>
      <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
        {a.duties.map((d) => (
          <li key={d} className="flex gap-2">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-sky" aria-hidden /> {d}
          </li>
        ))}
      </ul>
      <p className="mt-4 inline-flex rounded-full bg-mist px-2.5 py-1 text-[11px] font-semibold text-ink">{a.flow}</p>
    </div>
  )
}

export function HowItWorksPage() {
  useEffect(() => {
    document.title = 'How it works — Reality Check'
  }, [])

  const [dev, platform, reg, oversight] = ACTORS

  return (
    <>
      <section className="border-b border-line bg-[radial-gradient(60%_80%_at_50%_0%,var(--color-brand-50),transparent_70%)] py-14 md:py-20">
        <div className="container-page max-w-3xl text-center">
          <p className="eyebrow">How it works</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">Shared responsibility, built into the pipeline.</h1>
          <p className="mt-4 text-lg text-ink-soft">
            No single company can solve digital trust alone. Reality Check sits between the people who make AI tools, the
            platforms that distribute content, and the institutions that keep everyone accountable.
          </p>
        </div>
      </section>

      {/* Ecosystem diagram */}
      <section className="py-16 md:py-20">
        <div className="container-page">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">The ecosystem</h2>
          <p className="mt-2 max-w-2xl text-ink-soft">Four groups collaborate through one shared service.</p>

          <div className="relative mt-10 grid gap-5 lg:grid-cols-[1fr_minmax(240px,0.8fr)_1fr] lg:grid-rows-2">
            {/* connector lines (desktop) */}
            <svg className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full lg:block" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden>
              {[
                [25, 25],
                [75, 25],
                [25, 75],
                [75, 75],
              ].map(([x, y]) => (
                <line key={`${x}${y}`} x1="50" y1="50" x2={x} y2={y} stroke="#8EB8F0" strokeWidth="0.35" strokeDasharray="1.2 1" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 2 }} />
              ))}
            </svg>
            <div className="lg:col-start-1 lg:row-start-1"><ActorCard a={dev} /></div>
            <div className="lg:col-start-3 lg:row-start-1"><ActorCard a={platform} /></div>
            <div className="order-first flex lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:items-center">
              <div className="w-full rounded-3xl bg-brand p-6 text-white shadow-lift">
                <LogoMark className="size-12" />
                <h3 className="mt-4 text-xl font-bold">Reality Check</h3>
                <p className="mt-1 text-sm text-white/80">Independent provenance & safety service</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {['Reads AI signatures', 'Links originals to edits', 'Screens for clear harms', 'Serves labels & preferences', 'Routes appeals'].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-sky" aria-hidden /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="lg:col-start-1 lg:row-start-2"><ActorCard a={reg} /></div>
            <div className="lg:col-start-3 lg:row-start-2"><ActorCard a={oversight} /></div>
          </div>
        </div>
      </section>

      {/* Lifecycle */}
      <section className="border-y border-line bg-mist/70 py-16 md:py-20">
        <div className="container-page">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">The life of an image</h2>
          <p className="mt-2 max-w-2xl text-ink-soft">From the moment an AI tool touches it to the moment someone scrolls past it.</p>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {LIFECYCLE.map(({ Icon, t, d }, i) => (
              <li key={t} className="relative rounded-2xl border border-line bg-white p-5">
                <span className="text-xs font-bold text-brand">0{i + 1}</span>
                <Icon className="mt-3 size-6 text-ink" aria-hidden />
                <h3 className="mt-3 font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm text-ink-soft">{d}</p>
                {i < LIFECYCLE.length - 1 && (
                  <ArrowRight className="absolute top-1/2 -right-3.5 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-white text-sky lg:block" aria-hidden />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Architecture */}
      <section className="py-16 md:py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Prototype architecture</h2>
              <p className="mt-2 max-w-2xl text-ink-soft">
                Each capability is a separate service module, so a real signature validator or moderation API can replace the
                simulated logic without touching the interface.
              </p>
            </div>
            <div className="flex gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-md bg-ok-50 px-2 py-1 font-bold text-ok uppercase">Functional</span>
              <SimulatedTag />
            </div>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map(({ Icon, name, file, status, d }) => (
              <div key={name} className="card p-5">
                <div className="flex items-center justify-between">
                  <Icon className="size-5 text-brand" aria-hidden />
                  {status === 'functional' ? (
                    <span className="rounded-md bg-ok-50 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-ok uppercase">Functional</span>
                  ) : (
                    <SimulatedTag />
                  )}
                </div>
                <h3 className="mt-3 font-semibold">{name}</h3>
                <p className="mt-0.5 font-mono text-[11px] text-ink-soft">{file}</p>
                <p className="mt-2 text-sm text-ink-soft">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-mist/70 py-16">
        <div className="container-page grid gap-8 md:grid-cols-2">
          <div>
            <Building2 className="size-6 text-brand" aria-hidden />
            <h2 className="mt-3 text-2xl font-bold tracking-tight">Known limitations</h2>
            <p className="mt-2 text-ink-soft">Being honest about what this approach cannot do is part of the proposal.</p>
          </div>
          <ul className="space-y-3 text-sm">
            {[
              'Signatures only exist when AI companies participate; open-source or rogue tools may not sign.',
              'Screenshots and re-encoding can strip metadata — which is why we show “Unverified provenance” instead of guessing.',
              'Matching an original to an edit is hard for heavy edits; uncertain cases go to human review.',
              'Moderation will make mistakes. Appeals and independent audits are a requirement, not an extra.',
            ].map((t) => (
              <li key={t} className="rounded-xl border border-line bg-white p-4">
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="container-page mt-12">
          <Link to="/demo" className="btn-primary px-6 py-3.5 text-base">
            Try the interactive demo <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  )
}
