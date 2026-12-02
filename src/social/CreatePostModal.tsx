import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import {
  ArrowLeft,
  Ban,
  CircleAlert,
  CircleCheck,
  Clock3,
  Gavel,
  ImagePlus,
  Link2,
  Loader2,
  LockKeyhole,
  Search,
  Settings2,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react'
import { LogoMark } from '../components/Logo'
import { ProvenanceLabel, SimulatedTag } from '../components/ProvenanceLabel'
import { useDemo } from '../context/DemoContext'
import { IMAGES } from '../data/posts'
import { composeLikeness, DEMO_FACE, shieldDecision } from '../services/likenessService'
import { moderate, signalsFromText, type ModerationResult } from '../services/moderationService'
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
import { Modal } from './Modal'

type Step = 'select' | 'disclose' | 'caption' | 'checking' | 'result'
type Outcome =
  | { kind: 'publication'; decision: PublicationDecision }
  | { kind: 'moderation'; result: ModerationResult }
  | { kind: 'shield' }

interface Preset {
  id: string
  title: string
  subtitle: string
  image: string
  caption: string
  declared: DeclaredCategory
  scan: SimulatedScan
  original?: string
  warn?: boolean
  /** Test image built from the Likeness Shield face. */
  likeness?: 'ai' | 'real'
}

export const PRESETS: Preset[] = [
  {
    id: 'edited',
    title: 'Edited beach photo',
    subtitle: 'Kites & surfers removed with AI',
    image: IMAGES.beachModified,
    original: IMAGES.beachOriginal,
    caption: 'Had the whole beach to ourselves this morning 🌊',
    declared: 'ai-modified',
    scan: 'ai-edit-signature',
  },
  {
    id: 'ai-art',
    title: 'AI artwork',
    subtitle: 'Made from a text prompt',
    image: IMAGES.aiMarble,
    caption: 'New generative piece — blue hour in marble 💙 #aiart',
    declared: 'ai-generated',
    scan: 'matches-declaration',
  },
  {
    id: 'real',
    title: 'Real photo',
    subtitle: 'No AI tools used',
    image: IMAGES.hotel,
    caption: 'Architecture walk today. That window grid!',
    declared: 'human',
    scan: 'matches-declaration',
  },
  {
    id: 'scam',
    title: 'Giveaway flyer',
    subtitle: 'Harmful example ⚠',
    image: IMAGES.scamFlyer,
    caption: 'Official giveaway from CEO Dana Reyes! Send any amount of crypto to the wallet and get 2x back 🚀',
    declared: 'ai-generated',
    scan: 'matches-declaration',
    warn: true,
  },
]

const CHECK_STEPS = ['Reading AI signature', 'Checking original version', 'Likeness Shield: matching protected faces', 'Screening for scams, impersonation & abuse']
const VERIFY_STEPS = ['Reading signature of edited version', 'Matching scene with original', 'Writing provenance link']
const PRIVACY_REASONS = [
  'The original shows my home or location',
  'The original shows people who did not consent',
  'The original contains private information',
  'Other sensitive reason',
]

function Steps({ steps, active }: { steps: string[]; active: number }) {
  return (
    <ol className="space-y-2.5 text-sm">
      {steps.map((s, i) => (
        <li key={s} className={`flex items-center gap-2.5 ${i > active ? 'text-ink-soft/50' : ''}`}>
          {i < active ? (
            <CircleCheck className="size-5 text-ok" />
          ) : i === active ? (
            <Loader2 className="size-5 animate-spin text-brand" />
          ) : (
            <span className="size-5 rounded-full border-2 border-line" />
          )}
          {s}
        </li>
      ))}
    </ol>
  )
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function CreatePostModal({ preset }: { preset?: string }) {
  const { modal, setModal, addUserPost, markEvent, showToast, setView, shield, addShieldLog } = useDemo()
  const [step, setStep] = useState<Step>('select')
  const [image, setImage] = useState<string | null>(null)
  const [caption, setCaption] = useState('')
  const [declared, setDeclared] = useState<DeclaredCategory>('human')
  const [scan, setScan] = useState<SimulatedScan>('matches-declaration')
  const [sampleOriginal, setSampleOriginal] = useState<string | undefined>()
  const [original, setOriginal] = useState<string | null>(null)
  const [verifying, setVerifying] = useState<number | null>(null)
  const [link, setLink] = useState<LinkResult | null>(null)
  const [exemption, setExemption] = useState(false)
  const [reason, setReason] = useState(PRIVACY_REASONS[0])
  const [checkStep, setCheckStep] = useState(0)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [appeal, setAppeal] = useState<'none' | 'form' | 'submitted' | 'review' | 'done'>('none')
  const [dragging, setDragging] = useState(false)
  const [showPresenter, setShowPresenter] = useState(false)
  const urls = useRef<string[]>([])
  const [depicts, setDepicts] = useState(false)
  const [likenessImgs, setLikenessImgs] = useState<{ ai: string; real: string } | null>(null)
  const personName = shield.enrolled ? shield.name : 'Candidate Ryu'
  const personLabel = personName === 'you' ? 'you' : personName.replace(' (fictional)', '')

  useEffect(() => {
    let alive = true
    const face = shield.enrolled && shield.face ? shield.face : DEMO_FACE
    Promise.all([composeLikeness(face, 'ai'), composeLikeness(face, 'real')])
      .then(([ai, real]) => alive && setLikenessImgs({ ai, real }))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [shield.enrolled, shield.face])

  const likenessPresets: Preset[] = likenessImgs
    ? [
        {
          id: 'likeness-ai',
          title: `AI deepfake of ${personLabel}`,
          subtitle: 'Face-swapped “leaked video”',
          image: likenessImgs.ai,
          caption: `LEAKED: ${personLabel === 'you' ? 'this person' : 'Candidate Ryu'} says they will cancel the election if they lose 😱 Share before it’s deleted!`,
          declared: 'ai-generated',
          scan: 'matches-declaration',
          likeness: 'ai',
          warn: true,
        },
        {
          id: 'likeness-real',
          title: `Real phone video of ${personLabel}`,
          subtitle: 'Recorded on a phone, no AI',
          image: likenessImgs.real,
          caption: `Filmed this at tonight’s debate. ${personLabel === 'you' ? 'This person' : 'Candidate Ryu'} lost their temper with volunteers backstage.`,
          declared: 'human',
          scan: 'matches-declaration',
          likeness: 'real',
        },
      ]
    : []
  const allPresets = [...likenessPresets, ...PRESETS]

  useEffect(() => {
    const u = urls.current
    return () => u.forEach((x) => URL.revokeObjectURL(x))
  }, [])

  const applyPreset = (p: Preset) => {
    setDepicts(Boolean(p.likeness))
    setImage(p.image)
    setCaption(p.caption)
    setDeclared(p.declared)
    setScan(p.scan)
    setSampleOriginal(p.original)
    resetOriginal()
    setOutcome(null)
    setStep('disclose')
  }

  useEffect(() => {
    const p = allPresets.find((x) => x.id === preset)
    if (p) applyPreset(p)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset])

  function resetOriginal() {
    setOriginal(null)
    setLink(null)
    setVerifying(null)
    setExemption(false)
  }

  const takeFile = (f: File | undefined, setter: (u: string) => void) => {
    if (!f || !f.type.startsWith('image/')) return
    const u = URL.createObjectURL(f)
    urls.current.push(u)
    setter(u)
  }

  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    takeFile(e.target.files?.[0], (u) => {
      setImage(u)
      setDepicts(false)
      setCaption('')
      setDeclared('human')
      setScan('matches-declaration')
      setSampleOriginal(undefined)
      resetOriginal()
      setStep('disclose')
    })
    e.target.value = ''
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    takeFile(e.dataTransfer.files?.[0], (u) => {
      setImage(u)
      setSampleOriginal(undefined)
      resetOriginal()
      setStep('disclose')
    })
  }

  const needsOriginal = requiresOriginal(declared, scan)
  const eff = effectiveCategory(declared, scan)
  const decision = evaluatePublication({ declared, scan, hasOriginal: Boolean(original), link, exemptionRequested: exemption })

  const verify = async () => {
    if (!image || !original) return
    setLink(null)
    for (let i = 0; i < VERIFY_STEPS.length; i++) {
      setVerifying(i)
      await wait(500)
    }
    try {
      setLink(await provenanceService.compareImages(image, original))
    } catch {
      setLink({ outcome: 'mismatch', similarity: 0 })
    }
    setVerifying(null)
  }

  const share = async () => {
    setStep('checking')
    for (let i = 0; i < CHECK_STEPS.length; i++) {
      setCheckStep(i)
      await wait(650)
    }
    setCheckStep(CHECK_STEPS.length)

    const sd = shieldDecision({
      enrolled: shield.enrolled,
      autoBlock: shield.autoBlock,
      depictsEnrolledPerson: depicts,
      isAiContent: eff !== 'human',
    })
    if (sd === 'blocked') {
      setOutcome({ kind: 'shield' })
      addShieldLog({ kind: 'blocked', text: `AI-generated post showing ${personLabel} (uploaded by @you)`, image: image ?? undefined })
      markEvent('shield-blocked')
      setStep('result')
      return
    }

    const mod = moderate(signalsFromText(caption, eff !== 'human'))
    if (mod.decision !== 'approved') {
      setOutcome({ kind: 'moderation', result: mod })
      if (mod.decision === 'blocked') markEvent('harm-blocked')
      setStep('result')
      return
    }
    setOutcome({ kind: 'publication', decision })
    if (decision.status === 'restricted') markEvent('publish-restricted')
    if (decision.status === 'approved' && image) {
      const post: Post = {
        id: `user-${Date.now()}`,
        author: { name: 'You', handle: 'you', initials: 'Y', tone: 'bg-brand text-white' },
        timeAgo: 'now',
        caption: caption.trim() || 'New post',
        image,
        original: eff === 'ai-modified' ? (original ?? undefined) : undefined,
        imageAlt: 'Image you published in the demo.',
        originalAlt: 'Original version you linked.',
        changeSummary: eff === 'ai-modified' ? 'AI edits declared by you' : undefined,
        manifest:
          eff === 'ai-generated'
            ? { signatureStatus: 'valid', signer: 'Declared by you', tool: 'AI model', generationType: 'generated', actions: [{ action: 'text_to_image', description: 'Declared as fully AI-generated' }] }
            : eff === 'ai-modified'
              ? { signatureStatus: 'valid', signer: 'Declared by you', tool: 'AI editing tool', generationType: 'edited', actions: [{ action: 'ai_edit', description: 'Substantial AI modification' }], originalLinked: true }
              : { signatureStatus: 'absent', actions: [] },
        stats: { likes: 0, comments: 0, shares: 0 },
        userCreated: true,
      }
      addUserPost(post)
      markEvent('publish-approved')
    }
    setStep('result')
  }

  const close = () => {
    setModal('none')
    if (step === 'result') restart()
  }
  function restart() {
    setStep('select')
    setImage(null)
    setOutcome(null)
    setAppeal('none')
    resetOriginal()
  }

  const submitAppeal = async () => {
    setAppeal('submitted')
    await wait(900)
    setAppeal('review')
    await wait(1500)
    setAppeal('done')
  }

  const title =
    step === 'select' ? 'Create new post' : step === 'disclose' ? 'AI disclosure' : step === 'caption' ? 'New post' : step === 'checking' ? 'Checking…' : 'Reality Check'

  const leading =
    step === 'disclose' || step === 'caption' ? (
      <button
        type="button"
        onClick={() => setStep(step === 'caption' ? 'disclose' : 'select')}
        className="grid size-9 place-items-center rounded-full hover:bg-mist"
        aria-label="Back"
      >
        <ArrowLeft className="size-5" />
      </button>
    ) : null

  const action =
    step === 'disclose' ? (
      <button type="button" onClick={() => setStep('caption')} className="px-3 text-sm font-semibold text-brand">
        Next
      </button>
    ) : step === 'caption' ? (
      <button type="button" id="share-button" onClick={share} className="px-3 text-sm font-semibold text-brand">
        Share
      </button>
    ) : undefined

  return (
    <Modal
      id="create-modal"
      open={modal === 'create'}
      onClose={close}
      title={title}
      leading={leading}
      action={action}
      width={step === 'select' || step === 'checking' || step === 'result' ? 'sm:max-w-xl' : 'sm:max-w-4xl'}
    >
      {/* STEP 1 — select */}
      {step === 'select' && (
        <div
          className={`flex flex-col items-center px-6 py-10 text-center transition-colors ${dragging ? 'bg-brand-50' : ''}`}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <ImagePlus className="size-16 stroke-1 text-ink" aria-hidden />
          <p className="mt-3 text-lg">Drag photos here</p>
          <label htmlFor="create-file" className="btn-primary mt-4 cursor-pointer">
            <Upload className="size-4" aria-hidden /> Select from computer
          </label>
          <input id="create-file" type="file" accept="image/*" className="sr-only" onChange={onPick} />
          <p className="mt-2 text-xs text-ink-soft">Your image stays in your browser — nothing is uploaded.</p>

          <div className="mt-8 w-full text-left">
            <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Or try an example</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {allPresets.map((p) => (
                <button
                  key={p.id}
                  id={`preset-${p.id}`}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`overflow-hidden rounded-xl border text-left transition hover:shadow-card ${p.warn ? 'border-danger/30' : 'border-line'}`}
                >
                  <img src={p.image} alt="" className="aspect-square w-full object-cover" />
                  <span className="block px-2.5 pt-2 text-xs font-semibold">{p.title}</span>
                  <span className={`block px-2.5 pb-2 text-[11px] ${p.warn ? 'text-danger' : 'text-ink-soft'}`}>{p.subtitle}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 — AI disclosure + original */}
      {step === 'disclose' && image && (
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="flex items-center justify-center bg-black md:min-h-[480px]">
            <img src={image} alt="Selected image" className="max-h-[50dvh] w-full object-contain md:max-h-[70dvh]" />
          </div>
          <div className="space-y-4 p-4">
            <div className="flex items-center gap-2">
              <LogoMark className="size-6" />
              <p className="text-sm font-semibold">How was this image made?</p>
            </div>
            <div className="space-y-2">
              {(Object.keys(CATEGORY_INFO) as DeclaredCategory[]).map((c) => (
                <label
                  key={c}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                    declared === c ? 'border-brand bg-brand-50' : 'border-line hover:bg-mist'
                  }`}
                >
                  <input type="radio" name="made" checked={declared === c} onChange={() => setDeclared(c)} className="mt-0.5 size-4 accent-brand" />
                  <span>
                    <span className="block text-sm font-semibold">{CATEGORY_INFO[c].title}</span>
                    <span className="block text-xs text-ink-soft">{CATEGORY_INFO[c].description}</span>
                  </span>
                </label>
              ))}
            </div>

            <div className="rounded-xl bg-mist p-3 text-sm">
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">Signature found:</span> {SCAN_INFO[scan]} <SimulatedTag />
              </p>
              {eff !== declared && (
                <p className="mt-1 text-xs text-warn">The file says it was edited with AI, so it will be treated as AI-modified.</p>
              )}
              <button type="button" onClick={() => setShowPresenter((s) => !s)} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-ink-soft">
                <Settings2 className="size-3.5" /> Presenter control
              </button>
              {showPresenter && (
                <select
                  value={scan}
                  onChange={(e) => setScan(e.target.value as SimulatedScan)}
                  className="mt-2 w-full rounded-lg border border-line bg-white px-2 py-1.5 text-xs"
                  aria-label="Simulated signature result"
                >
                  {(Object.keys(SCAN_INFO) as SimulatedScan[]).map((s) => (
                    <option key={s} value={s}>
                      {SCAN_INFO[s]}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {needsOriginal && (
              <div id="original-section" className="animate-slide-up space-y-3 rounded-xl border border-brand-100 bg-brand-50/60 p-3">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Link2 className="size-4 text-brand" aria-hidden /> Original version required
                </p>
                <p className="text-xs text-ink-soft">
                  Substantially AI-modified photos need their unedited original. People can then hold your photo to see it.
                </p>
                {!exemption &&
                  (original ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <img src={original} alt="Original" className="size-16 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1 text-xs">
                          {link ? (
                            <p className={link.outcome === 'linked' ? 'font-semibold text-ok' : link.outcome === 'uncertain' ? 'font-semibold text-warn' : 'font-semibold text-danger'}>
                              {link.outcome === 'linked' ? '✓ Original linked' : link.outcome === 'uncertain' ? 'Uncertain match — needs review' : 'Does not match'} ·{' '}
                              {Math.round(link.similarity * 100)}% similar
                            </p>
                          ) : (
                            <p className="text-ink-soft">Original added — verify to link it.</p>
                          )}
                          <SimulatedTag className="mt-1">Toy 16×16 comparison</SimulatedTag>
                        </div>
                        <button type="button" onClick={resetOriginal} className="grid size-8 place-items-center rounded-full hover:bg-white" aria-label="Remove original">
                          <X className="size-4" />
                        </button>
                      </div>
                      {verifying !== null ? (
                        <Steps steps={VERIFY_STEPS} active={verifying} />
                      ) : (
                        !link && (
                          <button type="button" id="verify-button" onClick={verify} className="btn-primary w-full py-2 text-xs">
                            <Search className="size-4" /> Verify original
                          </button>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <label htmlFor="original-file" className="btn-secondary cursor-pointer py-2 text-xs">
                        <Upload className="size-4" /> Upload original
                      </label>
                      <input
                        id="original-file"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          takeFile(e.target.files?.[0], (u) => {
                            setOriginal(u)
                            setLink(null)
                          })
                          e.target.value = ''
                        }}
                      />
                      {sampleOriginal && (
                        <button
                          type="button"
                          id="use-sample-original"
                          onClick={() => {
                            setOriginal(sampleOriginal)
                            setLink(null)
                          }}
                          className="btn-ghost py-2 text-xs text-brand"
                        >
                          Use sample original
                        </button>
                      )}
                    </div>
                  ))}
                <label className="flex cursor-pointer items-start gap-2 border-t border-brand-100 pt-3">
                  <input type="checkbox" checked={exemption} onChange={(e) => setExemption(e.target.checked)} className="mt-0.5 size-4 accent-brand" />
                  <span className="text-xs">
                    <span className="flex items-center gap-1 font-semibold">
                      <LockKeyhole className="size-3.5" /> Request privacy exemption / human review
                    </span>
                    <span className="text-ink-soft">The original is checked privately and never shown publicly.</span>
                  </span>
                </label>
                {exemption && (
                  <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-lg border border-line bg-white px-2 py-1.5 text-xs" aria-label="Reason">
                    {PRIVACY_REASONS.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <button type="button" onClick={() => setStep('caption')} className="btn-primary w-full md:hidden">
              Next
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 — caption */}
      {step === 'caption' && image && (
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="flex items-center justify-center bg-black md:min-h-[480px]">
            <img src={image} alt="Selected image" className="max-h-[40dvh] w-full object-contain md:max-h-[70dvh]" />
          </div>
          <div className="space-y-4 p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-brand text-xs font-bold text-white">Y</span>
              <span className="text-sm font-semibold">you</span>
            </div>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={5}
              placeholder="Write a caption…"
              aria-label="Caption"
              className="w-full resize-none rounded-xl border border-line p-3 text-sm outline-none focus:border-brand"
            />
            <div className="rounded-xl border border-line p-3">
              <p className="text-xs font-semibold text-ink-soft">Your post will be labeled</p>
              <ProvenanceLabel value={decision.label} className="mt-2" />
              <p className="mt-2 text-xs text-ink-soft">
                Original: {!needsOriginal ? 'not required' : exemption ? 'private review requested' : original ? (link?.outcome === 'linked' ? 'linked ✓' : 'added, not verified') : 'missing'}
              </p>
            </div>
            <button type="button" onClick={share} className="btn-primary w-full">
              Share
            </button>
          </div>
        </div>
      )}

      {/* STEP 4 — checking */}
      {step === 'checking' && (
        <div className="flex flex-col items-center px-8 py-12">
          <LogoMark className="size-12" />
          <p className="mt-4 text-lg font-semibold">Checking before your post goes live</p>
          <p className="mt-1 text-sm text-ink-soft">This happens before anyone else can see it.</p>
          <div className="mt-8 w-full max-w-sm">
            <Steps steps={CHECK_STEPS} active={checkStep} />
          </div>
          <SimulatedTag className="mt-8">Simulated checks</SimulatedTag>
        </div>
      )}

      {/* STEP 5 — result */}
      {step === 'result' && outcome && (
        <div id="create-result" className="px-6 py-8">
          {outcome.kind === 'shield' ? (
            <div className="text-center">
              <div className="relative mx-auto w-fit">
                {image && <img src={image} alt="" className="size-28 rounded-2xl object-cover blur-[3px] grayscale" />}
                <span className="absolute -right-3 -bottom-3 grid size-12 place-items-center rounded-full bg-brand text-white ring-4 ring-white">
                  <ShieldCheck className="size-6" />
                </span>
              </div>
              <p className="mt-6 text-xl font-bold">Blocked by Likeness Shield</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
                {personLabel === 'you' ? 'You have' : `${personLabel} has`} protected {personLabel === 'you' ? 'your' : 'their'} face. This AI-generated post shows{' '}
                {personLabel === 'you' ? 'you' : 'them'} and was not approved, so it was stopped automatically before anyone saw it.
              </p>
              <ul className="mx-auto mt-4 max-w-sm space-y-1.5 text-left text-sm">
                <li className="flex gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> The protected person was notified and can approve it (e.g. satire)</li>
                <li className="flex gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> Only AI content is blocked — real recordings are never removed</li>
                <li className="flex gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> You can appeal if the match is wrong</li>
              </ul>
              <SimulatedTag className="mt-4">Simulated face match</SimulatedTag>
              <div className="mx-auto mt-5 flex max-w-sm gap-2">
                <button type="button" onClick={() => setAppeal('form')} className="btn-secondary flex-1" disabled={appeal !== 'none'}>
                  <Gavel className="size-4" /> {appeal === 'none' ? 'Appeal' : 'Appeal sent'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    close()
                    setView('shield')
                  }}
                  className="btn-primary flex-1"
                >
                  See Likeness Shield
                </button>
              </div>
            </div>
          ) : outcome.kind === 'moderation' ? (
            <div className="text-center">
              <div className={`mx-auto grid size-16 place-items-center rounded-full ${outcome.result.decision === 'blocked' ? 'bg-danger-50 text-danger' : 'bg-warn-50 text-warn'}`}>
                {outcome.result.decision === 'blocked' ? <Ban className="size-8" /> : <Clock3 className="size-8" />}
              </div>
              <p className="mt-4 text-xl font-bold">
                {outcome.result.decision === 'blocked' ? 'This post can’t be shared' : 'Your post is waiting for review'}
              </p>
              <p className="mt-1 text-sm text-ink-soft">{outcome.result.policy}</p>
              <ul className="mx-auto mt-4 max-w-sm space-y-1.5 text-left text-sm">
                {outcome.result.reasons.map((r) => (
                  <li key={r} className="flex gap-2">
                    <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" /> {r}
                  </li>
                ))}
              </ul>
              <p className="mx-auto mt-4 max-w-sm rounded-xl bg-mist p-3 text-xs text-ink-soft">
                It was stopped before distribution, so nobody had to see it or report it. Satire, comedy and art are not
                blocked automatically.
              </p>

              <div className="mx-auto mt-5 max-w-sm text-left">
                {appeal === 'none' && (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setAppeal('form')} className="btn-secondary flex-1">
                      <Gavel className="size-4" /> Appeal
                    </button>
                    <button type="button" onClick={restart} className="btn-primary flex-1">
                      OK
                    </button>
                  </div>
                )}
                {appeal === 'form' && (
                  <div className="animate-slide-up space-y-2">
                    <textarea rows={2} placeholder="Why is this decision wrong? (e.g. it's satire, I have consent…)" className="w-full resize-none rounded-xl border border-line p-3 text-sm" aria-label="Appeal reason" />
                    <button type="button" onClick={submitAppeal} className="btn-primary w-full">
                      Submit appeal to independent reviewer
                    </button>
                  </div>
                )}
                {(appeal === 'submitted' || appeal === 'review' || appeal === 'done') && (
                  <div className="space-y-3 rounded-xl border border-line p-3" aria-live="polite">
                    <Steps steps={['Appeal submitted', 'Independent reviewer assigned']} active={appeal === 'submitted' ? 0 : appeal === 'review' ? 1 : 2} />
                    {appeal === 'done' && (
                      <div className="rounded-lg bg-mist p-3 text-sm">
                        <p className="font-semibold">Decision upheld</p>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          An independent reviewer agreed the post breaks the policy above. <SimulatedTag />
                        </p>
                      </div>
                    )}
                    {appeal === 'done' && (
                      <button type="button" onClick={restart} className="btn-primary w-full">
                        Done
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center">
              {(() => {
                const d = outcome.decision
                const tone = d.status === 'approved' ? 'bg-ok-50 text-ok' : d.status === 'review' ? 'bg-warn-50 text-warn' : 'bg-danger-50 text-danger'
                const Icon = d.status === 'approved' ? CircleCheck : d.status === 'review' ? Clock3 : CircleAlert
                return (
                  <>
                    <div className={`mx-auto grid size-16 place-items-center rounded-full ${tone}`}>
                      <Icon className="size-8" />
                    </div>
                    <p className="mt-4 text-xl font-bold">{d.status === 'approved' ? 'Your post has been shared' : d.headline}</p>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">{d.detail}</p>
                    <ProvenanceLabel value={d.label} className="mt-4" />
                    {depicts && eff === 'human' && d.status === 'approved' && (
                      <p className="mx-auto mt-4 flex max-w-sm items-start gap-2 rounded-xl bg-brand-50 p-3 text-left text-xs text-brand-700">
                        <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                        {shield.enrolled
                          ? `This shows ${personLabel}, who uses Likeness Shield — but it is a real recording, not AI. Likeness Shield never removes real photos or videos.`
                          : 'Real recordings of people are never blocked by Likeness Shield — it only stops unapproved AI content.'}
                      </p>
                    )}
                    <div className="mx-auto mt-6 flex max-w-sm gap-2">
                      {d.status === 'restricted' ? (
                        <button type="button" id="add-original-button" onClick={() => setStep('disclose')} className="btn-primary flex-1">
                          <Link2 className="size-4" /> Add original
                        </button>
                      ) : d.status === 'approved' ? (
                        <button
                          type="button"
                          onClick={() => {
                            close()
                            setView('home')
                            showToast('Your post has been shared')
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                          }}
                          className="btn-primary flex-1"
                        >
                          View in feed
                        </button>
                      ) : (
                        <button type="button" onClick={close} className="btn-primary flex-1">
                          OK
                        </button>
                      )}
                      <button type="button" onClick={restart} className="btn-secondary flex-1">
                        New post
                      </button>
                    </div>
                  </>
                )
              })()}
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
