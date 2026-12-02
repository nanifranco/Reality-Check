import type { DemoEvent, DemoTab } from '../context/DemoContext'

export interface GuideStep {
  title: string
  /** What the presenter does. */
  instruction: string
  /** One-line talking point for the audience. */
  talkingPoint: string
  tab: DemoTab
  /** DOM id that gets highlighted and scrolled into view. */
  target: string
  /** Event that marks this step as done. */
  doneWhen: DemoEvent
}

export const GUIDE_STEPS: GuideStep[] = [
  {
    title: 'Open the feed',
    instruction: 'This is an ordinary social feed with Reality Check integrated. Every post carries a provenance label.',
    talkingPoint: 'We are not a new platform — we are a layer existing platforms plug in.',
    tab: 'feed',
    target: 'demo-feed',
    doneWhen: 'feed-opened',
  },
  {
    title: 'Find an AI-modified post',
    instruction: 'Look at the “Campus Pulse” post. It is labelled AI-modified because the editing tool signed its changes.',
    talkingPoint: 'The label comes from a signature the AI company is required to embed.',
    tab: 'feed',
    target: 'post-p-crowd',
    doneWhen: 'post-found',
  },
  {
    title: 'Press and hold to reveal',
    instruction: 'Press and hold the photo. The original appears instantly; release to return to the edited version.',
    talkingPoint: 'People can see exactly what changed — and decide for themselves.',
    tab: 'feed',
    target: 'reveal-p-crowd',
    doneWhen: 'revealed',
  },
  {
    title: 'Personalise the feed',
    instruction: 'In “Your feed, your choice”, switch on “Hide fully AI-generated content”. The feed updates immediately.',
    talkingPoint: 'A personal preference, not a judgement that one kind of content is better.',
    tab: 'feed',
    target: 'feed-preferences',
    doneWhen: 'hid-ai-generated',
  },
  {
    title: 'Publish without the original',
    instruction: 'In Create, the sample edited photo is loaded as “AI-modified”. Press “Publish” — publication is restricted.',
    talkingPoint: 'Substantially modified content needs its original before it can spread.',
    tab: 'create',
    target: 'publish-flow',
    doneWhen: 'publish-restricted',
  },
  {
    title: 'Submit the original',
    instruction: 'Choose “Use sample original”, run the verification and publish. The post appears in the feed with reveal enabled.',
    talkingPoint: 'The original is linked once, then travels with the post.',
    tab: 'create',
    target: 'publish-flow',
    doneWhen: 'publish-approved',
  },
  {
    title: 'Stop a harmful post',
    instruction: 'In Safety, run the check on “Celebrity crypto giveaway”. It is blocked before anyone sees it — and can be appealed.',
    talkingPoint: 'Prevention instead of relying on victims to report — with a fair appeal path.',
    tab: 'safety',
    target: 'scenario-crypto-scam',
    doneWhen: 'harm-blocked',
  },
]
