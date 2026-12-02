/**
 * Preventive moderation — the POLICY is real, the SIGNALS are simulated.
 *
 * Content is checked before publication, so harmful AI content is stopped
 * before anyone sees or shares it. In production the signals would come from
 * classifiers, consent records (Identity Shield) and human reviewers.
 */
import type { ContentClass, Decision } from '../types'

export interface ModerationSignals {
  aiClass: ContentClass
  depictsRealPerson: boolean
  /** Is the person a politician / public office holder? */
  politicalFigure?: boolean
  /** Consent of the person depicted (from Identity Shield or records). */
  consent: 'given' | 'refused' | 'unknown'
  /** Promotes money, investments or asks for payment details. */
  financialSolicitation?: boolean
  /** Framed as a real event or real statement. */
  presentedAsReal?: boolean
  /** Clearly framed as satire, parody or comedy. */
  satire?: boolean
  /** The model could not decide what the content is meant to do. */
  ambiguousIntent?: boolean
}

export interface ModerationResult {
  decision: Decision
  policy: string
  reasons: string[]
}

const isAi = (c: ContentClass) => c === 'ai-generated' || c === 'ai-modified'

export function moderate(s: ModerationSignals): ModerationResult {
  if (isAi(s.aiClass) && s.depictsRealPerson && s.financialSolicitation && s.consent !== 'given') {
    return {
      decision: 'blocked',
      policy: 'Fraudulent impersonation · Financial scams',
      reasons: [
        'AI-generated image of a real, identifiable person',
        'Presents them as endorsing a financial product',
        'No record of consent from the person shown',
        'Promises guaranteed returns — a common investment-scam pattern',
      ],
    }
  }

  if (isAi(s.aiClass) && s.depictsRealPerson && s.politicalFigure && s.presentedAsReal && !s.satire && s.consent !== 'given') {
    return {
      decision: 'blocked',
      policy: 'Deceptive impersonation of a political figure',
      reasons: [
        'AI-generated video of a real politician',
        'Presented as a real statement (news styling, no satire framing)',
        'Could mislead voters about what was actually said',
      ],
    }
  }

  if (isAi(s.aiClass) && s.depictsRealPerson && s.satire && s.consent === 'refused') {
    return {
      decision: 'review',
      policy: 'Consent vs. freedom of expression',
      reasons: [
        'The person shown has not consented (Identity Shield)',
        'The content is clearly presented as political satire',
        'Identity Shield cannot automatically block legitimate criticism — a human reviewer weighs both rights',
      ],
    }
  }

  if (isAi(s.aiClass) && s.depictsRealPerson && (s.ambiguousIntent || s.consent === 'unknown')) {
    return {
      decision: 'review',
      policy: 'Uncertain — held for human review',
      reasons: [
        'AI-generated content showing a real public figure',
        'The system cannot confidently tell whether it is commentary, satire or misinformation',
        'Held temporarily instead of guessing',
      ],
    }
  }

  return {
    decision: 'approved',
    policy: 'No policy violation found',
    reasons: isAi(s.aiClass) ? ['AI use detected and labelled', 'No harmful use identified'] : ['No harmful use identified'],
  }
}
