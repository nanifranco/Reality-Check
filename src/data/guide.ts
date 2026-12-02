import type { DemoEvent } from '../state/store'
import type { Perspective, Section } from '../types'

export interface GuideStep {
  title: string
  say: string
  perspective: Perspective
  section: Section
  /** Element to highlight and scroll into view. */
  target?: string
  /** Scenario to pre-load in Create. */
  scenario?: string
  /** Select this post in the info panel. */
  selectPost?: string
  doneWhen?: DemoEvent
}

export const GUIDE: GuideStep[] = [
  {
    title: 'Browse a normal feed',
    say: 'This is Orbit, a fictional social network with Reality Check built in. Posts made or edited with AI carry a quiet label; everything else looks normal.',
    perspective: 'viewer',
    section: 'feed',
    target: 'feed-top',
  },
  {
    title: 'Discover AI-modified content',
    say: 'This rally photo is labelled “AI-modified content — Original available”. The panel explains what was detected — without a digital signature.',
    perspective: 'viewer',
    section: 'feed',
    target: 'post-p-crowd',
    selectPost: 'p-crowd',
    doneWhen: 'inspected',
  },
  {
    title: 'Press and hold to reveal',
    say: 'Press and hold the photo: the original appears. Release to return. We don’t tell people what to think — we give them the information.',
    perspective: 'viewer',
    section: 'feed',
    target: 'reveal-p-crowd',
    selectPost: 'p-crowd',
    doneWhen: 'revealed',
  },
  {
    title: 'Change AI content preferences',
    say: 'Two independent toggles. Turn one on and go back to the feed — it updates. A personal preference, not a judgement about AI.',
    perspective: 'viewer',
    section: 'preferences',
    target: 'pref-toggles',
    doneWhen: 'prefs-changed',
  },
  {
    title: 'Fraudulent ad — blocked before publication',
    say: 'Now as a creator: an AI ad showing a news anchor endorsing an investment. Press “Analyze & publish” — it is stopped before anyone sees it.',
    perspective: 'creator',
    section: 'create',
    scenario: 'fraud',
    target: 'create-panel',
    doneWhen: 'fraud-blocked',
  },
  {
    title: 'Identity Shield — say no',
    say: 'Press “Scan my face”. Seconds later: “Someone wants to post this about you.” Open it, look at the content, and decline it.',
    perspective: 'protected',
    section: 'shield',
    target: 'shield-area',
    doneWhen: 'identity-decided',
  },
  {
    title: 'The political satire exception',
    say: 'A councillor refused consent, but this video is clearly satire. Identity Shield can’t silence criticism: it goes to human review. Compare with the deceptive “real statement”, which is blocked.',
    perspective: 'creator',
    section: 'create',
    scenario: 'politician-satire',
    target: 'create-panel',
    doneWhen: 'satire-reviewed',
  },
]
