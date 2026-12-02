/**
 * Feed filtering based on the viewer's own preferences (fully functional).
 * Preferences express individual choice — no category is treated as "better".
 */
import { classifyManifest } from './provenanceService'
import type { FeedPreferences, Post, ProvenanceClass } from '../types'

export const DEFAULT_PREFERENCES: FeedPreferences = {
  hideAiGenerated: false,
  hideAiModified: false,
}

export function postClass(post: Post): ProvenanceClass {
  return classifyManifest(post.manifest).classification
}

export function isVisible(post: Post, prefs: FeedPreferences): boolean {
  const c = postClass(post)
  if (prefs.hideAiGenerated && c === 'ai-generated') return false
  if (prefs.hideAiModified && c === 'ai-modified') return false
  return true
}

export function filterFeed(posts: Post[], prefs: FeedPreferences) {
  const visible: Post[] = []
  const hidden: Post[] = []
  for (const p of posts) (isVisible(p, prefs) ? visible : hidden).push(p)
  return { visible, hidden }
}

export function countByClass(posts: Post[]): Record<ProvenanceClass, number> {
  const out: Record<ProvenanceClass, number> = { 'no-indicators': 0, 'ai-modified': 0, 'ai-generated': 0, unverified: 0 }
  for (const p of posts) out[postClass(p)]++
  return out
}
