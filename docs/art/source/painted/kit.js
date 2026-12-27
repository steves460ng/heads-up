// 그림 굽기에 함께 쓰는 붓과 도장
import { ell, cap, tube, tor, box } from '/src/stage/sculpt.ts'
export { ell, cap, tube, tor, box }

let seed = 7
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
export const P = Math.PI, sub = { op: 'sub' }

/** 밑그림을 큰 붓에서 작은 붓 순서로 다시 칠한다 */
export function brush(src, sizes = [30, 16, 8, 4], keep = 0) {
  const { width: w, height: h } = src, d = src.getContext('2d').getImageData(0, 0, w, h).data
  const out = mk(w, h), g = out.getContext('2d')
  g.drawImage(src, 0, 0)
  g.lineCap = 'round'
  const L = (x, y) => { x = Math.max(0, Math.min(w - 1, x | 0)); y = Math.max(0, Math.min(h - 1, y | 0)); const i = (y * w + x) * 4; return d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 }
  for (const s of sizes) {
    const n = ((w * h) / (s * s)) * (s < 6 ? 1.1 : 1.7)
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = rnd() * h, r = Math.max(2, s * 0.6)
      const gx = L(x + r, y) - L(x - r, y), gy = L(x, y + r) - L(x, y - r), m = Math.hypot(gx, gy)
      if (s < 10 && m < 7 && rnd() < 0.8) continue // 작은 붓은 경계에만
      if (s > 10 && m > 46) continue
      const a = m > 5 ? Math.atan2(gy, gx) + P / 2 : 0.7 + Math.sin(x * 0.006 + y * 0.004) * 0.9
      const q = ((y | 0) * w + (x | 0)) * 4, j = (rnd() - 0.5) * 20
      g.strokeStyle = `rgba(${d[q] + j},${d[q + 1] + j},${d[q + 2] + j * 0.8},${0.62 + rnd() * 0.3})`
      g.lineWidth = s * (0.4 + rnd() * 0.35)
      const l = s * (0.7 + rnd() * 0.9)
      g.beginPath()
      g.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l)
      g.quadraticCurveTo(x + (rnd() - 0.5) * s * 0.5, y + (rnd() - 0.5) * s * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l)
      g.stroke()
    }
  }
  if (keep) { g.globalAlpha = keep; g.drawImage(src, 0, 0); g.globalAlpha = 1 }
  return out
}
export const save = (c, name, q = 0.86) => { (window.out ??= {})[name] = c.toDataURL('image/webp', q) }
export const glow = (g, x, y, r, c, a = 1) => {
  const k = g.createRadialGradient(x, y, 0, x, y, r)
  k.addColorStop(0, c); k.addColorStop(1, 'transparent')
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'screen'; g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore()
}

export const W = 2048, H = 1152
export const arch = (g, x, y, w, h, pointed) => {
  g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * 0.55)
  if (pointed) { g.quadraticCurveTo(x - w / 2, y - h * 0.85, x, y - h); g.quadraticCurveTo(x + w / 2, y - h * 0.85, x + w / 2, y - h * 0.55) }
  else g.bezierCurveTo(x - w / 2, y - h * 1.14, x + w / 2, y - h * 1.14, x + w / 2, y - h * 0.55)
  g.lineTo(x + w / 2, y)
}
export const stones = (g, col, n, y0, y1) => {
  for (let i = 0; i < n; i++) {
    const y = y0 + Math.floor(rnd() * ((y1 - y0) / 34)) * 34, x = rnd() * W, w = 46 + rnd() * 50
    g.globalAlpha = 0.1 + rnd() * 0.22; g.fillStyle = col[i % col.length]; g.beginPath(); g.roundRect(x, y, w, 30, 6); g.fill()
  }
  g.globalAlpha = 1
}
export function flameAt(g, x, y, s, c1, c2) {
  glow(g, x, y - s * 0.4, s * 5.5, c1, 0.75)
  for (const [k, c] of [[1, c1], [0.6, c2], [0.3, '#fffbe0']]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x - s * 0.42 * k, y)
    g.bezierCurveTo(x - s * 0.75 * k, y - s * 0.6 * k, x - s * 0.05, y - s * 0.8 * k, x + s * 0.06, y - s * 1.5 * k)
    g.bezierCurveTo(x + s * 0.2 * k, y - s * 0.8 * k, x + s * 0.8 * k, y - s * 0.6 * k, x + s * 0.42 * k, y); g.fill()
  }
}
export const chain = (g, x, y0, y1) => { g.strokeStyle = '#1a1512'; g.lineWidth = 6; for (let y = y0; y < y1; y += 22) { g.beginPath(); g.ellipse(x, y + 11, (y / 22) % 2 < 1 ? 7 : 3, 13, 0, 0, 7); g.stroke() } }
