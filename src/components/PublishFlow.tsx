import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import {
  CircleAlert,
  CircleCheck,
  Clock3,
  ImagePlus,
  Link2,
  Loader2,
  LockKeyhole,
  Search,
  Upload,
  X,
} from 'lucide-react'
import { useDemo } from '../context/DemoContext'
import { IMAGES } from '../data/posts'
import { provenanceService, type LinkResult } from '../services/provenanceService'
import {
  CATEGORY_INFO,
  effectiveCategory,
  evaluatePublication,
  requiresOriginal,
  SCAN_INFO,
  type DeclaredCategory,
  type PublicationDecision,
  type SimulatedScan,
} from '../services/publicationService'
import type { Post } from '../types'
import { LogoMark } from './Logo'
import { ProvenanceLabel, SimulatedTag } from './ProvenanceLabel'

type VerifyState = 'idle' | 'running' | 'done' | 'error'

const PRIVACY_REASONS = [
  'The original shows my home, address or location',
  'The original shows people who did not consent to be shown',
  'The original contains personal documents or private information',
  'Other sensitive reason',
]

const VERIFY_STEPS = [
  'Reading signature of edited version',
  'Matching scene structure with original',
  'Writing provenance link',
]

function ImageSlot({
  src,
  label,
  onPick,
  onSample,
  onClear,
  sampleLabel,
  inputId,
}: {
  src: string | null
  label: string
  onPick: (e: ChangeEvent<HTMLInputElement>) => void
  onSample: () => void
  onClear: () => void
  sampleLabel: string
  inputId: string
}) {
  if (src) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-line bg-mist">
        <img src={src} alt={label} className="block max-h-72 w-full object-contain" />
        <button
          type="button"
          onClick={onClear}
          className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-white/95 shadow-card hover:bg-white"
          aria-label={`Remove ${label.toLowerCase()}`}
        >
          <X className="size-4" />
        </button>
      </div>
    )
  }
  return (
    <div className="rounded-xl border-2 border-dashed border-line bg-mist/50 p-5 text-center">
      <ImagePlus className="mx-auto size-7 text-ink-soft" aria-hidden />
      <p className="mt-2 text-sm font-medium">{label}</p>
      <p className="text-xs text-ink-soft">JPG or PNG. Stays in your browser — nothing is uploaded.</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <label htmlFor={inputId} className="btn-secondary cursor-pointer py-2">
          <Upload className="size-4" aria-hidden /> Choose file
        </label>
        <input id={inputId} type="file" accept="image/*" className="sr-only" onChange={onPick} />
        <button type="button" onClick={onSample} className="btn-ghost py-2 text-brand">
          {sampleLabel}
        </button>
      </div>
    </div>
  )
}

function DecisionBox({ d }: { d: PublicationDecision }) {
  const map = {
    approved: { cls: 'border-ok/30 bg-ok-50 text-ok', Icon: CircleCheck },
    restricted: { cls: 'border-danger/30 bg-danger-50 text-danger', Icon: CircleAlert },
    review: { cls: 'border-amber-300 bg-warn-50 text-warn', Icon: Clock3 },
  } as const
  const { cls, Icon } = map[d.status]
  return (
    <div className={`animate-slide-up rounded-xl border p-4 ${cls}`} role="status">
      <p className="flex items-center gap-2 text-sm font-bold">
        <Icon className="size-5 shrink-0" aria-hidden /> {d.headline}
      </p>
      <p className="mt-1.5 text-sm text-ink">{d.detail}</p>
    </div>
  )
}

export function PublishFlow({ preloadSample, highlight }: { preloadSample?: boolean; highlight?: boolean }) {
  const { addUserPost, markEvent, setTab } = useDemo()
  const [image, setImage] = useState<string | null>(null)
  const [original, setOriginal] = useState<string | null>(null)
  const [caption, setCaption] = useState('')
  const [declared, setDeclared] = useState<DeclaredCategory>('human')
  const [scan, setScan] = useState<SimulatedScan>('matches-declaration')
  const [verify, setVerify] = useState<VerifyState>('idle')
  const [verifyStep, setVerifyStep] = useState(0)
  const [link, setLink] = useState<LinkResult | null>(null)
  const [exemption, setExemption] = useState(false)
  const [exemptionReason, setExemptionReason] = useState(PRIVACY_REASONS[0])
  const [submitted, setSubmitted] = useState<PublicationDecision | null>(null)
  const [published, setPublished] = useState(false)
  const objectUrls = useRef<string[]>([])

  useEffect(() => {
    const urls = objectUrls.current
    return () => urls.forEach((u) => URL.revokeObjectURL(u))
  }, [])

  const loadSample = () => {
    setImage(IMAGES.beachModified)
    setCaption('Had the whole beach to ourselves this morning 🌊')
    setDeclared('ai-modified')
    setScan('matches-declaration')
    resetDownstream()
  }

  useEffect(() => {
    if (preloadSample && !image) loadSample()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preloadSample])

  function resetDownstream() {
    setOriginal(null)
    setLink(null)
    setVerify('idle')
    setSubmitted(null)
    setPublished(false)
    setExemption(false)
  }

  const pick = (setter: (s: string) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    const url = URL.createObjectURL(f)
    objectUrls.current.push(url)
    setter(url)
    e.target.value = ''
  }

  const needsOriginal = requiresOriginal(declared, scan)
  const decision = useMemo(
    () =>
      evaluatePublication({
        declared,
        scan,
        hasOriginal: Boolean(original),
        link,
        exemptionRequested: exemption,
      }),
    [declared, scan, original, link, exemption],
  )

  const runVerification = async () => {
    if (!image || !original) return
    setVerify('running')
    setSubmitted(null)
    setLink(null)
    for (let i = 0; i < VERIFY_STEPS.length; i++) {
      setVerifyStep(i)
      await new Promise((r) => setTimeout(r, 550))
    }
    try {
      const res = await provenanceService.compareImages(image, original)
      setLink(res)
      setVerify('done')
    } catch {
      setVerify('error')
    }
  }

  const publish = () => {
    setSubmitted(decision)
    if (decision.status === 'restricted') markEvent('publish-restricted')
    if (decision.status === 'approved' && image) {
      const eff = effectiveCategory(declared, scan)
      const post: Post = {
        id: `user-${Date.now()}`,
        author: { name: 'You', handle: 'you', initials: 'Y', tone: 'bg-brand text-white' },
        timeAgo: 'now',
        caption: caption.trim() || 'New post',
        image,
        original: eff === 'ai-modified' ? (original ?? undefined) : undefined,
        imageAlt: 'Image you published in the demo.',
        originalAlt: 'Original version you linked.',
        changeSummary: eff === 'ai-modified' ? 'AI edits declared by you and linked to the original' : undefined,
        manifest:
          eff === 'ai-generated'
            ? { signatureStatus: 'valid', signer: 'Declared by uploader', tool: 'AI model (declared)', generationType: 'generated', actions: [{ action: 'text_to_image', description: 'Declared as fully AI-generated' }] }
            : eff === 'ai-modified'
              ? { signatureStatus: 'valid', signer: 'Declared by uploader', tool: 'AI editing tool (declared)', generationType: 'edited', actions: [{ action: 'ai_edit', description: 'Substantial AI modification declared' }], originalLinked: true }
              : { signatureStatus: 'absent', actions: [] },
        stats: { likes: 0, comments: 0, shares: 0 },
        userCreated: true,
      }
      addUserPost(post)
      setPublished(true)
      markEvent('publish-approved')
    }
  }

  return (
    <section id="publish-flow" className={`card ${highlight ? 'guide-target' : ''}`} aria-labelledby="create-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 id="create-title" className="text-base font-bold">Create post</h2>
          <p className="text-xs text-ink-soft">Pre-publication provenance check by Reality Check</p>
        </div>
        <button type="button" onClick={loadSample} className="btn-secondary py-2 text-xs">
          Load guided example
        </button>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-[1.2fr_1fr]">
        {/* Left: composer */}
        <div className="space-y-5">
          <div>
            <h3 className="mb-2 text-sm font-semibold">1 · Image</h3>
            <ImageSlot
              inputId="upload-main"
              src={image}
              label="Image to publish"
              onPick={pick((u) => {
                setImage(u)
                resetDownstream()
              })}
              onSample={loadSample}
              onClear={() => {
                setImage(null)
                resetDownstream()
              }}
              sampleLabel="Use sample edited photo"
            />
          </div>

          <div>
            <label htmlFor="caption" className="mb-2 block text-sm font-semibold">
              2 · Caption
            </label>
            <textarea
              id="caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={2}
              placeholder="Say something about this image…"
              className="w-full resize-none rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">3 · How was this image made?</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(CATEGORY_INFO) as DeclaredCategory[]).map((c) => (
                <label
                  key={c}
                  className={`cursor-pointer rounded-xl border p-3 transition-colors ${
                    declared === c ? 'border-brand bg-brand-50 ring-1 ring-brand' : 'border-line hover:bg-mist'
                  }`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={c}
                    checked={declared === c}
                    onChange={() => {
                      setDeclared(c)
                      setSubmitted(null)
                      setPublished(false)
                    }}
                    className="sr-only"
                  />
                  <span className="block text-sm font-semibold">{CATEGORY_INFO[c].title}</span>
                  <span className="mt-1 block text-xs leading-snug text-ink-soft">{CATEGORY_INFO[c].description}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="rounded-xl border border-dashed border-warn/50 bg-warn-50/60 p-3">
            <label htmlFor="scan" className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink">
              <SimulatedTag /> Signature reader result for this file
            </label>
            <select
              id="scan"
              value={scan}
              onChange={(e) => {
                setScan(e.target.value as SimulatedScan)
                setSubmitted(null)
                setPublished(false)
              }}
              className="mt-2 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm"
            >
              {(Object.keys(SCAN_INFO) as SimulatedScan[]).map((s) => (
                <option key={s} value={s}>
                  {SCAN_INFO[s]}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-ink-soft">
              Presenter control: a real deployment would read the signature embedded by the AI tool. This prototype cannot
              analyse your file.
            </p>
          </div>

          {needsOriginal && (
            <div className="animate-slide-up space-y-3 rounded-xl border border-brand-100 bg-brand-50/50 p-4">
              <div className="flex items-start gap-2.5">
                <Link2 className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
                <div>
                  <h3 className="text-sm font-semibold">4 · Original version required</h3>
                  <p className="text-xs text-ink-soft">
                    Substantially AI-modified images must be linked to their unmodified original. Viewers can then press
                    and hold to compare.
                  </p>
                </div>
              </div>

              {!exemption && (
                <>
                  <ImageSlot
                    inputId="upload-original"
                    src={original}
                    label="Original (unmodified) image"
                    onPick={pick((u) => {
                      setOriginal(u)
                      setLink(null)
                      setVerify('idle')
                      setSubmitted(null)
                    })}
                    onSample={() => {
                      setOriginal(IMAGES.beachOriginal)
                      setLink(null)
                      setVerify('idle')
                      setSubmitted(null)
                    }}
                    onClear={() => {
                      setOriginal(null)
                      setLink(null)
                      setVerify('idle')
                      setSubmitted(null)
                    }}
                    sampleLabel="Use sample original"
                  />

                  {original && image && (
                    <div className="rounded-xl border border-line bg-white p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-2 text-sm font-semibold">
                          Provenance verification <SimulatedTag />
                        </p>
                        <button
                          type="button"
                          onClick={runVerification}
                          disabled={verify === 'running'}
                          className="btn-primary py-2 text-xs"
                        >
                          {verify === 'running' ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
                          {verify === 'done' ? 'Run again' : 'Verify original'}
                        </button>
                      </div>
                      {verify === 'running' && (
                        <ol className="mt-3 space-y-1.5 text-sm">
                          {VERIFY_STEPS.map((s, i) => (
                            <li key={s} className={`flex items-center gap-2 ${i > verifyStep ? 'text-ink-soft/60' : ''}`}>
                              {i < verifyStep ? (
                                <CircleCheck className="size-4 text-ok" />
                              ) : i === verifyStep ? (
                                <Loader2 className="size-4 animate-spin text-brand" />
                              ) : (
                                <span className="size-4 rounded-full border border-line" />
                              )}
                              {s}
                            </li>
                          ))}
                        </ol>
                      )}
                      {verify === 'done' && link && (
                        <p className="mt-3 text-sm">
                          Scene similarity <strong>{Math.round(link.similarity * 100)}%</strong> →{' '}
                          <strong className={link.outcome === 'linked' ? 'text-ok' : link.outcome === 'uncertain' ? 'text-warn' : 'text-danger'}>
                            {link.outcome === 'linked' ? 'Original linked' : link.outcome === 'uncertain' ? 'Uncertain match' : 'No match'}
                          </strong>
                          <span className="mt-1 block text-xs text-ink-soft">
                            Uses a simple 16×16 image fingerprint for illustration — not a real forensic comparison.
                          </span>
                        </p>
                      )}
                      {verify === 'error' && <p className="mt-3 text-sm text-danger">Could not read one of the images.</p>}
                    </div>
                  )}
                </>
              )}

              <div className="rounded-xl border border-line bg-white p-3">
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={exemption}
                    onChange={(e) => {
                      setExemption(e.target.checked)
                      setSubmitted(null)
                    }}
                    className="mt-0.5 size-4 accent-brand"
                  />
                  <span>
                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                      <LockKeyhole className="size-4 text-brand" aria-hidden /> Request privacy exemption or human review
                    </span>
                    <span className="block text-xs text-ink-soft">
                      Use this if publicly revealing the original could expose sensitive information. A reviewer verifies
                      it privately; it is never shown to viewers.
                    </span>
                  </span>
                </label>
                {exemption && (
                  <select
                    value={exemptionReason}
                    onChange={(e) => setExemptionReason(e.target.value)}
                    className="mt-3 w-full rounded-lg border border-line px-3 py-2 text-sm"
                    aria-label="Reason for exemption"
                  >
                    {PRIVACY_REASONS.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: live check */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-mist/60 p-4">
            <div className="flex items-center gap-2">
              <LogoMark className="size-6" />
              <h3 className="text-sm font-bold">Pre-publication check</h3>
            </div>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Declared</dt>
                <dd className="font-medium">{CATEGORY_INFO[declared].title}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Signature</dt>
                <dd className="text-right font-medium">{SCAN_INFO[scan]}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Original</dt>
                <dd className="font-medium">
                  {!needsOriginal ? 'Not required' : exemption ? 'Private review' : original ? (link?.outcome === 'linked' ? 'Linked' : 'Submitted') : 'Missing'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-soft">Label</dt>
                <dd>
                  <ProvenanceLabel value={decision.label} size="sm" />
                </dd>
              </div>
            </dl>
          </div>

          <button
            type="button"
            onClick={publish}
            disabled={!image || published}
            className="btn-primary w-full py-3 text-base"
          >
            {published ? 'Published' : 'Publish'}
          </button>
          {!image && <p className="text-center text-xs text-ink-soft">Add an image to continue.</p>}

          {submitted && <DecisionBox d={submitted} />}
          {published && (
            <button type="button" onClick={() => setTab('feed')} className="btn-secondary w-full">
              View your post in the feed
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
