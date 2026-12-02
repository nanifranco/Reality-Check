/** Small, failure-tolerant wrapper around localStorage. */
import { DEFAULT_PREFERENCES } from './feedService'
import type { FeedPreferences } from '../types'

const PREFS_KEY = 'reality-check:feed-preferences:v1'

export function loadPreferences(): FeedPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY)
    if (!raw) return { ...DEFAULT_PREFERENCES }
    const parsed = JSON.parse(raw) as Partial<FeedPreferences>
    return {
      hideAiGenerated: Boolean(parsed.hideAiGenerated),
      hideAiModified: Boolean(parsed.hideAiModified),
    }
  } catch {
    return { ...DEFAULT_PREFERENCES }
  }
}

export function savePreferences(prefs: FeedPreferences) {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    /* storage unavailable (private mode, etc.) — preferences stay in memory */
  }
}

export function clearPreferences() {
  try {
    window.localStorage.removeItem(PREFS_KEY)
  } catch {
    /* ignore */
  }
}
