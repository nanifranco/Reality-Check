/**
 * Content analysis — SIMULATED.
 *
 * In the proposal, Reality Check analyses every upload with image-pattern
 * analysis and, when present, reads standardised digital signatures. It works
 * without signatures; signatures simply make results more reliable.
 *
 * This prototype does NOT analyse images. Each sample carries a pre-written
 * result, and uploads let the presenter choose which result to demonstrate.
 */
import type { Analysis, ContentClass } from '../types'

export const ANALYSIS_STAGES = [
  'Analyzing image patterns',
  'Checking for signs of AI modification',
  'Checking available digital signatures',
  'Classifying content',
  'Reviewing potential policy violations',
] as const

/** Results the presenter can choose for their own uploaded file. */
export const UPLOAD_RESULTS: Record<ContentClass, Analysis> = {
  'no-ai': {
    contentClass: 'no-ai',
    confidence: 'medium',
    signature: { available: false },
    findings: ['No generation or editing patterns found', 'No digital signature in the file'],
  },
  'minor-edits': {
    contentClass: 'minor-edits',
    confidence: 'medium',
    signature: { available: false },
    findings: ['Global brightness and colour adjustments', 'Light skin smoothing', 'No content added or removed'],
  },
  'ai-modified': {
    contentClass: 'ai-modified',
    confidence: 'medium',
    signature: { available: false },
    findings: ['Inconsistent noise in part of the image', 'Edges typical of generative fill'],
  },
  'ai-generated': {
    contentClass: 'ai-generated',
    confidence: 'high',
    signature: { available: true, issuer: 'Aurora Models (fictional)', tool: 'Aurora Image 3' },
    findings: ['Whole-image generation patterns', 'Signature: generated from a text prompt'],
  },
  inconclusive: {
    contentClass: 'inconclusive',
    confidence: 'low',
    signature: { available: false },
    findings: ['Heavy compression removed most detail', 'Signals point in different directions'],
  },
}

/** Significant AI modification → ask for the original. Minor edits never do. */
export function asksForOriginal(a: Analysis) {
  return a.contentClass === 'ai-modified'
}
