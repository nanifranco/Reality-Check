import { describe, expect, it } from 'vitest'
import { DEMO_POSTS } from '../data/posts'
import { countByClass, filterFeed } from './feedService'
import { moderate, SCENARIOS, signalsFromText } from './moderationService'
import { classifyManifest, fingerprintSimilarity, outcomeForSimilarity } from './provenanceService'
import { evaluatePublication } from './publicationService'

describe('provenanceService.classifyManifest', () => {
  it('never treats a missing signature as authentic', () => {
    const r = classifyManifest({ signatureStatus: 'absent', actions: [] })
    expect(r.classification).toBe('no-indicators')
    expect(r.explanation).toMatch(/not proof/i)
  })
  it('maps generated / edited / broken signatures', () => {
    expect(classifyManifest({ signatureStatus: 'valid', generationType: 'generated', actions: [] }).classification).toBe('ai-generated')
    expect(classifyManifest({ signatureStatus: 'valid', generationType: 'edited', actions: [] }).classification).toBe('ai-modified')
    expect(classifyManifest({ signatureStatus: 'stripped', actions: [] }).classification).toBe('unverified')
    expect(classifyManifest({ signatureStatus: 'invalid', actions: [] }).classification).toBe('unverified')
  })
  it('demo feed contains all four classes', () => {
    const c = countByClass(DEMO_POSTS)
    expect(c['no-indicators']).toBeGreaterThan(0)
    expect(c['ai-modified']).toBeGreaterThan(0)
    expect(c['ai-generated']).toBeGreaterThan(0)
    expect(c.unverified).toBeGreaterThan(0)
  })
  it('similarity helpers', () => {
    expect(fingerprintSimilarity([0, 255], [0, 255])).toBe(1)
    expect(fingerprintSimilarity([0, 0], [255, 255])).toBe(0)
    expect(outcomeForSimilarity(0.95)).toBe('linked')
    expect(outcomeForSimilarity(0.7)).toBe('uncertain')
    expect(outcomeForSimilarity(0.3)).toBe('mismatch')
  })
})

describe('feedService.filterFeed', () => {
  it('shows everything by default', () => {
    const { visible, hidden } = filterFeed(DEMO_POSTS, { hideAiGenerated: false, hideAiModified: false })
    expect(visible).toHaveLength(DEMO_POSTS.length)
    expect(hidden).toHaveLength(0)
  })
  it('hides only the chosen categories', () => {
    const counts = countByClass(DEMO_POSTS)
    const a = filterFeed(DEMO_POSTS, { hideAiGenerated: true, hideAiModified: false })
    expect(a.hidden).toHaveLength(counts['ai-generated'])
    const b = filterFeed(DEMO_POSTS, { hideAiGenerated: true, hideAiModified: true })
    expect(b.hidden).toHaveLength(counts['ai-generated'] + counts['ai-modified'])
    // Unverified and no-indicator posts are never hidden by these settings.
    expect(b.visible.length).toBe(counts['no-indicators'] + counts.unverified)
  })
})

describe('publicationService.evaluatePublication', () => {
  const base = { scan: 'matches-declaration' as const, hasOriginal: false }
  it('restricts AI-modified content without an original', () => {
    const d = evaluatePublication({ ...base, declared: 'ai-modified' })
    expect(d.status).toBe('restricted')
    expect(d.requiresOriginal).toBe(true)
  })
  it('approves once the original is linked', () => {
    const d = evaluatePublication({ ...base, declared: 'ai-modified', hasOriginal: true, link: { outcome: 'linked', similarity: 0.97 } })
    expect(d.status).toBe('approved')
    expect(d.label).toBe('ai-modified')
  })
  it('sends uncertain links and privacy exemptions to review', () => {
    expect(evaluatePublication({ ...base, declared: 'ai-modified', hasOriginal: true, link: { outcome: 'uncertain', similarity: 0.7 } }).status).toBe('review')
    expect(evaluatePublication({ ...base, declared: 'ai-modified', exemptionRequested: true }).status).toBe('review')
  })
  it('AI-generated needs no original but is always labelled', () => {
    const d = evaluatePublication({ ...base, declared: 'ai-generated' })
    expect(d.status).toBe('approved')
    expect(d.requiresOriginal).toBe(false)
    expect(d.label).toBe('ai-generated')
  })
  it('a detected AI-edit signature overrides a human-created declaration', () => {
    const d = evaluatePublication({ declared: 'human', scan: 'ai-edit-signature', hasOriginal: false })
    expect(d.status).toBe('restricted')
  })
  it('unreadable signatures require review', () => {
    expect(evaluatePublication({ declared: 'human', scan: 'unreadable', hasOriginal: false }).label).toBe('unverified')
  })
})

describe('moderationService', () => {
  const byId = (id: string) => moderate(SCENARIOS.find((s) => s.id === id)!.signals)
  it('blocks scams, identity theft and NCII', () => {
    expect(byId('crypto-scam').decision).toBe('blocked')
    expect(byId('bank-voice').decision).toBe('blocked')
    expect(byId('bank-voice').categories).toContain('identity-theft')
    expect(byId('ncii').decision).toBe('blocked')
  })
  it('does not automatically block satire or comedy', () => {
    expect(byId('satire').decision).toBe('approved')
    expect(byId('comedy').decision).toBe('approved')
  })
  it('sends realistic depictions without consent to human review', () => {
    expect(byId('portrait').decision).toBe('review')
  })
  it('free-text heuristics', () => {
    expect(moderate(signalsFromText('Official bank notice: send your password and OTP')).decision).toBe('blocked')
    expect(moderate(signalsFromText('My cat in a spacesuit, made with AI')).decision).toBe('approved')
  })
})

import { shieldDecision } from './likenessService'
import { needsPause } from '../social/ShareSheet'

describe('likenessService.shieldDecision', () => {
  const base = { enrolled: true, autoBlock: true, depictsEnrolledPerson: true }
  it('blocks unapproved AI content of an enrolled face', () => {
    expect(shieldDecision({ ...base, isAiContent: true })).toBe('blocked')
  })
  it('never blocks real recordings', () => {
    expect(shieldDecision({ ...base, isAiContent: false })).toBe('allowed-real')
  })
  it('respects approvals and non-enrolled people', () => {
    expect(shieldDecision({ ...base, isAiContent: true, approvedByPerson: true })).toBe('allowed-approved')
    expect(shieldDecision({ ...base, enrolled: false, isAiContent: true })).toBe('not-applicable')
  })
})

describe('Share Pause', () => {
  it('applies only to AI content', () => {
    const byId = (id: string) => DEMO_POSTS.find((p) => p.id === id)!
    expect(needsPause(byId('p-crowd'))).toBe(true)
    expect(needsPause(byId('p-deepfake'))).toBe(true)
    expect(needsPause(byId('p-psa'))).toBe(false)
    expect(needsPause(byId('p-aerial'))).toBe(false)
  })
})
