/**
 * Likeness Shield — SIMULATED.
 *
 * Proposal: people can enrol their face. When someone uploads AI-generated or
 * AI-modified content that matches an enrolled face and the person has not
 * approved it, the upload is blocked automatically. Real (non-AI) photos and
 * videos are never blocked by the shield, so it cannot be used to erase
 * genuine recordings of someone's behaviour.
 *
 * In this prototype there is no face recognition: the "match" is known in
 * advance because the demo creates the test images from the enrolled face.
 */
import template from '../assets/demo/deepfake_template.jpg'
import ryuFace from '../assets/demo/ryu_face.jpg'

export const DEMO_FACE = ryuFace
export const DEMO_FACE_NAME = 'Candidate Ryu (fictional)'

export interface ShieldDecisionInput {
  enrolled: boolean
  autoBlock: boolean
  depictsEnrolledPerson: boolean
  isAiContent: boolean
  approvedByPerson?: boolean
}

export type ShieldDecision = 'not-applicable' | 'blocked' | 'allowed-real' | 'allowed-approved'

/** The policy itself (functional). */
export function shieldDecision(i: ShieldDecisionInput): ShieldDecision {
  if (!i.enrolled || !i.depictsEnrolledPerson) return 'not-applicable'
  if (!i.isAiContent) return 'allowed-real' // never removes genuine recordings
  if (i.approvedByPerson) return 'allowed-approved'
  return i.autoBlock ? 'blocked' : 'not-applicable'
}

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })
}

/**
 * Builds a test image of the enrolled person: their face on a podium scene.
 * mode "ai" = fake news still ("leaked video"), mode "satire" = meme.
 */
export async function composeLikeness(face: string, mode: 'ai' | 'satire'): Promise<string> {
  const [bg, f] = await Promise.all([load(template), load(face)])
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1080
  const ctx = c.getContext('2d')!
  ctx.drawImage(bg, 0, 0, 1080, 1080)

  // Face: cover-fit into an ellipse where the head goes.
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(540, 345, 96, 122, 0, 0, Math.PI * 2)
  ctx.clip()
  const s = Math.max(192 / f.width, 244 / f.height)
  const w = f.width * s
  const h = f.height * s
  ctx.drawImage(f, 540 - w / 2, 345 - h / 2, w, h)
  ctx.restore()

  ctx.font = '700 36px Inter, Arial, sans-serif'
  if (mode === 'ai') {
    ctx.fillStyle = '#c81e28'
    ctx.fillRect(0, 880, 1080, 62)
    ctx.fillStyle = '#fff'
    ctx.font = '700 40px Inter, Arial, sans-serif'
    ctx.fillText('LEAKED VIDEO', 40, 925)
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 942, 1080, 100)
    ctx.fillStyle = '#16181f'
    ctx.font = '700 34px Inter, Arial, sans-serif'
    ctx.fillText('“I will cancel the election if I lose”', 40, 1005)
  } else {
    // Meme-style satire: big outlined text top and bottom.
    ctx.textAlign = 'center'
    ctx.lineJoin = 'round'
    ctx.font = '900 76px Impact, "Arial Black", Inter, sans-serif'
    ctx.lineWidth = 10
    ctx.strokeStyle = '#000'
    ctx.fillStyle = '#fff'
    for (const [text, y] of [
      ['WHEN THE DEBATE', 110],
      ['ENDS 5 MINUTES EARLY', 195],
      ['FINALLY, SOME PEACE', 1010],
    ] as const) {
      ctx.strokeText(text, 540, y)
      ctx.fillText(text, 540, y)
    }
  }
  return c.toDataURL('image/jpeg', 0.86)
}
