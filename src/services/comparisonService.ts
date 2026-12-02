/**
 * Original ↔ published comparison.
 *
 * Functional but deliberately simple: both images are drawn to a small canvas
 * and compared pixel by pixel. The changed areas are returned as a red overlay.
 * It is good enough to *show* differences in a demo — not forensic analysis.
 */

export interface Comparison {
  /** 0..1 overall similarity of the scene (structure). */
  similarity: number
  /** Share of the image that changed noticeably, 0..1. */
  changed: number
  /** Number of separate changed regions (rough). */
  regions: number
  /** Transparent PNG overlay highlighting differences. */
  overlay: string
  outcome: 'matched' | 'failed'
}

const W = 160

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image()
    i.onload = () => res(i)
    i.onerror = rej
    i.src = src
  })
}

function pixels(img: HTMLImageElement, w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  ctx.drawImage(img, 0, 0, w, h)
  return ctx.getImageData(0, 0, w, h).data
}

/** Pure helper (tested): count connected regions in a boolean grid. */
export function countRegions(mask: boolean[], w: number, h: number): number {
  const seen = new Uint8Array(w * h)
  let n = 0
  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || seen[i]) continue
    n++
    const stack = [i]
    seen[i] = 1
    let size = 0
    while (stack.length) {
      const p = stack.pop()!
      size++
      const x = p % w
      const y = (p - x) / w
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
        const q = ny * w + nx
        if (mask[q] && !seen[q]) {
          seen[q] = 1
          stack.push(q)
        }
      }
    }
    if (size < 3) n-- // ignore specks
  }
  return n
}

export async function compareImages(published: string, original: string): Promise<Comparison> {
  const [a, b] = await Promise.all([load(published), load(original)])
  const h = Math.round((W * a.height) / a.width)
  const pa = pixels(a, W, h)
  const pb = pixels(b, W, h)

  const lum = (d: Uint8ClampedArray, i: number) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
  const mask: boolean[] = []
  let total = 0
  let changed = 0
  for (let i = 0; i < pa.length; i += 4) {
    const d = Math.abs(lum(pa, i) - lum(pb, i))
    total += d
    const m = d > 38
    mask.push(m)
    if (m) changed++
  }
  const n = W * h
  const similarity = Math.max(0, 1 - total / n / 255)

  // Dilate the mask a little so highlights read as regions.
  const dil = mask.map((_, p) => {
    const x = p % W
    const y = (p - x) / W
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx
        const ny = y + dy
        if (nx >= 0 && ny >= 0 && nx < W && ny < h && mask[ny * W + nx]) return true
      }
    return false
  })

  const c = document.createElement('canvas')
  c.width = W
  c.height = h
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(W, h)
  for (let p = 0; p < n; p++) {
    if (!dil[p]) continue
    img.data[p * 4] = 214
    img.data[p * 4 + 1] = 64
    img.data[p * 4 + 2] = 56
    img.data[p * 4 + 3] = 170
  }
  ctx.putImageData(img, 0, 0)

  return {
    similarity,
    changed: changed / n,
    regions: Math.max(1, countRegions(dil, W, h)),
    overlay: c.toDataURL('image/png'),
    outcome: similarity > 0.8 ? 'matched' : 'failed',
  }
}
