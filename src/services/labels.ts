import type { Analysis, ContentClass } from '../types'

/** Short class names (used in filters, legends). */
export const CLASS_NAME: Record<ContentClass, string> = {
  'ai-generated': 'Fully AI-generated',
  'ai-modified': 'Partially AI-modified',
  'minor-edits': 'Minor cosmetic modifications',
  'no-ai': 'No AI detected',
  inconclusive: 'Detection inconclusive',
}

/** The label viewers see on a post. Never claims authenticity. */
export function labelText(a: Analysis): string {
  switch (a.contentClass) {
    case 'ai-generated':
      return a.tag ? `AI-generated · ${a.tag}` : 'AI-generated content'
    case 'ai-modified':
      return a.original === 'available' ? 'AI-modified content — Original available' : 'AI-modified content — Original not verified'
    case 'minor-edits':
      return 'Minor edits'
    case 'no-ai':
      return 'No AI detected'
    case 'inconclusive':
      return 'Detection inconclusive'
  }
}

export const CLASS_HELP: Record<ContentClass, string> = {
  'ai-generated': 'The whole image or video appears to have been created by an AI model.',
  'ai-modified': 'Parts of a real image appear to have been added, removed or replaced with AI.',
  'minor-edits': 'Cosmetic adjustments such as lighting, colour or retouching. No original is required.',
  'no-ai': 'Our analysis found no signs of AI. This does not mean the content is authentic or true.',
  inconclusive: 'The analysis could not reach a reliable result. Treat it with the same care as any other content.',
}

export const FALSE_CONFIDENCE_NOTICE = 'AI detection is not perfect. Content without an AI label is not necessarily authentic.'

export const SIMULATION_NOTICE =
  'Prototype demonstration: detection, signature checks, comparisons, face registration and moderation results are simulated.'
