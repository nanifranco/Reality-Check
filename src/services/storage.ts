import { DEFAULT_PREFERENCES } from './feedService'
import type { FeedPreferences } from '../types'

const KEY = 'reality-check:preferences:v2'

export function loadPreferences(): FeedPreferences {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULT_PREFERENCES }
    const p = JSON.parse(raw) as Partial<FeedPreferences>
    return { hideAiGenerated: Boolean(p.hideAiGenerated), hideAiModified: Boolean(p.hideAiModified) }
  } catch {
    return { ...DEFAULT_PREFERENCES }
  }
}

export function savePreferences(p: FeedPreferences) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* storage unavailable */
  }
}

export function clearPreferences() {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
