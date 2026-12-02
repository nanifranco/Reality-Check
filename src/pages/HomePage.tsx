import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Ban,
  BadgeCheck,
  Eye,
  FileSignature,
  Fingerprint,
  Hand,
  HeartHandshake,
  Link2,
  LockKeyhole,
  Palette,
  Scale,
  ShieldAlert,
  SlidersHorizontal,
  TriangleAlert,
  Users,
  Waypoints,
} from 'lucide-react'
import { LogoMark } from '../components/Logo'
import { PressToReveal } from '../components/PressToReveal'
import { ProvenanceLabel } from '../components/ProvenanceLabel'
import { IMAGES } from '../data/posts'

const FEATURES = [
  {
    Icon: FileSignature,
    title: 'Mandatory digital AI signatures',
    text: 'AI generation and editing companies embed a standardised signature in every output. Platforms read it to label content consistently.',
  },
  {
    Icon: Link2,
    title: 'Original content submission',
    text: 'Substantially AI-modified images must be linked to their original before publication — with a privacy exemption when needed.',
  },
  {
    Icon: Hand,
    title: 'Press to reveal',
    text: 'Press and hold any AI-modified image to see the original instantly. Release to return. No extra apps, no new habits.',
  },
  {
    Icon: SlidersHorizontal,
    title: 'Labels & personal feed control',
    text: 'Clear provenance labels on every post, and simple settings that let each person decide what they want to see.',
  },
  {
    Icon: ShieldAlert,
    title: 'Harm prevention before distribution',
    text: 'Fraudulent impersonation, scams, identity theft and non-consensual intimate content are stopped before they spread — with appeals.',
  },
]

const PROBLEMS = [
  {
    Icon: TriangleAlert,
    title: 'Seeing is no longer believing',
    text: 'Photorealistic edits and deepfakes can be produced in seconds, and they travel faster than corrections.',
  },
  {
    Icon: Fingerprint,
    title: 'Detection alone is unreliable',
    text: 'After-the-fact AI detectors make mistakes in both directions. Trust needs information built in at the source.',
  },
  {
    Icon: Users,
    title: 'Victims carry the burden',
    text: 'Today, harmful content is often removed only after the people it targets find and report it themselves.',
  },
]

const PRINCIPLES = [
  { Icon: Eye, title: 'Transparency, not censorship' },
  { Icon: ShieldAlert, title: 'Prevention, not victim reporting' },
  { Icon: SlidersHorizontal, title: 'Individual freedom & informed choice' },
  { Icon: HeartHandshake, title: 'Shared responsibility' },
  { Icon: LockKeyhole, title: 'Privacy and consent' },
  { Icon: Scale, title: 'Honest about uncertainty' },
  { Icon: Palette, title: 'Respect for creative AI' },
]

export function HomePage() {
  useEffect(() => {
    document.title = 'Reality Check — Transparency for AI-generated content'
  }, [])

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_80%_20%,var(--color-brand-50),transparent_70%)]"
          aria-hidden
        />
        <div className="container-page grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3 py-1 text-xs font-semibold text-brand shadow-card">
              <LogoMark className="size-4" /> Provenance & safety layer for social platforms
            </p>
            <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
              Not telling you what to believe.{' '}
              <span className="text-brand">Giving you the tools to decide.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-soft">
              Reality Check is a service that social media companies integrate into their existing platforms. It makes
              AI-generated and AI-modified content transparent, stops clearly harmful content before it spreads, and puts
              people in control of what they see.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/demo" className="btn-primary px-6 py-3.5 text-base shadow-lift">
                Try the interactive demo <ArrowRight className="size-5" aria-hidden />
              </Link>
              <Link to="/how-it-works" className="btn-secondary px-6 py-3.5 text-base">
                How it works
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              <ProvenanceLabel value="no-indicators" size="sm" />
              <ProvenanceLabel value="ai-modified" size="sm" />
              <ProvenanceLabel value="ai-generated" size="sm" />
              <ProvenanceLabel value="unverified" size="sm" />
            </div>
          </div>

          {/* Phone mockup with a working Press to Reveal */}
          <div className="relative mx-auto w-full max-w-[380px]">
            <div className="rounded-[2.4rem] border border-line bg-ink p-2.5 shadow-lift">
              <div className="overflow-hidden rounded-[1.9rem] bg-white">
                <div className="flex items-center gap-2.5 px-4 pt-5 pb-3">
                  <div className="grid size-9 place-items-center rounded-full bg-emerald-600 text-xs font-bold text-white">NT</div>
                  <div className="leading-tight">
                    <p className="text-sm font-semibold">Northern Trails</p>
                    <p className="text-xs text-ink-soft">2h</p>
                  </div>
                </div>
                <p className="px-4 pb-3 text-sm">Rainbow over the meadow after this morning’s storm 🌈</p>
                <div className="flex items-center justify-between border-t border-line px-4 py-2">
                  <ProvenanceLabel value="ai-modified" size="sm" />
                  <span className="text-[11px] font-semibold text-brand">Details</span>
                </div>
                <PressToReveal
                  modified={IMAGES.rainbowModified}
                  original={IMAGES.rainbowOriginal}
                  modifiedAlt="A meadow with a rainbow added over the forest."
                  originalAlt="The same meadow with no rainbow."
                  changeSummary="Rainbow added to the sky"
                />
              </div>
            </div>
            <div className="absolute top-[42%] -left-8 hidden rotate-[-4deg] items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold shadow-lift sm:flex">
              <BadgeCheck className="size-4 text-brand" /> Signature read
            </div>
            <div className="absolute -right-6 bottom-24 hidden rotate-[3deg] items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold shadow-lift sm:flex">
              <Hand className="size-4 text-brand" /> Try it: press &amp; hold
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section className="py-16 md:py-24">
        <div className="container-page">
          <p className="eyebrow">The problem</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            AI makes creativity easier — and deception cheaper.
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PROBLEMS.map(({ Icon, title, text }) => (
              <div key={title} className="card p-6">
                <div className="grid size-11 place-items-center rounded-xl bg-mist text-ink">
                  <Icon className="size-5" aria-hidden />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOLUTION */}
      <section className="border-y border-line bg-mist/70 py-16 md:py-24">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="eyebrow">Our proposal</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">A layer platforms plug in — not another platform.</h2>
            </div>
            <p className="text-ink-soft lg:text-lg">
              Reality Check connects AI developers, social media platforms, regulators and independent oversight bodies. We
              do not ban AI content or decide what is true. We make provenance visible and give people the context to judge
              for themselves.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ Icon, title, text }, i) => (
              <div key={title} className={`card flex flex-col p-6 ${i === 2 ? 'ring-2 ring-brand' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand">
                    <Icon className="size-5" aria-hidden />
                  </div>
                  {i === 2 && <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white">Signature feature</span>}
                </div>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{text}</p>
              </div>
            ))}
            <Link
              to="/demo"
              className="group flex flex-col justify-between rounded-2xl bg-brand p-6 text-white shadow-card transition-colors hover:bg-brand-600"
            >
              <Waypoints className="size-7 text-sky" aria-hidden />
              <div>
                <p className="mt-6 text-lg font-semibold">See all five features working together</p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-sky">
                  Open the demo <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* SPOTLIGHT */}
      <section className="py-16 md:py-24">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <p className="text-sm font-semibold">World Now 24</p>
              <ProvenanceLabel value="ai-modified" size="sm" />
            </div>
            <PressToReveal
              modified={IMAGES.palaceModified}
              original={IMAGES.palaceOriginal}
              modifiedAlt="A palace with a flooded courtyard at night."
              originalAlt="The same palace with a dry courtyard."
              changeSummary="Courtyard replaced with flood water"
            />
          </div>
          <div>
            <p className="eyebrow">Press to reveal</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">The original is one touch away.</h2>
            <p className="mt-4 text-lg text-ink-soft">
              A label tells you an image was edited. Press to Reveal shows you <em>how</em>. Press and hold to see the
              original; release to return. It works with mouse, touch and keyboard, and there is always a button for anyone
              who cannot hold.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                'Identical framing makes every change obvious',
                'Built into the post — no separate comparison tool',
                'Originals can be verified privately when revealing them would harm someone',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <BadgeCheck className="mt-0.5 size-4.5 shrink-0 text-brand" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="border-t border-line bg-mist/70 py-16 md:py-24">
        <div className="container-page">
          <p className="eyebrow">Ethical principles</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Designed around trust, not control.</h2>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {PRINCIPLES.map(({ Icon, title }) => (
              <div key={title} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
                <Icon className="size-5 shrink-0 text-brand" aria-hidden />
                <span className="text-sm font-semibold">{title}</span>
              </div>
            ))}
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                Icon: Ban,
                t: 'We do not claim universal AI detection',
                d: 'Labels come from signatures AI companies embed. Without a signature, we say so — we never guess.',
              },
              {
                Icon: TriangleAlert,
                t: 'No signature is not proof',
                d: '“No AI indicators detected” never means “authentic”. Missing signatures can have many causes.',
              },
              {
                Icon: Scale,
                t: 'Mistakes can be challenged',
                d: 'Every moderation decision can be appealed to independent reviewers who publish transparency reports.',
              },
            ].map(({ Icon, t, d }) => (
              <div key={t} className="rounded-2xl border border-dashed border-ink-soft/30 p-5">
                <Icon className="size-5 text-ink-soft" aria-hidden />
                <h3 className="mt-3 font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm text-ink-soft">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink py-16 text-white">
        <div className="container-page flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">See Reality Check in a live feed.</h2>
            <p className="mt-2 text-white/70">A two-minute guided demo walks through every feature.</p>
          </div>
          <Link to="/demo" className="btn-primary px-6 py-3.5 text-base">
            Try the interactive demo <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  )
}
