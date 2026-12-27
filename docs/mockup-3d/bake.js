import * as THREE from 'three'
import { ell, cap, tube, tor, mesh, paintMaterial, inkMaterial } from './sculpt.js'

let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
const P = Math.PI, sub = { op: 'sub' }

/** 밑그림을 큰 붓에서 작은 붓 순서로 다시 칠한다 */
function brush(src, sizes = [30, 16, 8, 4], keep = 0) {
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
const save = (c, name, q = 0.86) => { (window.out ??= {})[name] = c.toDataURL('image/webp', q) }
const glow = (g, x, y, r, c, a = 1) => {
  const k = g.createRadialGradient(x, y, 0, x, y, r)
  k.addColorStop(0, c); k.addColorStop(1, 'transparent')
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'screen'; g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore()
}

// ── 신수 ──
const T = 'transparent'
function dragon() {
  const c = '#3f8f3c', d = '#235a2c', b = '#c3b25a', h = '#d9caa0'
  const neck = [[0.75, -1.9, -0.6, 0.62], [0.95, -1.0, -0.55, 0.52], [0.72, -0.2, -0.35, 0.44], [0.3, 0.32, -0.1, 0.42]]
  const L = [tube(neck, { c, k: 0.2 }), tube(neck.map(([x, y, z, r]) => [x - 0.2, y - 0.06, z + 0.2, r * 0.72]), { c: b, k: 0.05 }),
    ell(0.1, 0.45, 0.1, 0.46, 0.4, 0.42, { c, k: 0.15 }),
    cap([-0.1, 0.42, 0.25], [-0.98, 0.2, 0.62], 0.3, 0.17, { c, k: 0.15 }),
    ell(-0.98, 0.3, 0.66, 0.16, 0.11, 0.17, { c, k: 0.08 }),
    cap([0.05, 0.12, 0.2], [-0.8, -0.32, 0.55], 0.2, 0.1, { c: d, k: 0.1 }),
    cap([-0.15, 0.12, 0.35], [-1.0, -0.1, 0.72], 0.05, 0.12, { ...sub, c: '#a02a16', k: 0.05, e: 0.35 }),
    ell(-1.05, 0.33, 0.8, 0.045, 0.03, 0.05, { ...sub, c: '#10240f', k: 0.03 }),
    cap([-0.05, 0.62, 0.42], [-0.42, 0.52, 0.6], 0.09, 0.05, { c: d, k: 0.05 }),
    ell(-0.2, 0.47, 0.52, 0.1, 0.075, 0.08, { c: '#ffd23c', k: 0.01, e: 0.9 }), ell(-0.23, 0.47, 0.595, 0.02, 0.07, 0.03, { op: 'paint', c: '#120800', k: 0.02 }),
    [[0.2, 0.36], [-0.12, 0.02]].map(([x, z]) => tube([[x + 0.1, 0.72, z, 0.13], [x + 0.55, 1.08, z - 0.2, 0.1], [x + 0.75, 1.55, z - 0.3, 0.02]], { c: h, k: 0.05 })),
    [[0.42, 0.3, 0.36], [0.4, 0.05, 0.36]].map(([x, y, z]) => cap([x, y, z], [x + 0.5, y - 0.02, z - 0.1], 0.1, 0.01, { c: h, k: 0.04 }))]
  for (let i = 0; i < 6; i++) L.push(cap([-0.42 - i * 0.1, 0.12 - i * 0.02, 0.62 + i * 0.035], [-0.45 - i * 0.1, -0.03 - i * 0.02 - (i === 4 ? 0.1 : 0), 0.66 + i * 0.035], 0.036, 0.006, { c: '#f4ecd0', k: 0.01 }))
  for (let i = 0; i < 9; i++) { const t = i / 8, y = 0.75 - t * 2.3, x = 0.52 + Math.sin(t * 2.4) * 0.75; L.push(cap([x, y, -0.35], [x + 0.36, y + 0.26, -0.45], 0.12, 0.01, { c: d, k: 0.05 })) }
  return [L, [-1.35, -2, -1.2, 1.75, 1.7, 1.1]]
}
function tiger() {
  const o = '#e07a1e', w = '#f1e3c4', k = '#1a120e'
  const L = [ell(0, 0.15, -0.1, 0.8, 0.74, 0.62, { c: o }), ell(0, -0.95, -0.55, 1.05, 0.95, 0.6, { c: o, k: 0.2 }),
    ell(0.56, 0.78, -0.15, 0.24, 0.26, 0.14, { c: o, m: 1, k: 0.08 }), ell(0.57, 0.78, -0.04, 0.14, 0.16, 0.09, { ...sub, c: '#6b3a2a', m: 1, k: 0.05 }),
    [0, 1, 2, 3].map((i) => cap([0.62, 0.0 - i * 0.18, 0.05], [1.05 - i * 0.05, -0.16 - i * 0.24, 0.05], 0.22, 0.04, { c: i % 2 ? w : o, m: 1, k: 0.06 })),
    cap([0, 0.4, 0.42], [0, 0.0, 0.72], 0.2, 0.17, { c: o, k: 0.12 }), ell(0.2, -0.12, 0.62, 0.26, 0.19, 0.22, { c: w, m: 1, k: 0.07 }),
    ell(0, 0.02, 0.86, 0.14, 0.085, 0.08, { c: '#c4574a', k: 0.03 }),
    ell(0, -0.52, 0.42, 0.36, 0.22, 0.32, { c: w, k: 0.08 }), ell(0, -0.33, 0.62, 0.3, 0.2, 0.3, { ...sub, c: '#5a1410', k: 0.05 }),
    ell(0, -0.42, 0.5, 0.17, 0.07, 0.26, { c: '#c8484a', k: 0.03 }),
    cap([0.19, -0.2, 0.74], [0.2, -0.46, 0.78], 0.06, 0.008, { c: '#fff6dc', m: 1, k: 0.01 }), cap([0.17, -0.5, 0.66], [0.17, -0.34, 0.72], 0.045, 0.008, { c: '#fff6dc', m: 1, k: 0.01 }),
    cap([0.12, 0.38, 0.5], [0.52, 0.5, 0.3], 0.1, 0.09, { c: o, m: 1, k: 0.07 }),
    ell(0.31, 0.27, 0.5, 0.13, 0.085, 0.12, { ...sub, c: k, m: 1, k: 0.03 }), ell(0.31, 0.27, 0.46, 0.1, 0.09, 0.08, { c: '#ffe04a', m: 1, k: 0.01, e: 0.8 }), ell(0.3, 0.27, 0.54, 0.03, 0.05, 0.03, { op: 'paint', c: '#140a02', m: 1, k: 0.02 })]
  const S = (a, b, r) => cap(a, b, r, r * 0.3, { op: 'paint', c: k, m: 1, k: 0.03 })
  L.push(S([0.0, 0.62, 0.45], [0.0, 0.95, 0.2], 0.06), S([0.14, 0.62, 0.42], [0.24, 0.9, 0.2], 0.06), S([0.0, 0.52, 0.52], [0.2, 0.58, 0.44], 0.045), S([0.5, 0.3, 0.38], [0.82, 0.42, 0.0], 0.06), S([0.52, 0.12, 0.38], [0.86, 0.14, 0.05], 0.065), S([0.5, -0.08, 0.36], [0.9, -0.16, 0.1], 0.06), S([0.52, -0.3, 0.2], [0.9, -0.5, 0.1], 0.065), S([0.4, 0.55, 0.36], [0.55, 0.72, 0.1], 0.05), S([0.25, -0.9, 0.1], [0.8, -0.8, 0.0], 0.08), S([0.3, -1.2, 0.1], [0.9, -1.15, 0.0], 0.09), S([0.1, 0.2, 0.62], [0.13, 0.05, 0.72], 0.03))
  return [L, [-1.35, -1.8, -1, 1.35, 1.2, 1.1]]
}
function phoenix() {
  const r = '#c8261c', o = '#ef7a1c', y = '#ffc93c', L = []
  L.push(ell(0, -0.1, 0.1, 0.3, 0.5, 0.3, { c: r }), tube([[0, 0.25, 0.15, 0.2], [0.06, 0.6, 0.24, 0.13], [-0.02, 0.88, 0.3, 0.15]], { c: r, k: 0.1 }), cap([-0.08, 0.88, 0.42], [-0.42, 0.78, 0.55], 0.09, 0.01, { c: y, k: 0.03 }), ell(-0.08, 0.95, 0.42, 0.04, 0.04, 0.04, { c: '#fff7c0', k: 0.01, e: 1 }), ell(0, 0.0, 0.32, 0.2, 0.32, 0.12, { c: o, k: 0.08 }))
  for (let i = 0; i < 4; i++) L.push(tube([[0.03, 0.98, 0.25, 0.05], [0.14 + i * 0.09, 1.2 - i * 0.03, 0.15, 0.05], [0.2 + i * 0.16, 1.42 - i * 0.12, 0.1, 0.012]], { c: i % 2 ? y : o, k: 0.03 }))
  for (let i = 0; i < 10; i++) {
    const a = 1.42 - i * 0.2, l = 1.5 - Math.abs(i - 3) * 0.07, sx = 0.32 + Math.cos(a) * 0.36, sy = 0.35 + Math.sin(a) * 0.3
    L.push(tube([[0.16, 0.2, -0.02, 0.15], [sx, sy, -0.05, 0.13], [sx + Math.cos(a + 0.12) * l * 0.55, sy + Math.sin(a + 0.12) * l * 0.62, -0.1 - i * 0.02, 0.1], [sx + Math.cos(a + 0.28) * l * 0.82, sy + Math.sin(a + 0.28) * l, -0.16, 0.012]], { c: [r, o, r, y][i % 4], m: 1, k: 0.03 }))
    if (i < 8) L.push(cap([sx, sy, 0.05], [sx + Math.cos(a) * 0.5, sy + Math.sin(a) * 0.5, 0.04], 0.1, 0.03, { c: i % 2 ? o : y, m: 1, k: 0.03 }))
  }
  for (let i = -3; i <= 3; i++) L.push(tube([[0, -0.45, 0, 0.12], [i * 0.13, -0.95, -0.05, 0.09], [i * 0.27 + 0.06, -1.45 + Math.abs(i) * 0.1, -0.05, 0.07], [i * 0.34, -1.85 + Math.abs(i) * 0.2, 0, 0.012]], { c: i % 2 ? y : o, k: 0.03 }))
  return [L, [-1.95, -2, -0.5, 1.95, 2.1, 0.8]]
}
function kraken() {
  const c = '#2f62b8', d = '#1c3a7c', s = '#e6b8a6', L = []
  L.push(ell(0, 0.75, -0.15, 0.66, 0.88, 0.58, { c }), ell(0, 0.0, 0.05, 0.56, 0.42, 0.5, { c, k: 0.15 }), cap([0.14, 0.27, 0.46], [0.52, 0.42, 0.3], 0.1, 0.12, { c: d, m: 1, k: 0.08 }), ell(0.32, 0.12, 0.42, 0.17, 0.15, 0.13, { c: '#ffd84a', m: 1, k: 0.02, e: 0.7 }), ell(0.31, 0.12, 0.54, 0.09, 0.035, 0.05, { op: 'paint', c: '#0a0a18', m: 1, k: 0.02 }))
  for (let i = 0; i < 9; i++) L.push(ell(Math.sin(i * 2.4) * 0.45, 0.75 + Math.cos(i * 1.7) * 0.55, 0.3, 0.09 + (i % 3) * 0.03, 0.09, 0.09, { op: 'paint', c: '#5f9be0', k: 0.05 }))
  const arm = (pts) => { L.push(tube(pts, { c, k: 0.08 })); for (let i = 1; i < pts.length; i++) for (const f of [0.2, 0.6]) { const a = pts[i - 1], b = pts[i], r = a[3] + (b[3] - a[3]) * f; L.push(ell(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - r * 0.3, a[2] + (b[2] - a[2]) * f + r * 0.85, r * 0.42, r * 0.42, r * 0.3, { c: s, k: 0.02 })) } }
  for (const m of [-1, 1]) {
    arm([[m * 0.3, -0.2, 0.1, 0.24], [m * 0.8, -0.55, 0.15, 0.2], [m * 1.22, -0.2, 0.2, 0.16], [m * 1.2, 0.4, 0.2, 0.12], [m * 0.92, 0.7, 0.25, 0.08], [m * 0.8, 0.5, 0.3, 0.03]])
    arm([[m * 0.22, -0.3, 0.25, 0.24], [m * 0.55, -0.95, 0.35, 0.2], [m * 1.05, -1.2, 0.35, 0.15], [m * 1.3, -0.9, 0.35, 0.1], [m * 1.1, -0.72, 0.4, 0.04]])
    arm([[m * 0.12, -0.3, 0.35, 0.22], [m * 0.2, -0.95, 0.5, 0.19], [m * -0.02, -1.5, 0.45, 0.15], [m * 0.35, -1.85, 0.4, 0.1]])
    arm([[m * 0.3, 0.05, -0.3, 0.2], [m * 1.0, 0.35, -0.45, 0.17], [m * 1.15, 1.1, -0.4, 0.13], [m * 0.85, 1.6, -0.3, 0.08], [m * 1.1, 1.8, -0.3, 0.03]])
  }
  return [L, [-1.55, -2.05, -0.9, 1.55, 2.0, 0.95]]
}
const BEAST = {
  damage: { f: dragon, bg: ['#7fb04a', '#123a24', '#071812'], key: '#fff0b8', fill: '#2c5a50', rim: '#ffb23c', rot: [0.05, 0.12, 0], y: -0.55, x: 0.22, z: 1.3 },
  resource: { f: tiger, bg: ['#ffd98a', '#a8671c', '#33200e'], key: '#fff0cc', fill: '#6a5060', rim: '#fff3a8', rot: [0.05, -0.32, 0.03], y: -0.2, z: 1.62 },
  heal: { f: phoenix, bg: ['#ffb27a', '#8a2030', '#2c0a18'], key: '#fff0c0', fill: '#8a4058', rim: '#ffe25a', rot: [0, 0.18, 0], y: -0.1, z: 1.02 },
  disrupt: { f: kraken, bg: ['#86c4dc', '#1f4a8a', '#0a1838'], key: '#e8f6ff', fill: '#34508c', rim: '#8ff0e0', rot: [0.05, -0.15, 0], y: -0.25, z: 1.12 },
}
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
function beast(id) {
  const o = BEAST[id], W = 500, H = 700
  R.setSize(W, H, false); R.setClearColor(0, 0)
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 40)
  cam.position.set(0, 0, 9)
  const u = Object.fromEntries(Object.entries({ key: o.key, fill: o.fill, rim: o.rim, fire: '#000' }).map(([k, v]) => [k, { value: new THREE.Color(v) }]))
  Object.assign(u, { heat: { value: 0 }, hit: { value: 0 }, fade: { value: 0 }, t: { value: 0 } })
  const [parts, bd] = o.f(), g = mesh(parts, bd, 0.026)
  const G = new THREE.Group()
  G.add(new THREE.Mesh(g, paintMaterial(u)), new THREE.Mesh(g, inkMaterial({ ink: { value: 0.0065 } })))
  G.rotation.set(...o.rot); G.scale.setScalar(o.z); G.position.set(o.x ?? 0, o.y, 0)
  sc.add(G); R.render(sc, cam)
  const c = mk(W, H), x = c.getContext('2d')
  const k = x.createRadialGradient(W * 0.42, H * 0.36, 20, W * 0.5, H * 0.5, H * 0.68)
  o.bg.forEach((v, i) => k.addColorStop([0, 0.5, 1][i], v))
  x.fillStyle = k; x.fillRect(0, 0, W, H)
  // 빛줄기와 소용돌이
  for (let i = 0; i < 26; i++) {
    const a = rnd() * P * 2, r = 120 + rnd() * 330
    x.strokeStyle = i % 2 ? o.bg[0] : o.bg[2]; x.globalAlpha = 0.16; x.lineWidth = 10 + rnd() * 34
    x.beginPath(); x.arc(W * 0.42, H * 0.36, r, a, a + 0.5 + rnd()); x.stroke()
  }
  x.globalAlpha = 1
  x.drawImage(R.domElement, 0, 0)
  if (id === 'damage') { glow(x, 60, 420, 130, '#ff7a1c', 0.7) }
  if (id === 'heal') glow(x, W / 2, H * 0.45, 330, '#c8501c', 0.45)
  const p = brush(c, [24, 12, 6, 3.4], 0.42), q = p.getContext('2d')
  const v = q.createLinearGradient(0, 0, 0, H)
  v.addColorStop(0, 'rgba(8,5,6,.62)'); v.addColorStop(0.3, 'rgba(8,5,6,0)'); v.addColorStop(0.75, 'rgba(8,5,6,0)'); v.addColorStop(1, 'rgba(8,5,6,.5)')
  q.fillStyle = v; q.fillRect(0, 0, W, H)
  const s = mk(360, 504); s.getContext('2d').drawImage(p, 0, 0, 360, 504)
  save(s, `suit-${id}.webp`)
}

// ── 배경 ──
const W = 2048, H = 1152
const arch = (g, x, y, w, h, pointed) => {
  g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * 0.55)
  if (pointed) { g.quadraticCurveTo(x - w / 2, y - h * 0.85, x, y - h); g.quadraticCurveTo(x + w / 2, y - h * 0.85, x + w / 2, y - h * 0.55) }
  else g.bezierCurveTo(x - w / 2, y - h * 1.14, x + w / 2, y - h * 1.14, x + w / 2, y - h * 0.55)
  g.lineTo(x + w / 2, y)
}
const stones = (g, col, n, y0, y1) => {
  for (let i = 0; i < n; i++) {
    const y = y0 + Math.floor(rnd() * ((y1 - y0) / 34)) * 34, x = rnd() * W, w = 46 + rnd() * 50
    g.globalAlpha = 0.1 + rnd() * 0.22; g.fillStyle = col[i % col.length]; g.beginPath(); g.roundRect(x, y, w, 30, 6); g.fill()
  }
  g.globalAlpha = 1
}
function flameAt(g, x, y, s, c1, c2) {
  glow(g, x, y - s * 0.4, s * 5.5, c1, 0.75)
  for (const [k, c] of [[1, c1], [0.6, c2], [0.3, '#fffbe0']]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x - s * 0.42 * k, y)
    g.bezierCurveTo(x - s * 0.75 * k, y - s * 0.6 * k, x - s * 0.05, y - s * 0.8 * k, x + s * 0.06, y - s * 1.5 * k)
    g.bezierCurveTo(x + s * 0.2 * k, y - s * 0.8 * k, x + s * 0.8 * k, y - s * 0.6 * k, x + s * 0.42 * k, y); g.fill()
  }
}
function wall(o) {
  const c = mk(W, H), g = c.getContext('2d'), F = 1010 // 바닥
  let k = g.createLinearGradient(0, 0, 0, H)
  k.addColorStop(0, o.wall[0]); k.addColorStop(0.6, o.wall[1]); k.addColorStop(1, o.wall[2])
  g.fillStyle = k; g.fillRect(0, 0, W, H)
  stones(g, [o.wall[0], o.stone, o.wall[2]], 1500, 0, F)
  // 뒤로 겹친 아치 세 겹: 멀수록 밝다
  o.depth.forEach((col, i) => {
    g.fillStyle = col; g.beginPath()
    const w = [760, 560, 380][i], h = [900, 720, 560][i]
    for (const x of [-1, 0, 1]) arch(g, W / 2 + x * [900, 830, 760][i], F, w, h, o.pointed)
    g.fill()
    g.strokeStyle = o.edge; g.globalAlpha = 0.5 - i * 0.12; g.lineWidth = 14 - i * 4; g.stroke(); g.globalAlpha = 1
  })
  glow(g, W / 2, F - 260, 560, o.glow, 0.85)
  o.props(g, F)
  // 앞기둥
  for (const x of [560, 1488]) {
    k = g.createLinearGradient(x - 62, 0, x + 62, 0)
    const lit = x < W / 2
    k.addColorStop(0, o.wall[2]); k.addColorStop(lit ? 0.8 : 0.2, o.stone); k.addColorStop(lit ? 1 : 0, o.edge)
    g.fillStyle = k; g.fillRect(x - 58, 0, 116, F)
    g.fillStyle = o.wall[2]; for (let y = 40; y < F; y += 120) { g.globalAlpha = 0.55; g.fillRect(x - 58, y, 116, 7) } g.globalAlpha = 1
    g.fillStyle = o.stone; g.beginPath(); g.roundRect(x - 82, F - 90, 164, 90, 8); g.roundRect(x - 80, 250, 160, 46, 8); g.fill()
  }
  o.front?.(g, F)
  k = g.createRadialGradient(W / 2, H * 0.62, 300, W / 2, H * 0.62, 1150)
  k.addColorStop(0, 'transparent'); k.addColorStop(1, 'rgba(5,6,9,.92)')
  g.fillStyle = k; g.fillRect(0, 0, W, H)
  return brush(c, [44, 24, 12, 6], 0.18)
}
const chain = (g, x, y0, y1) => { g.strokeStyle = '#1a1512'; g.lineWidth = 6; for (let y = y0; y < y1; y += 22) { g.beginPath(); g.ellipse(x, y + 11, (y / 22) % 2 < 1 ? 7 : 3, 13, 0, 0, 7); g.stroke() } }
const WALLS = {
  coward: {
    wall: ['#122a2c', '#1d4040', '#0b1a1b'], stone: '#2f5a55', edge: '#6f8f74', depth: ['#1a3a3a', '#3a6458', '#8a8a4a'], glow: '#f2a83c',
    props(g, F) {
      for (const [x, y] of [[770, 420], [1290, 350], [905, 250], [1165, 520]]) {
        chain(g, x, 0, y - 60); glow(g, x, y, 210, '#ffa632', 0.8)
        g.fillStyle = '#2a1a10'; g.beginPath(); g.moveTo(x - 30, y - 42); g.lineTo(x, y - 68); g.lineTo(x + 30, y - 42); g.fill(); g.fillRect(x - 32, y + 36, 64, 12)
        g.fillStyle = '#ffd268'; g.beginPath(); g.roundRect(x - 24, y - 40, 48, 76, 14); g.fill(); g.fillStyle = '#fff6cf'; g.beginPath(); g.ellipse(x, y + 4, 10, 22, 0, 0, 7); g.fill()
        g.strokeStyle = '#2a1a10'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x, y + 36); g.stroke()
      }
      // 훔친 물건 더미
      const cs = ['#5a3420', '#7b4a28', '#3f2a1c', '#8a5a2c']
      for (let i = 0; i < 22; i++) { const x = 640 + rnd() * 780, s = 70 + rnd() * 70, y = F - rnd() * 90 - (Math.abs(x - W / 2) / 3.2 - 40) * rnd(); g.fillStyle = cs[i % 4]; g.beginPath(); g.roundRect(x - s / 2, y - s, s, s, i % 3 ? 6 : 30); g.fill(); g.strokeStyle = '#1c110a'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#d09a3a'; if (i % 3 === 0) g.fillRect(x - s / 2, y - s * 0.6, s, 8) }
    },
  },
  charger: {
    wall: ['#2a1518', '#47201f', '#150a0c'], stone: '#6b3a34', edge: '#b06a48', depth: ['#4a2020', '#8a3a24', '#d8742c'], glow: '#ff7a2c',
    props(g, F) {
      // 관중
      for (let r = 0; r < 4; r++) for (let i = 0; i < 46; i++) { const x = 560 + i * 21 + rnd() * 14, y = F - 40 - r * 62 - rnd() * 16; g.fillStyle = ['#1c0b0c', '#2d1212', '#451b17', '#6a2a1c'][r]; g.beginPath(); g.arc(x, y - 34, 13 + rnd() * 4, 0, 7); g.fill(); g.beginPath(); g.roundRect(x - 20, y - 24, 40, 70, 14); g.fill(); if (rnd() < 0.22) { g.lineWidth = 7; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(x + 12, y - 12); g.lineTo(x + 20, y - 74); g.stroke() } }
      for (const x of [700, 1348]) {
        g.fillStyle = '#8f1d1a'; g.beginPath(); g.moveTo(x - 84, 90); g.lineTo(x + 84, 90); g.lineTo(x + 78, 610); g.lineTo(x, 540); g.lineTo(x - 78, 610); g.fill()
        g.fillStyle = '#5a1012'; g.beginPath(); g.moveTo(x + 30, 90); g.lineTo(x + 84, 90); g.lineTo(x + 78, 610); g.lineTo(x + 40, 576); g.fill()
        g.fillStyle = '#e0b45a'; g.beginPath(); g.arc(x, 290, 40, 0, 7); g.fill(); g.fillStyle = '#8f1d1a'; g.beginPath(); g.arc(x, 270, 34, 0, 7); g.fill() // 엄니 문장
        g.fillStyle = '#e0b45a'; g.beginPath(); g.moveTo(x - 9, 250); g.lineTo(x + 9, 250); g.lineTo(x, 330); g.fill()
      }
    },
    front(g, F) { for (const x of [818, 1230]) { g.fillStyle = '#180c0a'; g.fillRect(x - 9, F - 210, 18, 210); g.beginPath(); g.moveTo(x - 62, F - 262); g.lineTo(x + 62, F - 262); g.lineTo(x + 32, F - 200); g.lineTo(x - 32, F - 200); g.fill(); flameAt(g, x, F - 256, 74, '#ff5a1c', '#ffb43c') } },
  },
  ruler: {
    wall: ['#17142e', '#2a2350', '#0c0a1a'], stone: '#443c74', edge: '#7a74b0', depth: ['#28224c', '#2c4a66', '#58a88a'], pointed: true, glow: '#5ce0a0',
    props(g, F) {
      // 왕좌 뒤 창
      for (const [x, w, h] of [[W / 2, 250, 800], [770, 130, 560], [1278, 130, 560]]) {
        const k = g.createLinearGradient(0, F - h, 0, F); k.addColorStop(0, '#c8ffe0'); k.addColorStop(0.5, '#58c898'); k.addColorStop(1, '#1f5a5a')
        g.fillStyle = k; g.beginPath(); arch(g, x, F - 60, w, h - 60, true); g.fill()
        g.strokeStyle = '#17142e'; g.lineWidth = 13; g.stroke(); g.lineWidth = 8
        g.beginPath(); g.moveTo(x, F - h); g.lineTo(x, F); for (let y = F - h + 190; y < F; y += 120) { g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y) } g.stroke()
      }
      glow(g, W / 2, F - 520, 460, '#7affc0', 0.5)
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = W / 2 + s * (190 + i * 34 + rnd() * 14), h = 40 + rnd() * 110, y = F - 20 - i * 9; g.fillStyle = '#d8d0b0'; g.fillRect(x - 9, y - h, 18, h); flameAt(g, x, y - h, 17, '#3fe08a', '#c8ffd8') }
      for (let i = 0; i < 40; i++) { const x = 640 + rnd() * 770, y = F - 10 - rnd() * 36; g.fillStyle = ['#8f9688', '#6d7470', '#aab09c'][i % 3]; g.beginPath(); g.arc(x, y, 19, 0, 7); g.fill(); g.fillStyle = '#12101e'; g.beginPath(); g.arc(x - 7, y, 5, 0, 7); g.arc(x + 7, y, 5, 0, 7); g.fill() }
    },
  },
}

function tableTop() {
  const S = 1400, c = mk(S, S), g = c.getContext('2d'), m = S / 2
  g.fillStyle = '#2c1a12'; g.fillRect(0, 0, S, S)
  for (let i = 0; i < 26; i++) { const y = (i * S) / 26; g.fillStyle = ['#4a2c1b', '#3f2517', '#54331f', '#46291a'][(i * 7) % 4]; g.fillRect(0, y, S, S / 26 - 4); for (let j = 0; j < 9; j++) { g.strokeStyle = j % 2 ? '#2f1b10' : '#6b4229'; g.globalAlpha = 0.45; g.lineWidth = 2 + rnd() * 3; const yy = y + rnd() * 50, x = rnd() * S; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 120, yy + 8, x + 240, yy - 8, x + 420, yy); g.stroke() } g.globalAlpha = 1 }
  const ring = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(m, m, r, 0, 7); g.stroke() }
  ring(m - 14, 28, '#7a4f22'); ring(m - 30, 6, '#e0ac54'); ring(m - 96, 86, '#25150e'); ring(m - 142, 7, '#c08a3c')
  for (let i = 0; i < 96; i++) { // 테두리 새김
    const a = (i / 96) * P * 2; g.save(); g.translate(m + Math.cos(a) * (m - 86), m + Math.sin(a) * (m - 86)); g.rotate(a + P / 2)
    g.strokeStyle = '#d39c46'; g.lineWidth = 5; g.beginPath()
    if (i % 4 === 0) { g.moveTo(0, -30); g.lineTo(18, 0); g.lineTo(0, 30); g.lineTo(-18, 0); g.closePath() } else if (i % 4 === 2) { g.moveTo(-12, -22); g.lineTo(12, 22); g.moveTo(12, -22); g.lineTo(-12, 22) } else { g.moveTo(0, -24); g.lineTo(0, 24) }
    g.stroke(); g.restore()
  }
  glow(g, m, 260, 620, '#a8703a', 0.5)
  const p = brush(c, [26, 12, 6], 0.35), o = mk(1024, 1024); o.getContext('2d').drawImage(p, 0, 0, 1024, 1024)
  save(o, 'table.webp', 0.82)
}
function cardBack() {
  const w = 500, h = 700, c = mk(w, h), g = c.getContext('2d')
  const k = g.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, 420); k.addColorStop(0, '#8f2a26'); k.addColorStop(1, '#3a0d14'); g.fillStyle = k; g.fillRect(0, 0, w, h)
  const gold = '#dba64a'
  g.strokeStyle = '#5a1518'; g.lineWidth = 5; for (let i = -14; i < 20; i++) { g.beginPath(); g.moveTo(i * 50, 0); g.lineTo(i * 50 + 700, h); g.moveTo(i * 50, h); g.lineTo(i * 50 + 700, 0); g.stroke() }
  g.strokeStyle = '#1d0a0c'; g.lineWidth = 44; g.strokeRect(0, 0, w, h); g.strokeStyle = gold; g.lineWidth = 12; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 4; g.strokeRect(54, 54, w - 108, h - 108)
  g.fillStyle = '#2a0b10'; g.strokeStyle = gold; g.lineWidth = 10; g.beginPath(); g.moveTo(w / 2, 150); g.lineTo(w - 100, h / 2); g.lineTo(w / 2, h - 150); g.lineTo(100, h / 2); g.closePath(); g.fill(); g.stroke()
  g.fillStyle = gold; g.beginPath(); g.moveTo(135, h / 2); g.quadraticCurveTo(w / 2, h / 2 - 130, w - 135, h / 2); g.quadraticCurveTo(w / 2, h / 2 + 130, 135, h / 2); g.fill()
  g.fillStyle = '#2a0b10'; g.beginPath(); g.arc(w / 2, h / 2, 52, 0, 7); g.fill(); g.fillStyle = '#ff9a3c'; g.beginPath(); g.moveTo(w / 2 - 24, h / 2 + 30); g.bezierCurveTo(w / 2 - 46, h / 2 - 8, w / 2 - 4, h / 2 - 16, w / 2 + 4, h / 2 - 46); g.bezierCurveTo(w / 2 + 14, h / 2 - 14, w / 2 + 44, h / 2 - 6, w / 2 + 24, h / 2 + 30); g.fill()
  for (const [x, y] of [[w / 2, 110], [w / 2, h - 110]]) { g.fillStyle = gold; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill() }
  const p = brush(c, [9, 5], 0.5), o = mk(300, 420); o.getContext('2d').drawImage(p, 0, 0, 300, 420)
  save(o, 'back.webp')
}
for (const id in BEAST) beast(id)
for (const id in WALLS) save(wall(WALLS[id]), `bg-${id}.webp`, 0.8)
tableTop(); cardBack()
window.done = true
