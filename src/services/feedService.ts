import type { FeedPreferences, Post } from '../types'

export const DEFAULT_PREFERENCES: FeedPreferences = { hideAiGenerated: false, hideAiModified: false }

/**
 * Two independent preferences. "Partially AI-modified or enhanced" covers
 * significant AI modifications and minor AI enhancements.
 */
export function isVisible(post: Post, prefs: FeedPreferences): boolean {
  const c = post.analysis.contentClass
  if (prefs.hideAiGenerated && c === 'ai-generated') return false
  if (prefs.hideAiModified && (c === 'ai-modified' || c === 'minor-edits')) return false
  return true
}

export function filterFeed(posts: Post[], prefs: FeedPreferences) {
  const visible: Post[] = []
  const hidden: Post[] = []
  for (const p of posts) (isVisible(p, prefs) ? visible : hidden).push(p)
  return { visible, hidden }
}
