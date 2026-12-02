import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  ArrowLeft,
  Ban,
  CircleCheck,
  Clock3,
  ImagePlus,
  Link2,
  Loader2,
  ScanSearch,
  ShieldAlert,
  Upload,
} from 'lucide-react'
import { PEOPLE, SCENARIOS, type Scenario } from '../data/content'
import { compareImages, type Comparison } from '../services/comparisonService'
import { ANALYSIS_STAGES, asksForOriginal, UPLOAD_RESULTS } from '../services/detectionService'
import { CLASS_NAME, labelText } from '../services/labels'
import { moderate, type ModerationResult } from '../services/moderationService'
import { useStore } from '../state/store'
import type { Analysis, ContentClass } from '../types'
import { ContentInfo } from '../ui/ContentInfo'
import { ContentLabel, SimTag } from '../ui/Label'

type Phase = 'choose' | 'compose' | 'analyzing' | 'original' | 'comparing' | 'compared' | 'result'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function Stages({ active, stages }: { active: number; stages: readonly string[] }) {
  return (
    <ol className="space-y-2.5">
      {stages.map((s, i) => (
        <li key={s} className={`flex items-center gap-2.5 text-sm transition-colors ${i > active ? 'text-ink-soft/50' : ''}`}>
          {i < active ? (
            <CircleCheck className="size-[18px] text-ok" />
          ) : i === active ? (
            <Loader2 className="size-[18px] animate-spin text-sky" />
          ) : (
            <span className="size-[18px] rounded-full border-2 border-line" />
          )}
          {s}
        </li>
      ))}
    </ol>
  )
}

/** Scanning-corners overlay used while analysing (echoes the logo). */
function ScanOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {['top-3 left-3 border-t-2 border-l-2 rounded-tl-lg', 'top-3 right-3 border-t-2 border-r-2 rounded-tr-lg', 'bottom-3 left-3 border-b-2 border-l-2 rounded-bl-lg', 'bottom-3 right-3 border-r-2 border-b-2 rounded-br-lg'].map(
        (c) => (
          <span key={c} className={`absolute size-8 border-white/90 ${c}`} />
        ),
      )}
      <span className="absolute inset-x-6 h-px animate-scan bg-white/90 shadow-[0_0_14px_3px_rgba(201,214,232,0.9)]" />
    </div>
  )
}

export function CreateScreen() {
  const { createPreset, publish, notify, markEvent, startReview, reviews, setSection, shield, showToast, loadScenario } = useStore()
  const [phase, setPhase] = useState<Phase>('choose')
  const [scenario, setScenario] = useState<Scenario | null>(null)
  const [image, setImage] = useState<string | null>(null)
  const [caption, setCaption] = useState('')
  const [uploadClass, setUploadClass] = useState<ContentClass>('no-ai')
  const [stage, setStage] = useState(0)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [original, setOriginal] = useState<string | null>(null)
  const [comparison, setComparison] = useState<Comparison | null>(null)
  const [showDiff, setShowDiff] = useState(true)
  const [result, setResult] = useState<ModerationResult | null>(null)
  const [reviewId, setReviewId] = useState<string | null>(null)
  const urls = useRef<string[]>([])

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])
  // Keep the image in view whenever the step changes.
  useEffect(() => {
    document.getElementById('phone-scroll')?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [phase])

  const reset = () => {
    setPhase('choose')
    setScenario(null)
    setImage(null)
    setAnalysis(null)
    setOriginal(null)
    setComparison(null)
    setResult(null)
    setReviewId(null)
  }

  const pick = (s: Scenario) => {
    reset()
    setScenario(s)
    setImage(s.image)
    setCaption(s.caption)
    setPhase('compose')
  }

  useEffect(() => {
    if (!createPreset) return
    const s = SCENARIOS.find((x) => x.id === createPreset.id)
    if (s) pick(s)
    else reset()
    loadScenario(null) // consume, so returning to Create later doesn't reload it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createPreset?.nonce])

  const fileUrl = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f || !f.type.startsWith('image/')) return null
    const u = URL.createObjectURL(f)
    urls.current.push(u)
    return u
  }

  const onUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const u = fileUrl(e)
    if (!u) return
    reset()
    setImage(u)
    setCaption('')
    setUploadClass('no-ai')
    setPhase('compose')
  }

  const analyze = async () => {
    setPhase('analyzing')
    for (let i = 0; i < ANALYSIS_STAGES.length; i++) {
      setStage(i)
      await wait(650)
    }
    setStage(ANALYSIS_STAGES.length)
    const a = scenario ? { ...scenario.analysis } : { ...UPLOAD_RESULTS[uploadClass] }
    setAnalysis(a)
    if (asksForOriginal(a)) setPhase('original')
    else finish(a)
  }

  const compare = async (orig: string) => {
    if (!image) return
    setOriginal(orig)
    setPhase('comparing')
    await wait(1400)
    try {
      const c = await compareImages(image, orig)
      setComparison(c)
    } catch {
      setComparison({ similarity: 0, changed: 0, regions: 0, overlay: '', outcome: 'failed' })
    }
    setPhase('compared')
  }

  const finish = (a: Analysis, originalStatus?: 'available' | 'not-verified') => {
    const final: Analysis = a.contentClass === 'ai-modified' ? { ...a, original: originalStatus ?? 'not-verified' } : a
    setAnalysis(final)
    const shieldRefuses = scenario?.id === 'fraud' && shield === 'active'
    const r = moderate({
      aiClass: final.contentClass,
      ...(scenario?.signals ?? { depictsRealPerson: false, consent: 'unknown' as const }),
      ...(shieldRefuses ? { consent: 'refused' as const } : {}),
    })
    setResult(r)
    setPhase('result')
    const title = scenario?.title ?? 'Your upload'

    if (r.decision === 'blocked') {
      if (scenario?.id === 'fraud') markEvent('fraud-blocked')
      notify({ kind: 'blocked', audience: 'creator', title: 'Publication blocked', text: `“${title}” was not published: ${r.policy}.`, image: image ?? undefined })
      if (scenario?.id === 'fraud' && shield === 'active') {
        notify({
          kind: 'identity',
          audience: 'protected',
          title: 'Identity Shield',
          text: 'An AI-generated investment ad using your likeness was blocked automatically before publication (fraud policy). No action needed.',
          image: image ?? undefined,
        })
      }
    } else if (r.decision === 'review' && scenario && image) {
      startReview(scenario.id, image)
      setReviewId('latest')
    } else if (r.decision === 'approved' && image) {
      publish({
        id: `post-${Date.now()}`,
        author: PEOPLE.creator,
        timeAgo: 'now',
        caption: caption.trim() || 'New post',
        image,
        original: final.original === 'available' ? (original ?? undefined) : undefined,
        imageAlt: 'Image published in the demo.',
        originalAlt: 'Original provided by the uploader.',
        changeSummary: comparison ? `${comparison.regions} changed area${comparison.regions === 1 ? '' : 's'}` : undefined,
        analysis: final,
        stats: { likes: 0, comments: 0, shares: 0 },
        userCreated: true,
      })
      showToast('Published to Orbit')
    }
  }

  const review = reviewId ? reviews.find((r) => r.scenarioId === scenario?.id) : null
  const groups = ['Labels & originals', 'Context & consent', 'Preventive moderation'] as const

  /* ---------------------------------------------------------------- */

  if (phase === 'choose') {
    return (
      <div className="space-y-5 p-4">
        <div>
          <h2 className="text-lg font-semibold">Create a post</h2>
          <p className="text-xs text-ink-soft">Every upload is analysed before it is published.</p>
        </div>
        <label htmlFor="own-upload" className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-sky/60 bg-paper p-4 hover:bg-brand-50">
          <ImagePlus className="size-7 text-brand" />
          <span className="text-sm">
            <span className="block font-medium">Upload your own image</span>
            <span className="text-xs text-ink-soft">Stays in your browser. You choose the simulated result.</span>
          </span>
        </label>
        <input id="own-upload" type="file" accept="image/*" className="sr-only" onChange={onUpload} />

        {groups.map((g) => (
          <section key={g}>
            <h3 className="mb-2 text-[11px] font-semibold tracking-wider text-ink-soft uppercase">{g}</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {SCENARIOS.filter((s) => s.group === g).map((s) => (
                <button key={s.id} id={`scenario-${s.id}`} type="button" onClick={() => pick(s)} className="overflow-hidden rounded-xl border border-line bg-white text-left transition hover:shadow-card">
                  <span className="relative block">
                    <img src={s.image} alt="" className="aspect-[4/3] w-full object-cover" />
                    {s.badge && <span className="absolute top-1.5 left-1.5 rounded bg-white/95 px-1.5 py-0.5 text-[10px] font-semibold text-brand">{s.badge}</span>}
                  </span>
                  <span className="block px-2.5 pt-2 text-xs font-semibold">{s.title}</span>
                  <span className="block px-2.5 pb-2 text-[11px] text-ink-soft">{s.subtitle}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    )
  }

  return (
    <div id="create-panel" className="pb-6">
      <div className="flex items-center gap-2 border-b border-line px-3 py-2.5">
        <button type="button" onClick={reset} className="grid size-8 place-items-center rounded-full hover:bg-mist" aria-label="Back to scenarios">
          <ArrowLeft className="size-5" />
        </button>
        <p className="flex-1 truncate text-sm font-semibold">{scenario ? scenario.title : 'Your upload'}</p>
        {scenario?.badge && <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand">{scenario.badge}</span>}
      </div>

      {/* Image (with comparison overlay when available) */}
      <div className="relative bg-ink">
        {image && <img src={image} alt="Image to publish" className="block max-h-[320px] w-full object-contain" />}
        {phase === 'analyzing' && <ScanOverlay />}
        {phase === 'compared' && comparison?.overlay && showDiff && (
          <img src={comparison.overlay} alt="Detected differences highlighted in red" className="pointer-events-none absolute inset-0 m-auto max-h-[320px] w-full object-contain" />
        )}
      </div>

      <div className="space-y-4 p-4">
        {phase === 'compose' && (
          <>
            <label className="block text-xs font-medium text-ink-soft">
              Caption
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={2}
                className="mt-1 w-full resize-none rounded-xl border border-line bg-white p-3 text-sm text-ink outline-none focus:border-sky"
              />
            </label>
            {!scenario && (
              <label className="block rounded-xl border border-dashed border-ink-soft/40 p-3 text-xs">
                <span className="flex items-center gap-2 font-medium">
                  Simulated result for your file <SimTag />
                </span>
                <select
                  value={uploadClass}
                  onChange={(e) => setUploadClass(e.target.value as ContentClass)}
                  className="mt-2 w-full rounded-lg border border-line bg-white px-2 py-1.5 text-sm"
                >
                  {(Object.keys(UPLOAD_RESULTS) as ContentClass[]).map((c) => (
                    <option key={c} value={c}>
                      {CLASS_NAME[c]}
                    </option>
                  ))}
                </select>
                <span className="mt-1.5 block text-ink-soft">The prototype cannot analyse real files.</span>
              </label>
            )}
            <button type="button" id="analyze-publish" onClick={analyze} className="btn-primary w-full">
              <ScanSearch className="size-4" /> Analyze & publish
            </button>
          </>
        )}

        {phase === 'analyzing' && (
          <div>
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
              Reality Check is analysing your upload <SimTag />
            </p>
            <Stages active={stage} stages={ANALYSIS_STAGES} />
          </div>
        )}

        {(phase === 'original' || phase === 'comparing' || phase === 'compared') && analysis && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-line p-3">
              <p className="text-[11px] font-semibold tracking-wider text-ink-soft uppercase">Analysis result</p>
              <p className="mt-0.5 font-semibold">{CLASS_NAME[analysis.contentClass]}</p>
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-ink-soft">
                {analysis.findings.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
            {analysis.context && <p className="rounded-xl border border-[#ead7b5] bg-warn-50 p-3 text-xs">{analysis.context}</p>}

            {phase === 'original' && (
              <div className="space-y-3">
                <p className="text-sm">
                  <strong>This image appears to be significantly modified with AI.</strong> Would you like to provide the original
                  version? Viewers will be able to compare.
                </p>
                <div className="grid gap-2">
                  {scenario?.original && (
                    <button type="button" id="use-sample-original" onClick={() => compare(scenario.original!)} className="btn-primary w-full">
                      <Link2 className="size-4" /> Upload original image (sample)
                    </button>
                  )}
                  <label htmlFor="original-upload" className={`${scenario?.original ? 'btn-secondary' : 'btn-primary'} w-full cursor-pointer`}>
                    <Upload className="size-4" /> {scenario?.original ? 'Upload a different file' : 'Upload original image'}
                  </label>
                  <input
                    id="original-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const u = fileUrl(e)
                      if (u) compare(u)
                    }}
                  />
                  <button type="button" id="continue-without" onClick={() => finish(analysis, 'not-verified')} className="btn-ghost w-full">
                    Continue without original
                  </button>
                </div>
                <p className="text-[11px] text-ink-soft">Without an original, the post is labelled “AI-modified content — Original not verified”.</p>
              </div>
            )}

            {phase === 'comparing' && (
              <div className="flex items-center gap-3 text-sm">
                <Loader2 className="size-5 animate-spin text-sky" /> Comparing the original with your edited version…
              </div>
            )}

            {phase === 'compared' && comparison && (
              <div className="space-y-3">
                {comparison.outcome === 'matched' ? (
                  <div className="rounded-xl border border-ok/30 bg-ok-50 p-3 text-sm">
                    <p className="flex items-center gap-2 font-semibold text-ok">
                      <CircleCheck className="size-4" /> Original matched
                    </p>
                    <p className="mt-1 text-ink">
                      {comparison.regions} changed area{comparison.regions === 1 ? '' : 's'} · about {Math.max(1, Math.round(comparison.changed * 100))}% of
                      the image differs (highlighted in red).
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#ead7b5] bg-warn-50 p-3 text-sm">
                    <p className="font-semibold text-warn">Comparison failed</p>
                    <p className="mt-1">The file does not appear to show the same scene. You can try another file or continue without original.</p>
                  </div>
                )}
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={showDiff} onChange={(e) => setShowDiff(e.target.checked)} className="accent-brand" /> Highlight differences
                  </label>
                  <SimTag>Pixel comparison</SimTag>
                </div>
                {original && (
                  <div className="flex items-center gap-2 text-xs text-ink-soft">
                    <img src={original} alt="Original you provided" className="h-12 w-16 rounded object-cover" /> Original you provided
                  </div>
                )}
                <button
                  type="button"
                  id="publish-after-compare"
                  onClick={() => finish(analysis, comparison.outcome === 'matched' ? 'available' : 'not-verified')}
                  className="btn-primary w-full"
                >
                  Publish
                </button>
                {comparison.outcome === 'failed' && (
                  <button type="button" onClick={() => setPhase('original')} className="btn-ghost w-full">
                    Try another original
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {phase === 'result' && result && analysis && (
          <div className="animate-slide-up space-y-4">
            {result.decision === 'approved' && (
              <div className="rounded-2xl border border-ok/30 bg-ok-50 p-4">
                <p className="flex items-center gap-2 font-semibold text-ok">
                  <CircleCheck className="size-5" /> Published
                </p>
                <p className="mt-1 text-sm">Your post is live with this label:</p>
                <ContentLabel analysis={analysis} size="md" className="mt-2" />
              </div>
            )}
            {result.decision === 'blocked' && (
              <div className="rounded-2xl border border-danger/30 bg-danger-50 p-4">
                <p className="flex items-center gap-2 font-semibold text-danger">
                  <Ban className="size-5" /> Publication blocked
                </p>
                <p className="mt-1 text-sm font-medium">{result.policy}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {result.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-ink-soft">It was stopped before anyone could see or share it — no one had to report it.</p>
              </div>
            )}
            {result.decision === 'review' && (
              <div className="rounded-2xl border border-[#ead7b5] bg-warn-50 p-4">
                <p className="flex items-center gap-2 font-semibold text-warn">
                  <Clock3 className="size-5" /> Held for human review
                </p>
                <p className="mt-1 text-sm font-medium">{result.policy}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {result.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                {review && (
                  <ol className="mt-3 space-y-1.5 border-t border-[#ead7b5] pt-3 text-xs" aria-live="polite">
                    {(
                      [
                        ['received', 'Received — not visible to anyone'],
                        ['queued', 'In the review queue'],
                        ['assigned', 'Trained reviewer assigned'],
                        ['decided', review.outcome ?? 'Decision expected within 24 hours'],
                      ] as const
                    ).map(([st, label], i) => {
                      const order = ['received', 'queued', 'assigned', 'decided']
                      const cur = order.indexOf(review.status)
                      return (
                        <li key={st} className={`flex items-start gap-2 ${i > cur ? 'text-ink-soft/60' : ''}`}>
                          {i < cur || (i === cur && st === 'decided') ? (
                            <CircleCheck className="size-4 shrink-0 text-ok" />
                          ) : i === cur ? (
                            <Loader2 className="size-4 shrink-0 animate-spin text-warn" />
                          ) : (
                            <span className="size-4 shrink-0 rounded-full border border-line" />
                          )}
                          {i === 3 && review.status !== 'decided' ? (scenario?.id === 'politician-satire' ? 'Decision pending…' : 'Decision expected within 24 hours') : label}
                        </li>
                      )
                    })}
                  </ol>
                )}
                <SimTag className="mt-3">Simulated review</SimTag>
              </div>
            )}

            {scenario?.id === 'politician-satire' && (
              <button type="button" onClick={() => loadScenario('politician-real')} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left text-sm hover:bg-mist">
                <ShieldAlert className="size-5 shrink-0 text-danger" />
                <span>
                  <span className="block font-medium">Compare: the same face, presented as a real statement</span>
                  <span className="text-xs text-ink-soft">That version is blocked as deceptive impersonation.</span>
                </span>
              </button>
            )}
            {scenario?.id === 'politician-real' && (
              <button type="button" onClick={() => loadScenario('politician-satire')} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left text-sm hover:bg-mist">
                <Clock3 className="size-5 shrink-0 text-warn" />
                <span>
                  <span className="block font-medium">Compare: clearly labelled satire</span>
                  <span className="text-xs text-ink-soft">Identity Shield can’t block criticism — it goes to human review.</span>
                </span>
              </button>
            )}

            <details className="rounded-xl border border-line p-3 text-sm">
              <summary className="cursor-pointer font-medium">Analysis details</summary>
              <div className="mt-3">
                <ContentInfo analysis={analysis} compact />
              </div>
            </details>

            <div className="flex gap-2">
              {result.decision === 'approved' && (
                <button type="button" onClick={() => setSection('feed')} className="btn-primary flex-1">
                  View in feed
                </button>
              )}
              <button type="button" onClick={reset} className="btn-secondary flex-1">
                New post
              </button>
            </div>
            <p className="text-center text-[11px] text-ink-soft">Label applied: {labelText(analysis)}</p>
          </div>
        )}
      </div>
    </div>
  )
}
