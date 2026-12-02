import type { DemoEvent, Modal, View } from '../context/DemoContext'

export interface GuideStep {
  title: string
  /** What the presenter does. */
  instruction: string
  /** One-line talking point for the audience. */
  talkingPoint: string
  view: View
  /** Modal to open for this step ('none' closes any open modal). */
  modal: Modal
  /** Example to pre-load in the Create flow. */
  preset?: string
  /** DOM id that gets highlighted and scrolled into view. */
  target: string
  /** Event that marks this step as done. */
  doneWhen: DemoEvent
}

export const GUIDE_STEPS: GuideStep[] = [
  {
    title: 'Open the feed',
    instruction: 'Election week in the (fictional) city of Daebong: rally photos, a “leaked” candidate audio, memes. Every post shows a Reality Check label under the username.',
    talkingPoint: 'We are not a new platform — we are a layer existing platforms plug in.',
    view: 'home',
    modal: 'none',
    target: 'feed',
    doneWhen: 'feed-opened',
  },
  {
    title: 'Find an AI-modified post',
    instruction: 'The “daebong.forward” rally photo is labelled AI-modified — the editing tool signed its changes. Tap “Why?” to see how.',
    talkingPoint: 'The label comes from a signature AI companies are required to embed.',
    view: 'home',
    modal: 'none',
    target: 'post-p-crowd',
    doneWhen: 'post-found',
  },
  {
    title: 'Press and hold to reveal',
    instruction: 'Press and hold the photo — the original appears. Release to go back. (Or use “Show original”.)',
    talkingPoint: 'The “thousands” at the rally were three people. Voters can see it for themselves.',
    view: 'home',
    modal: 'none',
    target: 'reveal-p-crowd',
    doneWhen: 'revealed',
  },
  {
    title: 'Pause before sharing',
    instruction: 'Tap the paper-plane (share) icon on the rally photo. Because it is AI-modified, Reality Check asks you to pause for 3 seconds. Real photos share instantly.',
    talkingPoint: 'We slow down fakes — never real evidence.',
    view: 'home',
    modal: 'none',
    target: 'post-p-crowd',
    doneWhen: 'share-paused',
  },
  {
    title: 'Choose what you see',
    instruction: 'In Content preferences, switch on “Hide fully AI-generated content”. The deepfake “leaked audio” and the AI art leave the feed instantly.',
    talkingPoint: 'A personal preference — not a judgement that one kind of content is better.',
    view: 'home',
    modal: 'settings',
    target: 'settings-sheet',
    doneWhen: 'hid-ai-generated',
  },
  {
    title: 'Post without the original',
    instruction: 'The edited beach photo is loaded. Press Next, then Share — sharing is restricted because the original is missing.',
    talkingPoint: 'Substantially modified photos need their original before they can spread.',
    view: 'home',
    modal: 'create',
    preset: 'edited',
    target: 'create-modal',
    doneWhen: 'publish-restricted',
  },
  {
    title: 'Add the original',
    instruction: 'Press “Add original” → “Use sample original” → “Verify original”, then Next and Share. It appears in the feed.',
    talkingPoint: 'The original is linked once, then travels with the post.',
    view: 'home',
    modal: 'create',
    target: 'create-modal',
    doneWhen: 'publish-approved',
  },
  {
    title: 'Stop a scam before it spreads',
    instruction: 'Pick the “Giveaway flyer” example, Next, Share. It is blocked before anyone sees it — and can be appealed.',
    talkingPoint: 'Prevention instead of relying on victims to report — with a fair appeal.',
    view: 'home',
    modal: 'create',
    preset: 'reset',
    target: 'create-modal',
    doneWhen: 'harm-blocked',
  },
  {
    title: 'Protect your face',
    instruction: 'In Likeness Shield, press “Scan my face”. Moments later, two requests arrive from accounts that want to publish AI content of you. Open one to see the post exactly as it would appear, then accept or decline.',
    talkingPoint: 'Nobody can publish an AI version of you without your consent. Real recordings are never blocked.',
    view: 'shield',
    modal: 'none',
    target: 'shield-enroll',
    doneWhen: 'shield-decided',
  },
]
