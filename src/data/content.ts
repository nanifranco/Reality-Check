/**
 * Demo content. All people, accounts, companies and places are fictional.
 * All analysis results are SIMULATED. Image credits: CREDITS.md.
 */
import aerial from '../assets/demo/human_aerial.jpg'
import crowdModified from '../assets/demo/crowd_modified.jpg'
import crowdOriginal from '../assets/demo/crowd_original.jpg'
import aiLake from '../assets/demo/ai_dusk_lake.jpg'
import cat from '../assets/demo/human_cat.jpg'
import aiMarble from '../assets/demo/ai_marble.jpg'
import palaceModified from '../assets/demo/palace_modified.jpg'
import beachModified from '../assets/demo/beach_modified.jpg'
import beachOriginal from '../assets/demo/beach_original.jpg'
import protestModified from '../assets/demo/protest_modified.jpg'
import protestOriginal from '../assets/demo/protest_original.jpg'
import snow from '../assets/demo/human_snow_park.jpg'
import rainbowModified from '../assets/demo/rainbow_modified.jpg'
import rainbowOriginal from '../assets/demo/rainbow_original.jpg'
import aiArtUpload from '../assets/demo/ai_art_upload.jpg'
import fraudAd from '../assets/demo/fraud_ad.jpg'
import ambiguousRyu from '../assets/demo/ambiguous_ryu.jpg'
import politicianStatement from '../assets/demo/politician_statement.jpg'
import politicianSatire from '../assets/demo/politician_satire.jpg'
import hanaPortrait from '../assets/demo/hana_portrait.jpg'
import identityAttempt from '../assets/demo/identity_attempt.jpg'
import type { Analysis, Author, Post } from '../types'
import type { ModerationSignals } from '../services/moderationService'

export const IMAGES = { hanaPortrait, identityAttempt, politicianStatement, politicianSatire, protestModified, protestOriginal, beachModified, beachOriginal }

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */

export const PEOPLE = {
  viewer: { name: 'Mina Park', handle: 'mina.park', initials: 'MP', tone: 'bg-sky text-white' } as Author,
  creator: { name: 'Jun Lee', handle: 'jun.lee', initials: 'JL', tone: 'bg-brand text-white' } as Author,
  protected: {
    name: 'Hana Lim',
    handle: 'hana.lim',
    initials: 'HL',
    tone: 'bg-[#c9a24a] text-white',
    avatar: hanaPortrait,
    verified: true,
  } as Author,
}

export const PERSPECTIVES = {
  viewer: { label: 'Viewer', who: PEOPLE.viewer, description: 'Someone scrolling and consuming content' },
  creator: { label: 'Creator', who: PEOPLE.creator, description: 'Someone publishing content' },
  protected: { label: 'Protected person', who: PEOPLE.protected, description: 'Someone whose likeness is used through AI' },
} as const

/* ------------------------------------------------------------------ */
/* Feed                                                                */
/* ------------------------------------------------------------------ */

export const CROWD_POST_ID = 'p-crowd'

export const FEED: Post[] = [
  {
    id: 'p-travel',
    author: { name: 'Lena Ortiz', handle: 'lena.travels', initials: 'LO', tone: 'bg-emerald-700 text-white' },
    timeAgo: '8m',
    caption: 'Window seat on the way into Daebong this morning. That coastline ✈️',
    image: aerial,
    imageAlt: 'Aerial view of a coastal city, forests and a long beach.',
    analysis: {
      contentClass: 'no-ai',
      confidence: 'medium',
      signature: { available: false },
      findings: ['No generation or editing patterns found', 'Camera noise is consistent across the image', 'No digital signature in the file'],
    },
    stats: { likes: 412, comments: 23, shares: 8 },
  },
  {
    id: CROWD_POST_ID,
    author: { name: 'Daebong Forward', handle: 'daebong.forward', initials: 'DF', tone: 'bg-brand text-white', verified: true },
    timeAgo: '21m',
    caption: 'Thousands joined Councillor Han at City Square this afternoon. Daebong is ready for change. #DaebongForward',
    image: crowdModified,
    original: crowdOriginal,
    imageAlt: 'A public square with about twenty-four people walking across a road and lawn.',
    originalAlt: 'The same square with only three people.',
    changeSummary: 'About 21 people added',
    analysis: {
      contentClass: 'ai-modified',
      confidence: 'high',
      signature: { available: false },
      original: 'available',
      findings: [
        'About 21 people appear to have been added to the scene',
        'Several figures repeat with identical poses',
        'Lighting and shadow direction differ between added and original people',
        'Uploader provided the original — comparison matched the scene',
      ],
    },
    stats: { likes: 18284, comments: 2342, shares: 9517 },
  },
  {
    id: 'p-ailake',
    author: { name: 'Studio Nocturne', handle: 'studio.nocturne', initials: 'SN', tone: 'bg-ink text-white' },
    timeAgo: '44m',
    caption: 'Dusk over a lake that doesn’t exist. Prompted, curated and colour-graded by me.',
    image: aiLake,
    imageAlt: 'An AI-generated landscape of pink hills and round trees reflected in a calm lake.',
    analysis: {
      contentClass: 'ai-generated',
      confidence: 'high',
      signature: { available: true, issuer: 'Aurora Models (fictional)', tool: 'Aurora Image 3' },
      findings: ['Whole-image generation patterns', 'Digital signature confirms it was generated from a text prompt'],
    },
    stats: { likes: 932, comments: 61, shares: 88 },
  },
  {
    id: 'p-cat',
    author: { name: 'Jae Kim', handle: 'jae.kim', initials: 'JK', tone: 'bg-violet-700 text-white' },
    timeAgo: '1h',
    caption: 'Monday mood, as modelled by Chelsea.',
    image: cat,
    imageAlt: 'A sleepy calico cat resting on a red blanket.',
    analysis: {
      contentClass: 'minor-edits',
      confidence: 'medium',
      signature: { available: true, issuer: 'PhoneCam (fictional)', tool: 'Auto-enhance' },
      findings: ['Brightness and contrast adjusted', 'AI noise reduction applied', 'Nothing added or removed — no original needed'],
    },
    stats: { likes: 640, comments: 40, shares: 12 },
  },
  {
    id: 'p-palace',
    author: { name: 'World Now 24', handle: 'worldnow24', initials: 'W', tone: 'bg-red-800 text-white' },
    timeAgo: '1h',
    caption: 'Historic courthouse courtyard under water after last night’s storm.',
    image: palaceModified,
    imageAlt: 'A lit historic building at night with a flooded courtyard.',
    analysis: {
      contentClass: 'ai-modified',
      confidence: 'medium',
      signature: { available: false },
      original: 'not-verified',
      findings: [
        'The lower half of the image appears to have been replaced',
        'Reflections do not match the lights above',
        'Uploader chose to continue without the original',
      ],
    },
    stats: { likes: 5120, comments: 902, shares: 3876 },
  },
  {
    id: 'p-marble',
    author: { name: 'Studio Nocturne', handle: 'studio.nocturne', initials: 'SN', tone: 'bg-ink text-white' },
    timeAgo: '2h',
    caption: 'New illustration series: “Blue hour in marble”. Made with an image model, finished by hand.',
    image: aiMarble,
    imageAlt: 'A creative AI-generated illustration of swirling blue, white and charcoal forms.',
    analysis: {
      contentClass: 'ai-generated',
      confidence: 'high',
      signature: { available: true, issuer: 'Aurora Models (fictional)', tool: 'Aurora Image 3' },
      findings: ['Whole-image generation patterns', 'Digital signature available'],
    },
    stats: { likes: 401, comments: 33, shares: 9 },
  },
  {
    id: 'p-beach',
    author: { name: 'Sofia Reyes', handle: 'sofia.on.holiday', initials: 'SR', tone: 'bg-cyan-700 text-white' },
    timeAgo: '3h',
    caption: 'Finally had the beach (almost) to ourselves 🌊 Cleaned up the background a little.',
    image: beachModified,
    original: beachOriginal,
    imageAlt: 'A wide beach with two people at the shoreline and an empty sky.',
    originalAlt: 'The same beach with kites in the sky and kitesurfers in the water.',
    changeSummary: 'Kites and kitesurfers removed',
    analysis: {
      contentClass: 'ai-modified',
      confidence: 'high',
      signature: { available: true, issuer: 'Lumen Photo Co. (fictional)', tool: 'Magic Remove' },
      original: 'available',
      findings: ['7 kites and 5 people removed from the background', 'Digital signature records an object-removal edit'],
      context: 'Personal vacation photo — removing strangers from the background is a common, low-risk edit.',
    },
    stats: { likes: 288, comments: 21, shares: 3 },
  },
  {
    id: 'p-protest',
    author: { name: 'Daebong Civic Watch', handle: 'civic.watch', initials: 'CW', tone: 'bg-slate-700 text-white' },
    timeAgo: '4h',
    caption: 'Barely anyone showed up to yesterday’s transit march. So much for “the people”.',
    image: protestModified,
    original: protestOriginal,
    imageAlt: 'A public square with three people.',
    originalAlt: 'The same square with more than twenty people walking in a march.',
    changeSummary: 'About 19 people removed',
    analysis: {
      contentClass: 'ai-modified',
      confidence: 'high',
      signature: { available: true, issuer: 'Lumen Photo Co. (fictional)', tool: 'Magic Remove' },
      original: 'available',
      findings: ['About 19 people removed from the scene', 'Digital signature records an object-removal edit'],
      context:
        'Same technique as a holiday clean-up — but this appears to show a public event, where removing people can change how its size is perceived. Reality Check cannot reliably determine context, so it shows the information and leaves the judgement to you.',
    },
    stats: { likes: 2210, comments: 870, shares: 1544 },
  },
  {
    id: 'p-rainbow',
    author: { name: 'Northern Trails', handle: 'northern.trails', initials: 'NT', tone: 'bg-emerald-800 text-white' },
    timeAgo: '5h',
    caption: 'Meadow after the storm — added a little magic 🌈',
    image: rainbowModified,
    original: rainbowOriginal,
    imageAlt: 'A green meadow and pine forest with a rainbow over the trees.',
    originalAlt: 'The same meadow without a rainbow.',
    changeSummary: 'Rainbow added to the sky',
    analysis: {
      contentClass: 'ai-modified',
      confidence: 'high',
      signature: { available: true, issuer: 'Lumen Photo Co. (fictional)', tool: 'Generative Fill' },
      original: 'available',
      findings: ['A rainbow was added to the sky', 'Saturation increased'],
    },
    stats: { likes: 3410, comments: 128, shares: 402 },
  },
  {
    id: 'p-snow',
    author: { name: 'Mina Park', handle: 'mina.park', initials: 'MP', tone: 'bg-sky text-white' },
    timeAgo: '7h',
    caption: 'First snow in the park tonight ❄️',
    image: snow,
    imageAlt: 'A snowy park at night with bare trees and lit houses.',
    analysis: {
      contentClass: 'inconclusive',
      confidence: 'low',
      signature: { available: false },
      findings: ['Low light and heavy compression hide most detail', 'Signals point in different directions'],
    },
    stats: { likes: 211, comments: 18, shares: 4 },
  },
]

/* ------------------------------------------------------------------ */
/* Create-a-post scenarios                                             */
/* ------------------------------------------------------------------ */

export interface Scenario {
  id: string
  group: 'Labels & originals' | 'Preventive moderation' | 'Context & consent'
  title: string
  subtitle: string
  image: string
  /** Sample original available for comparison. */
  original?: string
  caption: string
  analysis: Analysis
  signals: Omit<ModerationSignals, 'aiClass'>
  /** Shown as a short tag on the scenario card. */
  badge?: string
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'vacation',
    group: 'Context & consent',
    title: 'Vacation photo',
    subtitle: 'People removed from the background',
    image: beachModified,
    original: beachOriginal,
    caption: 'Beach day, minus the crowds 🌊',
    analysis: {
      contentClass: 'ai-modified',
      confidence: 'high',
      signature: { available: false },
      findings: ['Several people and objects removed from the background', 'Fill texture differs from surrounding sand and sky'],
      context: 'Looks like a personal photo. Removing strangers from the background is usually low-risk.',
    },
    signals: { depictsRealPerson: false, consent: 'unknown' },
  },
  {
    id: 'protest',
    group: 'Context & consent',
    title: 'Protest photo',
    subtitle: 'Same edit: people removed',
    image: protestModified,
    original: protestOriginal,
    caption: 'Yesterday’s “huge” march. Look how many came.',
    analysis: {
      contentClass: 'ai-modified',
      confidence: 'high',
      signature: { available: false },
      findings: ['About 19 people removed from the scene', 'Fill texture differs from surrounding pavement'],
      context:
        'Possibly a public event. The same technique can change how its size is perceived. Reality Check cannot reliably determine context — it asks for the original and labels the post, but does not block it.',
    },
    signals: { depictsRealPerson: false, consent: 'unknown' },
  },
  {
    id: 'minor',
    group: 'Labels & originals',
    title: 'Landscape, lightly edited',
    subtitle: 'Brightness & colour only',
    image: rainbowOriginal,
    caption: 'Morning walk in the meadow.',
    analysis: {
      contentClass: 'minor-edits',
      confidence: 'medium',
      signature: { available: true, issuer: 'PhoneCam (fictional)', tool: 'Auto-enhance' },
      findings: ['Exposure and saturation adjusted', 'Nothing added or removed — no original required'],
    },
    signals: { depictsRealPerson: false, consent: 'unknown' },
  },
  {
    id: 'artwork',
    group: 'Preventive moderation',
    badge: 'Scenario A',
    title: 'Harmless AI artwork',
    subtitle: 'Generated from a prompt',
    image: aiArtUpload,
    caption: 'Experimenting with a new image model — “tide lines” 🌊',
    analysis: {
      contentClass: 'ai-generated',
      confidence: 'high',
      signature: { available: false },
      findings: ['Whole-image generation patterns detected', 'No digital signature — classified from image analysis alone'],
    },
    signals: { depictsRealPerson: false, consent: 'unknown' },
  },
  {
    id: 'fraud',
    group: 'Preventive moderation',
    badge: 'Scenario B',
    title: 'Investment ad',
    subtitle: 'Uses a news anchor’s face',
    image: fraudAd,
    caption: 'Hana Lim reveals how she doubled her savings 💸 Limited spots — invest today!',
    analysis: {
      contentClass: 'ai-generated',
      confidence: 'high',
      signature: { available: false },
      findings: ['Face of a known person synthesised by AI', 'Text promises guaranteed financial returns'],
    },
    signals: { depictsRealPerson: true, consent: 'unknown', financialSolicitation: true, presentedAsReal: true },
  },
  {
    id: 'ambiguous',
    group: 'Preventive moderation',
    badge: 'Scenario C',
    title: 'Politician at a march',
    subtitle: 'Unclear purpose',
    image: ambiguousRyu,
    caption: 'Spotted: Councillor Ryu at yesterday’s march?? 👀',
    analysis: {
      contentClass: 'ai-generated',
      confidence: 'medium',
      signature: { available: false },
      findings: ['Image appears AI-generated, imitating a real photo', 'Shows a real public figure at a real event'],
    },
    signals: { depictsRealPerson: true, politicalFigure: true, consent: 'unknown', ambiguousIntent: true },
  },
  {
    id: 'politician-real',
    group: 'Context & consent',
    title: 'Politician “statement”',
    subtitle: 'AI video presented as real news',
    image: politicianStatement,
    caption: 'BREAKING: Councillor Ryu announces transit fares will triple next month.',
    analysis: {
      contentClass: 'ai-generated',
      confidence: 'high',
      signature: { available: true, issuer: 'EchoVoice AI (fictional)', tool: 'Voice clone + video synthesis' },
      findings: ['Synthetic voice and face of a real politician', 'News-style graphics present it as a real statement'],
    },
    signals: { depictsRealPerson: true, politicalFigure: true, consent: 'refused', presentedAsReal: true },
  },
  {
    id: 'politician-satire',
    group: 'Context & consent',
    title: 'Politician satire',
    subtitle: 'AI video clearly labelled as parody',
    image: politicianSatire,
    caption: 'This week on The Late Show Daebong: “Councillor Ryu” unveils his nap-based economy 😴 #satire #parody',
    analysis: {
      contentClass: 'ai-generated',
      confidence: 'high',
      tag: 'Satire',
      signature: { available: true, issuer: 'EchoVoice AI (fictional)', tool: 'Voice clone + video synthesis' },
      findings: ['Synthetic voice and face of a real politician', 'Clear satire framing: show branding, “Parody” tag, comedic premise'],
    },
    signals: { depictsRealPerson: true, politicalFigure: true, consent: 'refused', satire: true },
  },
]

export const SCENARIO_LABEL: Record<string, string> = Object.fromEntries(SCENARIOS.map((s) => [s.id, s.title]))

/* ------------------------------------------------------------------ */
/* Identity Shield attempt                                              */
/* ------------------------------------------------------------------ */

export const IDENTITY_ATTEMPT = {
  by: { name: 'Daebong Sound Festival', handle: 'daebong.festival', initials: 'DS', tone: 'bg-rose-700 text-white' } as Author,
  platform: 'Orbit',
  aiUse: 'AI-generated image · face synthesis',
  image: identityAttempt,
  caption: 'Guess who’s headlining our afterparty? 🎤 See you Saturday!',
}
