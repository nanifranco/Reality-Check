/**
 * Demo feed. All accounts, tools and companies are fictional; all provenance
 * manifests are SIMULATED. Image credits: see CREDITS.md.
 */
import crowdModified from '../assets/demo/crowd_modified.jpg'
import crowdOriginal from '../assets/demo/crowd_original.jpg'
import rainbowModified from '../assets/demo/rainbow_modified.jpg'
import rainbowOriginal from '../assets/demo/rainbow_original.jpg'
import beachModified from '../assets/demo/beach_modified.jpg'
import beachOriginal from '../assets/demo/beach_original.jpg'
import palaceModified from '../assets/demo/palace_modified.jpg'
import palaceOriginal from '../assets/demo/palace_original.jpg'
import aiLake from '../assets/demo/ai_dusk_lake.jpg'
import aiMarble from '../assets/demo/ai_marble.jpg'
import snowPark from '../assets/demo/human_snow_park.jpg'
import cat from '../assets/demo/human_cat.jpg'
import aerial from '../assets/demo/human_aerial.jpg'
import hotel from '../assets/demo/human_hotel.jpg'
import scamFlyer from '../assets/demo/scam_flyer.jpg'
import type { Post } from '../types'

export const IMAGES = {
  crowdModified,
  crowdOriginal,
  rainbowModified,
  rainbowOriginal,
  beachModified,
  beachOriginal,
  palaceModified,
  palaceOriginal,
  aiLake,
  aiMarble,
  snowPark,
  cat,
  aerial,
  hotel,
  scamFlyer,
}

/** Id of the post the guided demo points at. */
export const GUIDE_POST_ID = 'p-crowd'

export const DEMO_POSTS: Post[] = [
  {
    id: 'p-crowd',
    author: { name: 'Campus Pulse', handle: 'campuspulse', initials: 'CP', tone: 'bg-brand text-white', verified: true },
    timeAgo: '12m',
    caption: 'Massive turnout at the student union walkout this afternoon. The whole campus showed up! 📣',
    image: crowdModified,
    original: crowdOriginal,
    imageAlt: 'A campus road and lawn filled with about twenty people walking.',
    originalAlt: 'The same campus road with only three people standing on it.',
    changeSummary: 'People added with generative fill',
    manifest: {
      signatureStatus: 'valid',
      signer: 'Pixelforge Labs (fictional)',
      tool: 'Pixelforge Studio 5',
      signedAt: '2026-12-01T14:22:00Z',
      generationType: 'edited',
      actions: [
        { action: 'generative_fill', description: 'Added 21 people', region: 'Road and lawn' },
        { action: 'sharpen', description: 'Global sharpening' },
      ],
      originalLinked: true,
    },
    stats: { likes: 1284, comments: 342, shares: 517 },
  },
  {
    id: 'p-snow',
    author: { name: 'Mina Park', handle: 'mina.walks', initials: 'MP', tone: 'bg-sky text-ink' },
    timeAgo: '38m',
    caption: 'First proper snow of the season. The park was so quiet tonight ❄️',
    image: snowPark,
    imageAlt: 'A snowy park at night with bare trees and lit houses in the background.',
    manifest: { signatureStatus: 'absent', actions: [] },
    stats: { likes: 211, comments: 18, shares: 4 },
  },
  {
    id: 'p-ailake',
    author: { name: 'Studio Nocturne', handle: 'studio.nocturne', initials: 'SN', tone: 'bg-ink text-white' },
    timeAgo: '1h',
    caption: 'Dreamscape #14 — dusk over a lake that doesn’t exist. Prompted and curated by me, rendered by a model.',
    image: aiLake,
    imageAlt: 'A soft pink and violet illustration of hills, round trees and their reflection on a calm lake.',
    manifest: {
      signatureStatus: 'valid',
      signer: 'Aurora Models (fictional)',
      tool: 'Aurora Image 3',
      signedAt: '2026-12-01T12:05:00Z',
      generationType: 'generated',
      actions: [{ action: 'text_to_image', description: 'Generated from a text prompt' }],
    },
    stats: { likes: 932, comments: 61, shares: 88 },
  },
  {
    id: 'p-rainbow',
    author: { name: 'Northern Trails', handle: 'northern.trails', initials: 'NT', tone: 'bg-emerald-600 text-white' },
    timeAgo: '2h',
    caption: 'Double rainbow over the meadow right after this morning’s storm. Nature is unreal 🌈',
    image: rainbowModified,
    original: rainbowOriginal,
    imageAlt: 'A green meadow and pine forest under a blue sky with a bright rainbow arcing over the trees.',
    originalAlt: 'The same meadow and forest with no rainbow in the sky.',
    changeSummary: 'Rainbow added to the sky',
    manifest: {
      signatureStatus: 'valid',
      signer: 'Lumen Photo Co. (fictional)',
      tool: 'Lumen Enhance AI',
      signedAt: '2026-12-01T09:41:00Z',
      generationType: 'edited',
      actions: [
        { action: 'generative_fill', description: 'Added a rainbow', region: 'Sky' },
        { action: 'color_grade', description: 'Saturation +12%' },
      ],
      originalLinked: true,
    },
    stats: { likes: 3410, comments: 128, shares: 402 },
  },
  {
    id: 'p-aerial',
    author: { name: 'Leo Martins', handle: 'leo.flies', initials: 'LM', tone: 'bg-amber-500 text-white' },
    timeAgo: '3h',
    caption: 'Window seat view on the way in this morning ✈️',
    image: aerial,
    imageAlt: 'Aerial view of a coastal city with green forests and a long beach.',
    manifest: {
      signatureStatus: 'stripped',
      actions: [],
      note: 'Fragments of a provenance block were found, but the signature and edit history have been removed (e.g. by re-encoding or a screenshot).',
    },
    stats: { likes: 87, comments: 6, shares: 2 },
  },
  {
    id: 'p-palace',
    author: { name: 'World Now 24', handle: 'worldnow24', initials: 'W', tone: 'bg-red-600 text-white' },
    timeAgo: '4h',
    caption: 'BREAKING: Historic palace courtyard under water after overnight storm. Share to warn others!',
    image: palaceModified,
    original: palaceOriginal,
    imageAlt: 'A lit palace façade at night with the courtyard in front completely flooded.',
    originalAlt: 'The same palace façade at night with a dry cobblestone courtyard.',
    changeSummary: 'Courtyard replaced with flood water',
    manifest: {
      signatureStatus: 'valid',
      signer: 'Pixelforge Labs (fictional)',
      tool: 'Pixelforge Studio 5',
      signedAt: '2026-12-02T01:03:00Z',
      generationType: 'edited',
      actions: [
        { action: 'generative_replace', description: 'Replaced ground with water and reflections', region: 'Courtyard' },
      ],
      originalLinked: true,
    },
    stats: { likes: 5120, comments: 902, shares: 3876 },
  },
  {
    id: 'p-cat',
    author: { name: 'Jae Lee', handle: 'jae.lee', initials: 'JL', tone: 'bg-violet-600 text-white' },
    timeAgo: '5h',
    caption: 'Chelsea has opinions about Monday mornings.',
    image: cat,
    imageAlt: 'Close-up of a sleepy calico cat resting on a red blanket.',
    manifest: { signatureStatus: 'absent', actions: [] },
    stats: { likes: 642, comments: 40, shares: 12 },
  },
  {
    id: 'p-beach',
    author: { name: 'Coastline Escapes', handle: 'coastline.escapes', initials: 'CE', tone: 'bg-cyan-600 text-white' },
    timeAgo: '6h',
    caption: 'Book now and have the whole beach to yourself 🌊 Peaceful, quiet, untouched.',
    image: beachModified,
    original: beachOriginal,
    imageAlt: 'A wide lake beach with waves, two people walking at the shoreline and an empty grey sky.',
    originalAlt: 'The same beach with kites in the sky and kitesurfers in the water.',
    changeSummary: 'Kites and kitesurfers removed',
    manifest: {
      signatureStatus: 'valid',
      signer: 'Lumen Photo Co. (fictional)',
      tool: 'Lumen Enhance AI',
      signedAt: '2026-11-30T16:12:00Z',
      generationType: 'edited',
      actions: [
        { action: 'object_removal', description: 'Removed 7 kites', region: 'Sky' },
        { action: 'object_removal', description: 'Removed 5 people', region: 'Water' },
      ],
      originalLinked: true,
    },
    stats: { likes: 288, comments: 21, shares: 30 },
  },
  {
    id: 'p-marble',
    author: { name: 'Studio Nocturne', handle: 'studio.nocturne', initials: 'SN', tone: 'bg-ink text-white' },
    timeAgo: '8h',
    caption: 'Generative study in blue and charcoal. Would you hang this on your wall?',
    image: aiMarble,
    imageAlt: 'Abstract swirling pattern in blue, white and charcoal tones.',
    manifest: {
      signatureStatus: 'valid',
      signer: 'Aurora Models (fictional)',
      tool: 'Aurora Image 3',
      signedAt: '2026-12-01T08:00:00Z',
      generationType: 'generated',
      actions: [{ action: 'text_to_image', description: 'Generated from a text prompt' }],
    },
    stats: { likes: 401, comments: 33, shares: 9 },
  },
  {
    id: 'p-hotel',
    author: { name: 'Seoul Architecture Club', handle: 'skku.arch', initials: 'SA', tone: 'bg-slate-600 text-white' },
    timeAgo: '9h',
    caption: 'Modernist façade study from today’s field trip. Look at that rhythm of windows.',
    image: hotel,
    imageAlt: 'A white modernist hotel building with a grid of windows above a garden.',
    manifest: { signatureStatus: 'absent', actions: [] },
    stats: { likes: 156, comments: 9, shares: 3 },
  },
]
