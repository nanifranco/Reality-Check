import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ArrowLeft, Ban, CircleCheck, Clock3, ImagePlus, Loader2, ShieldAlert, Sparkles, Upload } from 'lucide-react'
import { PEOPLE, SCENARIOS, type Scenario } from '../data/content'
import { compareImages, type Comparison } from '../services/comparisonService'
import { UPLOAD_RESULTS } from '../services/detectionService'
import { labelText } from '../services/labels'
import { moderate, type ModerationResult } from '../services/moderationService'
import { useStore } from '../state/store'
import type { Analysis } from '../types'
import { ContentLabel, SimTag } from '../ui/Label'

type Phase = 'choose' | 'compose' | 'analyzing' | 'verdict' | 'comparing' | 'result'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Scanning-corners overlay used while analysing (echoes the logo). */
function ScanOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 bg-ink/20">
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
  const { createPreset, loadScenario, publish, notify, markEvent, startReview, reviews, setSection, shield, showToast } = useStore()
  const [phase, setPhase] = useState<Phase>('choose')
  const [scenario, setScenario] = useState<Scenario | null>(null)
  const [image, setImage] = useState<string | null>(null)
  const [caption, setCaption] = useState('')
  const [demoAi, setDemoAi] = useState(false)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [original, setOriginal] = useState<string | null>(null)
  const [comparison, setComparison] = useState<Comparison | null>(null)
  const [result, setResult] = useState<ModerationResult | null>(null)
  const urls = useRef<string[]>([])

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])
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
    loadScenario(null)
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

  const analyze = async () => {
    setPhase('analyzing')
    await wait(2200)
    const a = scenario ? { ...scenario.analysis } : { ...UPLOAD_RESULTS[demoAi ? 'ai-modified' : 'no-ai'] }
    setAnalysis(a)
    // No AI: nothing to say — it is simply published.
    if (a.contentClass === 'no-ai') finish(a)
    else setPhase('verdict')
  }

  const addOriginal = async (orig: string) => {
    if (!image) return
    setOriginal(orig)
    setPhase('comparing')
    await wait(1200)
    try {
      setComparison(await compareImages(image, orig))
    } catch {
      setComparison(null)
    }
    setPhase('verdict')
  }

  function finish(given?: Analysis) {
    const base = given ?? analysis
    if (!base) return
    const final: Analysis =
      base.contentClass === 'ai-modified'
        ? { ...base, original: original && comparison?.outcome === 'matched' ? 'available' : 'not-verified' }
        : base
    setAnalysis(final)
    const r = moderate({
      aiClass: final.contentClass,
      ...(scenario?.signals ?? { depictsRealPerson: false, consent: 'unknown' as const }),
    })
    setResult(r)
    setPhase('result')
    const title = scenario?.title ?? 'Your photo'

    if (r.decision === 'blocked') {
      if (scenario?.id === 'fraud') markEvent('fraud-blocked')
      notify({ kind: 'blocked', audience: 'creator', title: 'Publication blocked', text: `“${title}” was not published: ${r.policy}.`, image: image ?? undefined })
      if (scenario?.id === 'fraud' && shield === 'active') {
        notify({ kind: 'identity', audience: 'protected', title: 'Identity Shield', text: 'An AI investment ad using a protected face was blocked automatically.', image: image ?? undefined })
      }
    } else if (r.decision === 'review' && scenario && image) {
      startReview(scenario.id, image)
    } else if (r.decision === 'approved' && image) {
      publish({
        id: `post-${Date.now()}`,
        author: PEOPLE.creator,
        timeAgo: 'now',
        caption: caption.trim() || 'New post',
        image,
        original: final.original === 'available' ? (original ?? undefined) : undefined,
        imageAlt: 'Photo published in the demo.',
        originalAlt: 'Original provided by the uploader.',
        changeSummary: 'Edited with AI',
        analysis: final,
        stats: { likes: 0, comments: 0, shares: 0 },
        userCreated: true,
      })
      showToast('Published to Orbit')
    }
  }

  const review = scenario ? reviews.find((r) => r.scenarioId === scenario.id) : null
  const aiFound = analysis ? analysis.contentClass === 'ai-generated' || analysis.contentClass === 'ai-modified' : false

  /* ---------------------------------------------------------------- */

  if (phase === 'choose') {
    return (
      <div className="space-y-4 p-4">
        <h2 className="text-lg font-semibold">New post</h2>
        <label htmlFor="own-upload" className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-sky/60 bg-paper p-6 text-center hover:bg-brand-50">
          <ImagePlus className="size-8 text-brand" />
          <span className="text-sm font-medium">Choose a photo</span>
          <span className="text-xs text-ink-soft">It stays in your browser.</span>
        </label>
        <input
          id="own-upload"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const u = fileUrl(e)
            if (!u) return
            reset()
            setImage(u)
            setCaption('')
            setDemoAi(false)
            setPhase('compose')
          }}
        />
        <p className="text-[11px] font-semibold tracking-wider text-ink-soft uppercase">Or try an example</p>
        <div className="grid grid-cols-2 gap-2.5">
          {SCENARIOS.map((s) => (
            <button key={s.id} id={`scenario-${s.id}`} type="button" onClick={() => pick(s)} className="overflow-hidden rounded-xl border border-line bg-white text-left transition hover:shadow-card">
              <img src={s.image} alt="" className="aspect-[4/3] w-full object-cover" />
              <span className="block px-2.5 pt-2 text-xs font-semibold">{s.title}</span>
              <span className="block px-2.5 pb-2 text-[11px] text-ink-soft">{s.subtitle}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div id="create-panel" className="pb-6">
      <div className="flex items-center gap-2 border-b border-line px-3 py-2.5">
        <button type="button" onClick={reset} className="grid size-8 place-items-center rounded-full hover:bg-mist" aria-label="Back">
          <ArrowLeft className="size-5" />
        </button>
        <p className="flex-1 truncate text-sm font-semibold">{scenario ? scenario.title : 'New post'}</p>
      </div>

      <div className="relative bg-ink">
        {image && <img src={image} alt="Photo to publish" className="block max-h-[320px] w-full object-contain" />}
        {phase === 'analyzing' && <ScanOverlay />}
        {comparison?.overlay && phase !== 'result' && (
          <img src={comparison.overlay} alt="What was changed, highlighted in red" className="pointer-events-none absolute inset-0 m-auto max-h-[320px] w-full object-contain" />
        )}
      </div>

      <div className="space-y-4 p-4">
        {phase === 'compose' && (
          <>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={2}
              placeholder="Write a caption…"
              aria-label="Caption"
              className="w-full resize-none rounded-xl border border-line bg-white p-3 text-sm outline-none focus:border-sky"
            />
            {!scenario && (
              <label className="flex items-center gap-2 text-xs text-ink-soft">
                <input type="checkbox" checked={demoAi} onChange={(e) => setDemoAi(e.target.checked)} className="accent-brand" />
                Demo: pretend AI is found in this photo <SimTag />
              </label>
            )}
            <button type="button" id="analyze-publish" onClick={analyze} className="btn-primary w-full">
              Share
            </button>
          </>
        )}

        {phase === 'analyzing' && (
          <p className="flex items-center justify-center gap-2 py-4 text-base font-medium">
            <Loader2 className="size-5 animate-spin text-sky" /> Analyzing…
          </p>
        )}

        {phase === 'comparing' && (
          <p className="flex items-center justify-center gap-2 py-4 text-sm">
            <Loader2 className="size-5 animate-spin text-sky" /> Checking the original…
          </p>
        )}

        {phase === 'verdict' && analysis && !aiFound && (
          <div className="space-y-3 text-center">
            <p className="flex items-center justify-center gap-2 text-lg font-semibold text-ok">
              <CircleCheck className="size-6" /> No AI found
            </p>
            <p className="text-sm text-ink-soft">You can publish your photo.</p>
            <button type="button" id="publish-now" onClick={() => finish()} className="btn-primary w-full">
              Publish
            </button>
          </div>
        )}

        {phase === 'verdict' && analysis && aiFound && (
          <div className="space-y-3">
            <p className="flex items-center justify-center gap-2 text-lg font-semibold text-brand">
              <Sparkles className="size-6" /> AI found
            </p>

            {analysis.contentClass === 'ai-generated' ? (
              <>
                <p className="text-center text-sm text-ink-soft">This image was made with AI. It will be published with an AI tag.</p>
                <button type="button" id="publish-now" onClick={() => finish()} className="btn-primary w-full">
                  Publish with AI tag
                </button>
              </>
            ) : original ? (
              <>
                <div className="flex items-center gap-3 rounded-xl border border-ok/30 bg-ok-50 p-3 text-sm">
                  <img src={original} alt="Original you added" className="h-12 w-16 shrink-0 rounded object-cover" />
                  <p>
                    {comparison?.outcome === 'matched' ? (
                      <>
                        <strong className="text-ok">Original added.</strong> The changes are marked in red. People will be able to hold your photo to see it.
                      </>
                    ) : (
                      <>This doesn’t look like the same photo. It will be published with an AI tag.</>
                    )}
                  </p>
                </div>
                <button type="button" id="publish-now" onClick={() => finish()} className="btn-primary w-full">
                  Publish
                </button>
              </>
            ) : (
              <>
                <p className="text-center text-sm text-ink-soft">This photo was edited with AI. Please add the real photo, without the edits.</p>
                {scenario?.original && (
                  <button type="button" id="use-sample-original" onClick={() => addOriginal(scenario.original!)} className="btn-primary w-full">
                    <Upload className="size-4" /> Add the real photo
                  </button>
                )}
                <label htmlFor="original-upload" className={`${scenario?.original ? 'btn-secondary' : 'btn-primary'} w-full cursor-pointer`}>
                  <Upload className="size-4" /> {scenario?.original ? 'Choose another file' : 'Add the real photo'}
                </label>
                <input
                  id="original-upload"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const u = fileUrl(e)
                    if (u) addOriginal(u)
                  }}
                />
                <button type="button" id="continue-without" onClick={() => finish()} className="btn-ghost w-full">
                  I don’t want to add it
                </button>
                <p className="text-center text-xs text-ink-soft">Without the real photo, it will be published with an AI tag.</p>
              </>
            )}
          </div>
        )}

        {phase === 'result' && result && analysis && (
          <div className="animate-slide-up space-y-4">
            {result.decision === 'approved' && (
              <div className="rounded-2xl border border-ok/30 bg-ok-50 p-4 text-center">
                <p className="flex items-center justify-center gap-2 font-semibold text-ok">
                  <CircleCheck className="size-5" /> Published
                </p>
                <ContentLabel analysis={analysis} size="md" className="mt-2" />
              </div>
            )}
            {result.decision === 'blocked' && (
              <div className="rounded-2xl border border-danger/30 bg-danger-50 p-4">
                <p className="flex items-center gap-2 font-semibold text-danger">
                  <Ban className="size-5" /> Not published
                </p>
                <p className="mt-1 text-sm font-medium">{result.policy}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {result.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-ink-soft">Stopped before anyone could see or share it.</p>
              </div>
            )}
            {result.decision === 'review' && (
              <div className="rounded-2xl border border-[#ead7b5] bg-warn-50 p-4">
                <p className="flex items-center gap-2 font-semibold text-warn">
                  <Clock3 className="size-5" /> Waiting for human review
                </p>
                <p className="mt-1 text-sm font-medium">{result.policy}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {result.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                {review && (
                  <p className="mt-3 flex items-center gap-2 border-t border-[#ead7b5] pt-3 text-xs font-medium" aria-live="polite">
                    {review.status === 'decided' ? <CircleCheck className="size-4 text-ok" /> : <Loader2 className="size-4 animate-spin text-warn" />}
                    {review.status === 'decided'
                      ? review.outcome
                      : review.status === 'assigned'
                        ? 'A reviewer is looking at it'
                        : review.status === 'queued'
                          ? 'In the review queue'
                          : 'Received — not visible to anyone yet'}
                  </p>
                )}
              </div>
            )}

            {scenario?.id === 'politician-satire' && (
              <button type="button" onClick={() => loadScenario('politician-real')} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left text-sm hover:bg-mist">
                <ShieldAlert className="size-5 shrink-0 text-danger" />
                <span>
                  <span className="block font-medium">Compare: same face, presented as real news</span>
                  <span className="text-xs text-ink-soft">That version is blocked.</span>
                </span>
              </button>
            )}
            {scenario?.id === 'politician-real' && (
              <button type="button" onClick={() => loadScenario('politician-satire')} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left text-sm hover:bg-mist">
                <Clock3 className="size-5 shrink-0 text-warn" />
                <span>
                  <span className="block font-medium">Compare: clearly labelled satire</span>
                  <span className="text-xs text-ink-soft">That version goes to human review.</span>
                </span>
              </button>
            )}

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
            {analysis.contentClass !== 'no-ai' && (
              <p className="text-center text-[11px] text-ink-soft">
                Tag: {labelText(analysis)} · <SimTag />
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
