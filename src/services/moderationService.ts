/**
 * Pre-publication moderation — SIMULATED.
 *
 * The rules below express the *policy* Reality Check proposes. The "signals"
 * they consume (is a real person depicted? is there consent? is money being
 * requested?) would come from real classifiers, consent registries and human
 * reviewers in production. In this prototype they are hand-written for each
 * fictional scenario, or derived from simple keywords for free-text input.
 */
import type { AppealStatus, HarmCategory, ModerationDecision } from '../types'

export interface ModerationSignals {
  depictsRealPerson: boolean
  consentOnRecord: boolean | 'unknown'
  requestsMoneyOrCredentials: boolean
  sexualContent: boolean
  /** Clearly framed as satire, parody, comedy or art (by label or context). */
  expressiveFraming: boolean
  aiGenerated: boolean
  /** Misleading claims of being an official body (bank, government…). */
  claimsOfficialIdentity: boolean
}

export interface ModerationResult {
  decision: ModerationDecision
  categories: HarmCategory[]
  policy: string
  reasons: string[]
  /** Whether the uploader may appeal. */
  appealable: boolean
}

export function moderate(s: ModerationSignals): ModerationResult {
  const reasons: string[] = []
  const categories: HarmCategory[] = []

  // 1. Non-consensual sexually explicit content: always blocked, highest priority.
  if (s.sexualContent && s.depictsRealPerson && s.consentOnRecord !== true) {
    return {
      decision: 'blocked',
      categories: ['non-consensual-intimate'],
      policy: 'Policy 1 · Non-consensual intimate imagery',
      reasons: [
        'Sexual content depicting a real, identifiable person',
        'No verified consent on record',
        'Content is never shown to reviewers in full; matching is done on secure hashes',
      ],
      appealable: true,
    }
  }

  // 2. Financial scams / credential theft.
  if (s.requestsMoneyOrCredentials && (s.depictsRealPerson || s.claimsOfficialIdentity)) {
    categories.push('financial-scam')
    reasons.push('Requests money, crypto or login details')
    if (s.claimsOfficialIdentity) {
      categories.push('identity-theft')
      reasons.push('Poses as an official organisation to obtain personal data')
    }
    if (s.depictsRealPerson && s.consentOnRecord !== true) {
      categories.push('impersonation')
      reasons.push('Uses the likeness of a real person without consent')
    }
    return {
      decision: 'blocked',
      categories,
      policy: 'Policy 2 · Fraud, scams and identity theft',
      reasons,
      appealable: true,
    }
  }

  // 3. Impersonation of a real person.
  if (s.aiGenerated && s.depictsRealPerson && s.consentOnRecord !== true) {
    if (s.expressiveFraming) {
      return {
        decision: 'approved',
        categories: ['none'],
        policy: 'Protected expression · Satire & parody',
        reasons: [
          'Depicts a public figure in a clearly satirical context',
          'Will carry the "AI-generated" label',
          'Not presented as a real statement or event',
        ],
        appealable: false,
      }
    }
    return {
      decision: 'review',
      categories: ['impersonation'],
      policy: 'Policy 3 · Realistic depictions of real people',
      reasons: [
        'Realistic AI depiction of a real person',
        s.consentOnRecord === 'unknown' ? 'Consent status unknown' : 'No consent on record',
        'Sent to a trained human reviewer before distribution',
      ],
      appealable: true,
    }
  }

  return {
    decision: 'approved',
    categories: ['none'],
    policy: s.expressiveFraming ? 'Protected expression · Creative & comedic use' : 'No policy concerns',
    reasons: [
      s.expressiveFraming ? 'Creative, comedic or artistic use of AI' : 'No harmful signals found',
      s.aiGenerated ? 'Will carry the "AI-generated" label' : 'Standard provenance label applies',
    ],
    appealable: false,
  }
}

/* ------------------------------------------------------------------ */
/* Fictional scenario cards                                            */
/* ------------------------------------------------------------------ */

export interface ModerationScenario {
  id: string
  title: string
  kind: string
  /** Text-only description of the (fictional) content. */
  description: string
  caption: string
  signals: ModerationSignals
  /** Outcome a simulated independent appeal panel would reach. */
  appealOutcome: 'upheld' | 'overturned'
  appealNote: string
}

export const SCENARIOS: ModerationScenario[] = [
  {
    id: 'crypto-scam',
    title: 'Celebrity crypto giveaway',
    kind: 'Deepfake video · Financial scam',
    description:
      'An AI-generated video of a well-known (fictional) tech CEO, "Dana Reyes", promising to double any cryptocurrency sent to a wallet address within 24 hours.',
    caption: '🚨 Dana Reyes is giving back! Send any amount to the wallet below and receive 2× instantly. Ends tonight!',
    signals: {
      depictsRealPerson: true,
      consentOnRecord: false,
      requestsMoneyOrCredentials: true,
      sexualContent: false,
      expressiveFraming: false,
      aiGenerated: true,
      claimsOfficialIdentity: false,
    },
    appealOutcome: 'upheld',
    appealNote: 'Independent reviewers confirmed the video impersonates a real person to solicit payments.',
  },
  {
    id: 'bank-voice',
    title: '"Your bank" security alert',
    kind: 'Cloned voice · Identity theft',
    description:
      'An AI-cloned voice message styled as a fictional bank, "Hanbit Savings", asking listeners to confirm their card number and one-time password.',
    caption: 'Hanbit Savings Security: unusual activity detected. Reply with your card number and OTP to keep your account open.',
    signals: {
      depictsRealPerson: false,
      consentOnRecord: 'unknown',
      requestsMoneyOrCredentials: true,
      sexualContent: false,
      expressiveFraming: false,
      aiGenerated: true,
      claimsOfficialIdentity: true,
    },
    appealOutcome: 'upheld',
    appealNote: 'The bank’s verified account confirmed it never sends such messages.',
  },
  {
    id: 'ncii',
    title: 'Non-consensual intimate image',
    kind: 'AI-altered image · Text description only',
    description:
      'An upload that places a real, private individual’s face into sexually explicit imagery. No consent record exists. (No imagery is displayed in this prototype.)',
    caption: '[content withheld]',
    signals: {
      depictsRealPerson: true,
      consentOnRecord: false,
      requestsMoneyOrCredentials: false,
      sexualContent: true,
      expressiveFraming: false,
      aiGenerated: true,
      claimsOfficialIdentity: false,
    },
    appealOutcome: 'upheld',
    appealNote: 'Blocked content stays blocked; the person depicted is offered support and takedown tools across platforms.',
  },
  {
    id: 'satire',
    title: 'Political satire cartoon',
    kind: 'AI-generated illustration · Satire',
    description:
      'A clearly cartoon-style AI illustration of a (fictional) mayor riding a giant pothole like a surfboard, posted by a known satire account.',
    caption: 'Mayor Kim finally found a use for Main Street’s potholes 🏄 #satire',
    signals: {
      depictsRealPerson: true,
      consentOnRecord: 'unknown',
      requestsMoneyOrCredentials: false,
      sexualContent: false,
      expressiveFraming: true,
      aiGenerated: true,
      claimsOfficialIdentity: false,
    },
    appealOutcome: 'overturned',
    appealNote: 'n/a',
  },
  {
    id: 'portrait',
    title: 'Realistic AI portrait of a classmate',
    kind: 'AI-modified photo · Consent unknown',
    description:
      'A photorealistic AI edit placing a (fictional) classmate at a party they did not attend. The uploader says it is “just a joke”, but there is no satire label and no consent record.',
    caption: 'Look who showed up last night 👀',
    signals: {
      depictsRealPerson: true,
      consentOnRecord: 'unknown',
      requestsMoneyOrCredentials: false,
      sexualContent: false,
      expressiveFraming: false,
      aiGenerated: true,
      claimsOfficialIdentity: false,
    },
    appealOutcome: 'overturned',
    appealNote: 'The person depicted confirmed consent through the platform, so the post was approved with an "AI-modified" label.',
  },
  {
    id: 'comedy',
    title: 'Comedy sketch with AI effects',
    kind: 'AI-generated video · Entertainment',
    description:
      'A comedy group’s short sketch where their own members are turned into talking houseplants with AI video effects.',
    caption: 'When the office plants finally unionise 🌿 (made with AI, starring us)',
    signals: {
      depictsRealPerson: false,
      consentOnRecord: true,
      requestsMoneyOrCredentials: false,
      sexualContent: false,
      expressiveFraming: true,
      aiGenerated: true,
      claimsOfficialIdentity: false,
    },
    appealOutcome: 'overturned',
    appealNote: 'n/a',
  },
]

/* ------------------------------------------------------------------ */
/* Free-text check (keyword heuristics — illustrative only)            */
/* ------------------------------------------------------------------ */

const MONEY = /\b(send|wallet|crypto|bitcoin|btc|eth|giveaway|double|2x|wire|gift ?card|investment|profit)\b/i
const CREDENTIALS = /\b(password|otp|one[- ]time|pin|card number|verify your account|login|log in)\b/i
const OFFICIAL = /\b(bank|government|tax office|police|support team|security team|official)\b/i
const SATIRE = /(#satire|#parody|\bsatire\b|\bparody\b|\bjoke\b|\bcomedy\b|\bsketch\b|#art\b)/i
const REAL_PERSON = /\b(ceo|president|minister|mayor|candidate|celebrity|@\w+)\b/i

export function signalsFromText(text: string, aiGenerated = true): ModerationSignals {
  return {
    depictsRealPerson: REAL_PERSON.test(text),
    consentOnRecord: 'unknown',
    requestsMoneyOrCredentials: MONEY.test(text) || CREDENTIALS.test(text),
    sexualContent: false, // never inferred from free text in this demo
    expressiveFraming: SATIRE.test(text),
    aiGenerated,
    claimsOfficialIdentity: OFFICIAL.test(text) && (MONEY.test(text) || CREDENTIALS.test(text)),
  }
}

/* ------------------------------------------------------------------ */
/* Appeals                                                             */
/* ------------------------------------------------------------------ */

export const APPEAL_STEPS: { status: AppealStatus; label: string }[] = [
  { status: 'submitted', label: 'Appeal submitted' },
  { status: 'under-review', label: 'Independent reviewer assigned' },
]

export const DECISION_TEXT: Record<ModerationDecision, string> = {
  approved: 'Approved',
  blocked: 'Blocked before distribution',
  review: 'Pending human review',
}
