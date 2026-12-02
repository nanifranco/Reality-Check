/**
 * Provenance service — SIMULATED.
 *
 * In the proposal, AI generation/editing companies embed a standardised digital
 * signature into every output. Participating platforms call Reality Check to
 * read that signature and decide which label to display.
 *
 * This module does NOT detect AI content. It only interprets the simulated
 * manifests bundled with the demo, plus a very simple image-similarity check
 * used to illustrate "linking" an original to an edited upload. A production
 * system would replace `ProvenanceProvider` with a real signature verifier
 * (e.g. a C2PA validator) and a robust perceptual-matching service.
 */
import type { ProvenanceClass, ProvenanceManifest, SignatureStatus } from '../types'

export const SIMULATION_NOTICE =
  'Simulated provenance metadata. Reality Check reads signatures that AI tools embed — it does not claim to detect AI content on its own.'

export interface ClassificationResult {
  classification: ProvenanceClass
  /** Short, plain-language explanation for the label. */
  explanation: string
  /** Step-by-step trace of how the reader reached the decision. */
  trace: { step: string; result: string; ok: boolean | null }[]
}

/** Interface a real provenance backend would implement. */
export interface ProvenanceProvider {
  classify(manifest: ProvenanceManifest): ClassificationResult
  compareImages(a: string, b: string): Promise<LinkResult>
}

const SIGNATURE_TEXT: Record<SignatureStatus, string> = {
  valid: 'Signature present and cryptographically valid',
  absent: 'No AI signature found in the file',
  invalid: 'Signature present but does not validate',
  stripped: 'Signature fragments found — metadata appears removed',
}

/**
 * Turns a (simulated) manifest into one of the four provenance classes.
 * Pure function — easy to test and to replace.
 */
export function classifyManifest(manifest: ProvenanceManifest): ClassificationResult {
  const trace: ClassificationResult['trace'] = [
    {
      step: 'Read embedded signature',
      result: SIGNATURE_TEXT[manifest.signatureStatus],
      ok: manifest.signatureStatus === 'valid' ? true : manifest.signatureStatus === 'absent' ? null : false,
    },
  ]

  if (manifest.signatureStatus === 'invalid' || manifest.signatureStatus === 'stripped') {
    trace.push({ step: 'Check signer certificate', result: 'Could not be verified', ok: false })
    return {
      classification: 'unverified',
      explanation:
        'The file carries signs of a provenance signature that could not be verified. Its origin is uncertain — this is not an accusation that it was manipulated.',
      trace,
    }
  }

  if (manifest.signatureStatus === 'absent') {
    trace.push({ step: 'Look for AI generation or edit records', result: 'None present', ok: null })
    return {
      classification: 'no-indicators',
      explanation:
        'No AI signature was found. This is not proof that the image is authentic: signatures can be missing for many reasons, including tools that do not participate.',
      trace,
    }
  }

  trace.push({
    step: 'Check signer certificate',
    result: manifest.signer ? `Issued to ${manifest.signer}` : 'Valid certificate',
    ok: true,
  })

  if (manifest.generationType === 'generated') {
    trace.push({ step: 'Read generation record', result: 'Entire image produced by a model', ok: true })
    return {
      classification: 'ai-generated',
      explanation: `Signed as fully generated with ${manifest.tool ?? 'an AI model'}.`,
      trace,
    }
  }

  trace.push({
    step: 'Read edit records',
    result: `${manifest.actions.length} AI edit${manifest.actions.length === 1 ? '' : 's'} recorded`,
    ok: true,
  })
  trace.push({
    step: 'Original version',
    result: manifest.originalLinked
      ? manifest.originalPrivate
        ? 'Linked and held privately (exemption)'
        : 'Linked — viewers can reveal it'
      : 'Not linked',
    ok: manifest.originalLinked ? true : false,
  })
  return {
    classification: 'ai-modified',
    explanation: `Signed edits made with ${manifest.tool ?? 'an AI tool'}.`,
    trace,
  }
}

/* ------------------------------------------------------------------ */
/* Original ↔ modified linking (simulated verification)                */
/* ------------------------------------------------------------------ */

export type LinkOutcome = 'linked' | 'uncertain' | 'mismatch'

export interface LinkResult {
  outcome: LinkOutcome
  /** 0..1 similarity of a tiny grayscale fingerprint — illustrative only. */
  similarity: number
}

/** Thresholds for the toy similarity check. */
export const LINK_THRESHOLDS = { linked: 0.8, uncertain: 0.6 }

export function outcomeForSimilarity(similarity: number): LinkOutcome {
  if (similarity >= LINK_THRESHOLDS.linked) return 'linked'
  if (similarity >= LINK_THRESHOLDS.uncertain) return 'uncertain'
  return 'mismatch'
}

/**
 * Compares two grayscale fingerprints (same length) and returns a 0..1 score
 * based on mean absolute difference. Deliberately simple.
 */
export function fingerprintSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) return 0
  let diff = 0
  for (let i = 0; i < a.length; i++) diff += Math.abs(a[i] - b[i])
  return Math.max(0, 1 - diff / a.length / 255)
}

const FINGERPRINT_SIZE = 16

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image could not be loaded'))
    img.src = src
  })
}

/** Downscales an image to a 16×16 grayscale fingerprint using a canvas. */
export async function fingerprint(src: string): Promise<number[]> {
  const img = await loadImage(src)
  const canvas = document.createElement('canvas')
  canvas.width = FINGERPRINT_SIZE
  canvas.height = FINGERPRINT_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not available')
  ctx.drawImage(img, 0, 0, FINGERPRINT_SIZE, FINGERPRINT_SIZE)
  const { data } = ctx.getImageData(0, 0, FINGERPRINT_SIZE, FINGERPRINT_SIZE)
  const out: number[] = []
  for (let i = 0; i < data.length; i += 4) out.push(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2])
  return out
}

export async function compareImages(modifiedSrc: string, originalSrc: string): Promise<LinkResult> {
  const [a, b] = await Promise.all([fingerprint(modifiedSrc), fingerprint(originalSrc)])
  const similarity = fingerprintSimilarity(a, b)
  return { outcome: outcomeForSimilarity(similarity), similarity }
}

export const provenanceService: ProvenanceProvider = {
  classify: classifyManifest,
  compareImages,
}

/* ------------------------------------------------------------------ */
/* Display helpers                                                     */
/* ------------------------------------------------------------------ */

export const CLASS_LABEL: Record<ProvenanceClass, string> = {
  'no-indicators': 'No AI indicators detected',
  'ai-modified': 'AI-modified',
  'ai-generated': 'AI-generated',
  unverified: 'Unverified provenance',
}

export const CLASS_SHORT_HELP: Record<ProvenanceClass, string> = {
  'no-indicators': 'No AI signature found. Not a guarantee of authenticity.',
  'ai-modified': 'Edited with AI tools. The original can be revealed.',
  'ai-generated': 'Created entirely by an AI model.',
  unverified: 'Provenance could not be verified.',
}
