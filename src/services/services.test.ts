import { describe, expect, it } from 'vitest'
import { FEED, SCENARIOS } from '../data/content'
import { countRegions } from './comparisonService'
import { shieldDecision } from './likenessService'
import { asksForOriginal, ANALYSIS_STAGES, UPLOAD_RESULTS } from './detectionService'
import { filterFeed } from './feedService'
import { labelText } from './labels'
import { moderate } from './moderationService'
import type { Analysis } from '../types'

const base: Analysis = { contentClass: 'no-ai', confidence: 'high', signature: { available: false }, findings: [] }

describe('labels', () => {
  it('uses the exact wording for AI-modified content', () => {
    expect(labelText({ ...base, contentClass: 'ai-modified', original: 'available' })).toBe('AI-modified content — Original available')
    expect(labelText({ ...base, contentClass: 'ai-modified', original: 'not-verified' })).toBe('AI-modified content — Original not verified')
  })
  it('never claims authenticity', () => {
    for (const c of ['ai-generated', 'ai-modified', 'no-ai', 'inconclusive'] as const) {
      expect(labelText({ ...base, contentClass: c }).toLowerCase()).not.toMatch(/authentic|real|verified real|genuine/)
    }
    expect(labelText(base)).toBe('No AI detected')
    expect(labelText({ ...base, contentClass: 'inconclusive' })).toBe('Detection inconclusive')
  })
})

describe('detection', () => {
  it('has the five analysis stages', () => {
    expect(ANALYSIS_STAGES).toHaveLength(5)
  })
  it('asks for the original only for significant AI modification', () => {
    expect(asksForOriginal(UPLOAD_RESULTS['ai-modified'])).toBe(true)
    expect(asksForOriginal(UPLOAD_RESULTS['no-ai'])).toBe(false)
    expect(asksForOriginal(UPLOAD_RESULTS['ai-generated'])).toBe(false)
  })
})

describe('feed preferences', () => {
  it('feed includes the required sample types', () => {
    const classes = new Set(FEED.map((p) => p.analysis.contentClass))
    for (const c of ['ai-generated', 'ai-modified', 'no-ai', 'inconclusive']) expect(classes.has(c as never)).toBe(true)
  })
  it('toggles are independent', () => {
    const gen = FEED.filter((p) => p.analysis.contentClass === 'ai-generated').length
    const mod = FEED.filter((p) => p.analysis.contentClass === 'ai-modified').length
    expect(filterFeed(FEED, { hideAiGenerated: false, hideAiModified: false }).hidden).toHaveLength(0)
    expect(filterFeed(FEED, { hideAiGenerated: true, hideAiModified: false }).hidden).toHaveLength(gen)
    expect(filterFeed(FEED, { hideAiGenerated: false, hideAiModified: true }).hidden).toHaveLength(mod)
    expect(filterFeed(FEED, { hideAiGenerated: true, hideAiModified: true }).hidden).toHaveLength(gen + mod)
  })
})

describe('preventive moderation', () => {
  const run = (id: string) => {
    const s = SCENARIOS.find((x) => x.id === id)!
    return moderate({ aiClass: s.analysis.contentClass, ...s.signals }).decision
  }
  it('Scenario A: harmless artwork is approved', () => expect(run('artwork')).toBe('approved'))
  it('Scenario B: fraudulent impersonation is blocked', () => expect(run('fraud')).toBe('blocked'))
  it('Scenario C: ambiguous content goes to human review', () => expect(run('ambiguous')).toBe('review'))
  it('political statement presented as real is blocked', () => expect(run('politician-real')).toBe('blocked'))
  it('political satire without consent goes to review, not automatic blocking', () => expect(run('politician-satire')).toBe('review'))
  it('context: vacation and protest edits are both allowed with a label', () => {
    expect(run('vacation')).toBe('approved')
    expect(run('protest')).toBe('approved')
  })
  it('no minor-edits class remains in the feed', () => {
    expect(FEED.every((p) => (p.analysis.contentClass as string) !== 'minor-edits')).toBe(true)
  })
  it('consent given lets AI likeness content through', () => {
    expect(moderate({ aiClass: 'ai-generated', depictsRealPerson: true, consent: 'given' }).decision).toBe('approved')
  })
})

describe('comparison helpers', () => {
  it('counts connected regions', () => {
    const w = 6
    const h = 3
    // two separate 2x2-ish blobs
    const m = [1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0].map(Boolean)
    expect(countRegions(m, w, h)).toBe(2)
  })
})

describe('Identity Shield policy', () => {
  const base = { enrolled: true, autoBlock: true, depictsEnrolledPerson: true }
  it('blocks unapproved AI content, never real recordings', () => {
    expect(shieldDecision({ ...base, isAiContent: true })).toBe('blocked')
    expect(shieldDecision({ ...base, isAiContent: false })).toBe('allowed-real')
    expect(shieldDecision({ ...base, isAiContent: true, approvedByPerson: true })).toBe('allowed-approved')
  })
})
