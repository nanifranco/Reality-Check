/**
 * Publication rules — "Mandatory Original Content Submission".
 *
 * The decision logic is real (it is the policy we propose); the inputs that
 * would come from a signature reader are SIMULATED and chosen by the presenter.
 */
import type { LinkResult } from './provenanceService'
import type { ProvenanceClass } from '../types'

export type DeclaredCategory = 'human' | 'ai-modified' | 'ai-generated'

/** What the (simulated) signature reader found in the uploaded file. */
export type SimulatedScan = 'matches-declaration' | 'ai-edit-signature' | 'unreadable'

export type PublicationStatus = 'approved' | 'restricted' | 'review'

export interface PublicationInput {
  declared: DeclaredCategory
  scan: SimulatedScan
  hasOriginal: boolean
  link?: LinkResult | null
  exemptionRequested?: boolean
}

export interface PublicationDecision {
  status: PublicationStatus
  /** Label that will be attached if/when the post is published. */
  label: ProvenanceClass
  requiresOriginal: boolean
  headline: string
  detail: string
}

export const CATEGORY_INFO: Record<DeclaredCategory, { title: string; description: string }> = {
  human: {
    title: 'Human-created',
    description: 'Captured or made without generative AI tools (basic exposure or crop edits are fine).',
  },
  'ai-modified': {
    title: 'AI-modified',
    description: 'A real photo or artwork that was substantially changed with AI (added, removed or replaced content).',
  },
  'ai-generated': {
    title: 'Fully AI-generated',
    description: 'Created entirely by an AI model from a prompt.',
  },
}

export const SCAN_INFO: Record<SimulatedScan, string> = {
  'matches-declaration': 'Signature consistent with your declaration',
  'ai-edit-signature': 'AI edit signature found in the file',
  unreadable: 'Signature present but unreadable',
}

/** Is an original version required before publishing? */
export function requiresOriginal(declared: DeclaredCategory, scan: SimulatedScan): boolean {
  return effectiveCategory(declared, scan) === 'ai-modified'
}

/** A detected AI-edit signature overrides a "human-created" declaration. */
export function effectiveCategory(declared: DeclaredCategory, scan: SimulatedScan): DeclaredCategory {
  if (scan === 'ai-edit-signature' && declared === 'human') return 'ai-modified'
  return declared
}

export function evaluatePublication(input: PublicationInput): PublicationDecision {
  const category = effectiveCategory(input.declared, input.scan)

  if (input.scan === 'unreadable' && category !== 'ai-generated') {
    return {
      status: 'review',
      label: 'unverified',
      requiresOriginal: false,
      headline: 'Additional review required',
      detail:
        'The file contains a provenance signature that could not be read. A human reviewer will check it. You can still publish later with an "Unverified provenance" label.',
    }
  }

  if (category === 'ai-generated') {
    return {
      status: 'approved',
      label: 'ai-generated',
      requiresOriginal: false,
      headline: 'Approved with mandatory label',
      detail: 'No original is needed for fully AI-generated content. It will always carry the "AI-generated" label.',
    }
  }

  if (category === 'human') {
    return {
      status: 'approved',
      label: 'no-indicators',
      requiresOriginal: false,
      headline: 'Ready to publish',
      detail: 'No AI signature found. Your post will show "No AI indicators detected", which never claims proof of authenticity.',
    }
  }

  // AI-modified from here on.
  const overridden = input.declared === 'human'
  const prefix = overridden ? 'An AI edit signature was found, so this upload is treated as AI-modified. ' : ''

  if (input.exemptionRequested) {
    return {
      status: 'review',
      label: 'ai-modified',
      requiresOriginal: true,
      headline: 'Pending human review (privacy exemption)',
      detail:
        prefix +
        'The original will be verified privately by a reviewer and will not be revealed publicly. The post will still carry the "AI-modified" label.',
    }
  }

  if (!input.hasOriginal) {
    return {
      status: 'restricted',
      label: 'ai-modified',
      requiresOriginal: true,
      headline: 'Publication restricted — original version missing',
      detail: prefix + 'Substantially AI-modified images need the unmodified original before they can be published.',
    }
  }

  if (!input.link) {
    return {
      status: 'restricted',
      label: 'ai-modified',
      requiresOriginal: true,
      headline: 'Verifying original…',
      detail: 'Run the provenance check to link the original to your edited version.',
    }
  }

  if (input.link.outcome === 'linked') {
    return {
      status: 'approved',
      label: 'ai-modified',
      requiresOriginal: true,
      headline: 'Original linked — publication approved',
      detail: 'Viewers will see the "AI-modified" label and can press and hold to reveal the original.',
    }
  }

  if (input.link.outcome === 'uncertain') {
    return {
      status: 'review',
      label: 'ai-modified',
      requiresOriginal: true,
      headline: 'Uncertain provenance — additional review required',
      detail: 'The original and the edited version only partly match. A human reviewer will confirm the link.',
    }
  }

  return {
    status: 'restricted',
    label: 'ai-modified',
    requiresOriginal: true,
    headline: 'Original does not match',
    detail: 'The submitted original does not appear to show the same scene. Upload the correct original or request human review.',
  }
}
