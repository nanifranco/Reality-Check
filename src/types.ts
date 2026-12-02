/**
 * Shared domain types for the Reality Check prototype.
 * All analysis results in this prototype are SIMULATED.
 */

/** The five outcomes Reality Check's (simulated) analysis can produce. */
export type ContentClass =
  | 'ai-generated' // fully AI-generated
  | 'ai-modified' // partially AI-modified (significant)
  | 'minor-edits' // minor cosmetic modifications
  | 'no-ai' // no AI detected — NOT a guarantee of authenticity
  | 'inconclusive' // detection inconclusive

export type Confidence = 'high' | 'medium' | 'low'

export interface DigitalSignature {
  available: boolean
  issuer?: string
  tool?: string
}

export interface Analysis {
  contentClass: ContentClass
  confidence: Confidence
  signature: DigitalSignature
  /** Plain-language findings: what was detected. */
  findings: string[]
  /** For AI-modified content. */
  original?: 'available' | 'not-verified'
  /** Optional extra tag shown with the label (e.g. "Satire"). */
  tag?: string
  /** Context note when the same edit could mean different things. */
  context?: string
}

export interface Author {
  name: string
  handle: string
  initials: string
  /** Tailwind classes for the initials avatar. */
  tone: string
  /** Optional illustrated avatar. */
  avatar?: string
  verified?: boolean
}

export interface Post {
  id: string
  author: Author
  timeAgo: string
  caption: string
  image: string
  /** Original image (only when original is available). */
  original?: string
  imageAlt: string
  originalAlt?: string
  /** What changed, shown with Press to Reveal. */
  changeSummary?: string
  analysis: Analysis
  stats: { likes: number; comments: number; shares: number }
  isVideo?: boolean
  userCreated?: boolean
}

export interface FeedPreferences {
  hideAiGenerated: boolean
  hideAiModified: boolean
}

export type Perspective = 'viewer' | 'creator' | 'protected'

export type Section = 'feed' | 'create' | 'preferences' | 'shield' | 'notifications' | 'how'

export type Decision = 'approved' | 'blocked' | 'review'
