// 크툴루의 문양, 배경, 식탁, 카드 뒷면. 안개 낀 항구와 바닷속 도시
import { P, W, H, arch, box, cap, ell, flameAt, glow, mk, rnd, sub, tor, tube } from './kit.js'

const BRASS = '#c4943e', GOLD = '#e8b84a'
function tentacle() {
  const c = '#2f9470', d = '#17543f', s = '#e0c0a0', L = []
  const arm = (pts, n = 3) => { L.push(tube(pts, { c, k: 0.08 })); for (let i = 1; i < pts.length; i++) for (let j = 0; j < n; j++) { const f = j / n, a = pts[i - 1], b = pts[i], r = a[3] + (b[3] - a[3]) * f; L.push(ell(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + r * 0.86, r * 0.42, r * 0.42, r * 0.26, { c: s, k: 0.02 }), ell(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + r * 1.12, r * 0.2, r * 0.2, r * 0.14, { ...sub, c: '#8a5a48', k: 0.01 })) } }
  arm([[0.1, -2.1, 0, 0.6], [-0.35, -1.2, 0.1, 0.52], [-0.5, -0.35, 0.15, 0.44], [-0.1, 0.45, 0.2, 0.36], [0.55, 0.85, 0.2, 0.28], [0.95, 0.45, 0.25, 0.2], [0.7, 0.05, 0.3, 0.14], [0.35, 0.22, 0.32, 0.07]])
  arm([[0.9, -2.1, -0.4, 0.4], [1.15, -1.3, -0.35, 0.33], [0.85, -0.6, -0.3, 0.25], [1.1, -0.1, -0.3, 0.16], [1.4, 0.0, -0.3, 0.06]], 2)
  arm([[-0.9, -2.1, -0.4, 0.38], [-1.25, -1.2, -0.35, 0.3], [-1.15, -0.2, -0.35, 0.23], [-0.85, 0.6, -0.35, 0.16], [-1.1, 1.05, -0.3, 0.1], [-1.35, 0.9, -0.3, 0.04]], 2)
  for (let i = 0; i < 9; i++) L.push(ell(-0.62 + Math.sin(i * 2) * 0.3, -1.6 + i * 0.26, 0.4, 0.12, 0.07, 0.16, { op: 'paint', c: d, k: 0.05 }))
  return [L, [-1.65, -2.2, -0.9, 1.75, 1.35, 0.95]]
}
function tome() {
  const l = '#7a4a20', d = '#3f2410', pg = '#ecd8a4'
  return [[
    box(-0.02, 0, 0, 0.95, 1.25, 0.27, 0.06, { c: pg }), box(0, 0, 0.29, 1.03, 1.33, 0.06, 0.05, { c: l, k: 0.01 }), box(0, 0, -0.29, 1.03, 1.33, 0.06, 0.05, { c: l, k: 0.01 }), cap([-1.0, -1.28, 0], [-1.0, 1.28, 0], 0.3, 0.3, { c: l, k: 0.02 }), [-0.8, -0.25, 0.3, 0.85].map((y) => tor(-1.0, y, 0, 0.3, 0.05, { c: d, k: 0.02 })), [0, 1, 2, 3].map((i) => box(0.94, 0, -0.18 + i * 0.12, 0.03, 1.2, 0.012, 0.005, { ...sub, c: '#b8985a', k: 0.02 })),
    [[0.86, 1.16], [0.86, -1.16]].map(([x, y]) => box(x, y, 0.33, 0.22, 0.22, 0.07, 0.04, { c: GOLD, k: 0.01, rot: [0, 0, 0.78] })), box(0.95, 0, 0, 0.12, 0.14, 0.4, 0.05, { c: BRASS, k: 0.01 }),
    // 표지에 박힌 눈
    ell(-0.02, 0.08, 0.36, 0.56, 0.38, 0.1, { c: GOLD, k: 0.02 }), ell(-0.02, 0.08, 0.42, 0.44, 0.27, 0.09, { c: '#f8ecc8', k: 0.01 }), ell(-0.02, 0.08, 0.49, 0.2, 0.22, 0.06, { c: '#ff9a2e', k: 0.01, e: 0.8 }), ell(-0.02, 0.08, 0.545, 0.05, 0.17, 0.03, { op: 'paint', c: '#1a0c08', k: 0.01 }), Array.from({ length: 10 }, (_, i) => { const a = i * P / 5; return cap([-0.02 + Math.cos(a) * 0.62, 0.08 + Math.sin(a) * 0.46, 0.35], [-0.02 + Math.cos(a) * 0.82, 0.08 + Math.sin(a) * 0.72, 0.35], 0.045, 0.02, { c: GOLD, k: 0.01 }) }),
    tube([[0.3, -1.2, 0.05, 0.07], [0.36, -1.6, 0.12, 0.08], [0.28, -1.9, 0.14, 0.03]], { c: '#a8282a', k: 0.02 }),
  ], [-1.45, -2.05, -0.6, 1.3, 1.5, 0.7]]
}
function lantern() {
  const r = '#a83428', d = '#5c1a16'
  return [[
    ell(0, -0.98, 0, 0.78, 0.16, 0.78, { c: r }), ell(0, -0.84, 0, 0.62, 0.14, 0.62, { c: r, k: 0.05 }), tor(0, -0.76, 0, 0.6, 0.06, { c: BRASS, k: 0.02 }), ell(0, -0.1, 0, 0.47, 0.72, 0.47, { c: '#ffb45a', k: 0.01, e: 0.55 }), tube([[0, -0.5, 0.4, 0.24], [0.06, -0.12, 0.44, 0.19], [-0.05, 0.36, 0.38, 0.03]], { c: '#ff5a3a', k: 0.02, e: 0.95 }), tube([[0, -0.52, 0.58, 0.12], [0.02, -0.24, 0.6, 0.09], [0, 0.04, 0.55, 0.02]], { c: '#fff4c8', k: 0.02, e: 1 }),
    [0.78, 2.36, 3.93, 5.5].map((a) => cap([Math.cos(a) * 0.62, -0.8, Math.sin(a) * 0.62], [Math.cos(a) * 0.52, 0.56, Math.sin(a) * 0.52], 0.055, 0.05, { c: d, k: 0.02 })), tor(0, -0.1, 0, 0.62, 0.035, { c: BRASS, k: 0.02 }), ell(0, 0.6, 0, 0.78, 0.13, 0.78, { c: r, k: 0.02 }), cap([0, 0.6, 0], [0, 1.06, 0], 0.36, 0.13, { c: r, k: 0.16 }), tor(0, 0.58, 0, 0.6, 0.06, { c: BRASS, k: 0.02 }), cap([0, 1.05, 0], [0, 1.22, 0], 0.17, 0.12, { c: BRASS, k: 0.02 }), tor(0, 1.58, 0, 0.33, 0.055, { c: d, k: 0.02, rot: [P / 2, 0, 0] }),
    [0, 1, 2, 3, 4, 5].map((i) => { const a = i * P / 3; return cap([Math.cos(a) * 0.66, 0.6, Math.sin(a) * 0.66], [Math.cos(a) * 0.86, 0.8, Math.sin(a) * 0.86], 0.07, 0.02, { c: BRASS, k: 0.02 }) }),
  ], [-1.0, -1.85, -1.0, 1.0, 2.05, 1.0]]
}
function oneEye() {
  const c = '#3a62b0', d = '#1c2f66', lt = '#7aa4e0', L = []
  L.push(ell(0, 0.1, 0, 0.92, 0.88, 0.75, { c }), ell(0, 0.1, 0.5, 0.72, 0.52, 0.42, { ...sub, c: d, k: 0.05 }), ell(0, 0.1, 0.32, 0.62, 0.55, 0.5, { c: '#f4ecd8', k: 0.01 }), ell(0, 0.1, 0.72, 0.31, 0.31, 0.14, { c: '#4ab4ff', k: 0.01, e: 0.7 }), ell(0, 0.1, 0.85, 0.075, 0.24, 0.06, { op: 'paint', c: '#060a18', k: 0.01 }), ell(-0.14, 0.27, 0.84, 0.065, 0.065, 0.04, { op: 'paint', c: '#ffffff', k: 0.01, e: 0.9 }))
  for (const s of [-1, 1]) L.push(tube([[-0.8, 0.1, 0.42, 0.11], [-0.4, 0.1 + s * 0.44, 0.66, 0.14], [0.4, 0.1 + s * 0.44, 0.66, 0.14], [0.8, 0.1, 0.42, 0.11]], { c: lt, k: 0.05 }))
  for (let i = 0; i < 12; i++) { const a = (i / 12) * P * 2 + 0.2, q = i % 2 ? 1 : 0.8, w = (i % 3 - 1) * 0.3; L.push(tube([[Math.cos(a) * 0.8, 0.1 + Math.sin(a) * 0.76, -0.1, 0.2], [Math.cos(a + w * 0.6) * 1.2 * q, 0.1 + Math.sin(a + w * 0.6) * 1.3 * q, -0.05, 0.13], [Math.cos(a + w) * 1.5 * q, 0.1 + Math.sin(a + w) * 1.85 * q, 0.1, 0.035]], { c: i % 2 ? c : d, k: 0.08 })) }
  for (let i = 0; i < 7; i++) L.push(tube([[Math.cos(i * 0.9) * 0.58, 0.1 + Math.sin(i * 0.9) * 0.46, 0.56, 0.016], [Math.cos(i * 0.9 + 0.12) * 0.36, 0.1 + Math.sin(i * 0.9 + 0.12) * 0.34, 0.74, 0.01]], { op: 'paint', c: '#c84a5a', k: 0.012 }))
  return [L, [-1.65, -1.95, -0.85, 1.65, 2.1, 1.0]]
}
export const BEAST = {
  damage: { f: tentacle, bg: ['#7ad0a8', '#17584a', '#061a1a'], key: '#f0ffe4', fill: '#2c5468', rim: '#8affd0', rot: [0.05, 0.15, 0], y: 0.05, z: 1.12, glow: [[380, 130, 210, '#5affc0', 0.4]] },
  resource: { f: tome, bg: ['#f0c070', '#7a4a1c', '#1e1006'], key: '#fff0cc', fill: '#5a4868', rim: '#ffe08a', rot: [0.2, -0.42, 0.12], y: 0.1, z: 1.14, glow: [[240, 330, 250, '#ff9a2e', 0.6]] },
  heal: { f: lantern, bg: ['#ff9a6a', '#7a2020', '#200808'], key: '#ffe8c8', fill: '#5a3c58', rim: '#ffc08a', rot: [0.14, 0.3, -0.08], y: -0.1, z: 1.26, glow: [[250, 390, 300, '#ff8a4a', 0.85]] },
  disrupt: { f: oneEye, bg: ['#7ab0f0', '#22407e', '#080e26'], key: '#eef4ff', fill: '#443c80', rim: '#a08aff', rot: [0.06, -0.24, 0], y: -0.05, z: 1.12, glow: [[250, 340, 170, '#4ab8ff', 0.5]] },
}

// ── 배경 ──
const fog = (g, c, n, y0, y1) => { for (let i = 0; i < n; i++) { g.globalAlpha = 0.07 + rnd() * 0.1; g.fillStyle = c; g.beginPath(); g.ellipse(rnd() * W, y0 + rnd() * (y1 - y0), 200 + rnd() * 380, 14 + rnd() * 44, 0, 0, 7); g.fill() } g.globalAlpha = 1 }
/** 안개 낀 항구: 달, 뾰족지붕, 바다 */
function harbor(g, F, o) {
  const k = g.createLinearGradient(0, 0, 0, F); o.sky.forEach((c, i) => k.addColorStop(i / (o.sky.length - 1), c)); g.fillStyle = k; g.fillRect(0, 0, W, H)
  if (o.moon) { const [x, y, r, c] = o.moon; glow(g, x, y, r * 4.5, c, 0.7); g.fillStyle = '#f4f8e4'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#c8d4c0'; for (const [a, b, q] of [[-0.3, -0.2, 0.2], [0.25, 0.3, 0.26], [0.3, -0.35, 0.13]]) { g.beginPath(); g.arc(x + a * r, y + b * r, q * r, 0, 7); g.fill() } }
  fog(g, '#d8f0e8', 34, 60, 640)
  for (let l = 0; l < 2; l++) { g.fillStyle = o.town[l]; for (let i = 0; i < 15; i++) { const x = i * 146 - 40 + rnd() * 40, w = 110 + rnd() * 60, h = [320, 220][l] * (0.6 + rnd() * 0.6), y = F - 200 + l * 40; g.fillRect(x, y - h, w, h + 60); g.beginPath(); g.moveTo(x - 14, y - h); g.lineTo(x + w * (0.4 + rnd() * 0.2), y - h - 90 - rnd() * 110); g.lineTo(x + w + 14, y - h); g.fill(); g.fillRect(x + w * 0.72, y - h - 80, 18, 80); for (let j = 0; j < 4; j++) if (rnd() < 0.4) { const a = x + 18 + (j % 2) * w * 0.44, b = y - h + 30 + Math.floor(j / 2) * 60; glow(g, a + 9, b + 12, 50, '#ffc84a', 0.6); g.fillStyle = '#ffd87a'; g.fillRect(a, b, 18, 26); g.fillStyle = o.town[l] } } }
  g.fillStyle = o.sea; g.fillRect(0, F - 170, W, H); for (let i = 0; i < 130; i++) { g.globalAlpha = 0.3; g.fillStyle = i % 2 ? o.sky[2] : '#0a1a20'; g.fillRect(rnd() * W, F - 165 + rnd() * 170, 40 + rnd() * 160, 4 + rnd() * 4) } g.globalAlpha = 1
  fog(g, '#c8e8e0', 22, F - 260, F)
}
/** 판자벽 방 */
function room(g, F, o) {
  for (let i = 0; i < 32; i++) { g.fillStyle = [o.wall[0], o.wall[1], o.stone][(i * 5) % 3]; g.fillRect(i * 64, 0, 60, F); g.fillStyle = o.wall[2]; g.fillRect(i * 64 + 60, 0, 5, F); g.strokeStyle = o.wall[2]; g.globalAlpha = 0.4; g.lineWidth = 3; for (let j = 0; j < 4; j++) { const y = rnd() * F; g.beginPath(); g.moveTo(i * 64 + 14 + rnd() * 30, y); g.quadraticCurveTo(i * 64 + 34, y + 70, i * 64 + 16 + rnd() * 28, y + 170); g.stroke() } g.globalAlpha = 1 }
  g.fillStyle = o.wall[2]; g.fillRect(0, 0, W, 46); g.fillStyle = o.stone; g.fillRect(0, 46, W, 20); for (const x of [540, 1508]) { g.fillStyle = o.wall[2]; g.fillRect(x - 46, 0, 92, F); g.fillStyle = o.edge; g.globalAlpha = 0.6; g.fillRect(x + (x < W / 2 ? 32 : -44), 0, 12, F); g.globalAlpha = 1 }
  if (o.window) { const [x, y, w, h] = o.window; g.save(); g.beginPath(); arch(g, x, y + h / 2, w, h, true); g.clip(); harbor(g, y + h / 2 + 120, o); g.restore(); g.strokeStyle = o.wall[2]; g.lineWidth = 34; g.beginPath(); arch(g, x, y + h / 2, w, h, true); g.closePath(); g.stroke(); g.strokeStyle = o.edge; g.lineWidth = 8; g.stroke(); g.strokeStyle = o.wall[2]; g.lineWidth = 14; g.beginPath(); g.moveTo(x, y - h / 2); g.lineTo(x, y + h / 2); g.moveTo(x - w / 2, y + h * 0.1); g.lineTo(x + w / 2, y + h * 0.1); g.stroke() }
  g.fillStyle = o.wall[2]; g.fillRect(0, F - 34, W, 40)
}
/** 물속: 위에서 드는 빛과 흔들리는 해초 */
function deep(g, F, o) {
  const k = g.createLinearGradient(0, 0, 0, H); o.sky.forEach((c, i) => k.addColorStop(i / (o.sky.length - 1), c)); g.fillStyle = k; g.fillRect(0, 0, W, H)
  g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const x = 500 + i * 130 + rnd() * 60; g.globalAlpha = 0.1 + rnd() * 0.1; g.fillStyle = o.edge; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 70, 0); g.lineTo(x + 40 + (x - 1024) * 0.5, F); g.lineTo(x - 110 + (x - 1024) * 0.5, F); g.fill() } g.restore()
  for (let l = 0; l < 3; l++) { g.fillStyle = o.ruin[l]; for (let i = 0; i < 9; i++) { const x = i * 250 + rnd() * 120 - 60, w = 70 + rnd() * 80, h = [620, 480, 270][l] * (0.5 + rnd() * 0.6), a = (rnd() - 0.5) * 0.24; g.save(); g.translate(x, F); g.rotate(a); g.beginPath(); g.moveTo(-w / 2, 60); g.lineTo(-w * 0.36, -h); g.lineTo(-w * 0.1, -h - 50 * rnd()); g.lineTo(w * 0.36, -h + 40 * rnd()); g.lineTo(w / 2, 60); g.fill(); g.fillRect(-w * 0.58, -h * 0.9, w * 1.16, 24); g.restore() } }
  for (let i = 0; i < 44; i++) { const x = rnd() * W, h = 90 + rnd() * 260; if (Math.abs(x - 1024) < 230) continue; g.strokeStyle = [o.ruin[2], '#2a7a5a', '#1c5a4a'][i % 3]; g.lineWidth = 10 + rnd() * 10; g.beginPath(); g.moveTo(x, H); g.bezierCurveTo(x + 50, F - h * 0.3, x - 60, F - h * 0.6, x + 24, F - h); g.stroke() }
  for (let i = 0; i < 46; i++) { g.globalAlpha = 0.55; g.strokeStyle = '#d8fff4'; g.lineWidth = 3; g.beginPath(); g.arc(520 + rnd() * 1010, rnd() * F, 4 + rnd() * rnd() * 20, 0, 7); g.stroke() } g.globalAlpha = 1
  g.fillStyle = o.ruin[2]; g.fillRect(0, F - 30, W, 200)
}
const NIGHT = { sky: ['#0e2236', '#24505a', '#7aa898'], town: ['#2c5056', '#142c34'], sea: '#143c46' }
const SEA = { sky: ['#2a8a90', '#12505e', '#06202e'], ruin: ['#1c6068', '#144650', '#0a2a34'], edge: '#a0fff0' }
const lampOf = (g, x, y, s, c = '#ffc85a') => { glow(g, x, y, s * 5, c, 0.85); g.fillStyle = '#1a1410'; g.fillRect(x - s * 0.5, y - s, s, s * 0.24); g.fillRect(x - s * 0.5, y + s * 0.7, s, s * 0.24); g.fillStyle = '#fff0c0'; g.beginPath(); g.roundRect(x - s * 0.38, y - s * 0.76, s * 0.76, s * 1.46, 9); g.fill(); g.strokeStyle = '#1a1410'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - s * 1.2, s * 0.3, 0, 7); g.moveTo(x, y - s * 0.76); g.lineTo(x, y + s * 0.7); g.stroke() }
const suckers = (g, x0, y0, x1, y1, bend, w, c, s) => { // 굵은 촉수 하나
  const q = (t) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2 + bend) + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2) + t * t * y1 + Math.sin(t * 7) * 24]
  for (let i = 0; i <= 60; i++) { const [x, y] = q(i / 60); g.fillStyle = c; g.beginPath(); g.arc(x, y, w * (1 - i / 66), 0, 7); g.fill() } for (let i = 1; i < 22; i++) { const [x, y] = q(i / 23), r = w * (1 - i / 25); g.fillStyle = s; g.beginPath(); g.arc(x + r * 0.36, y, r * 0.3, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x + r * 0.36, y, r * 0.13, 0, 7); g.fill() } }

export const WALLS = {
  // 썰물 빠진 부두 밑
  coward: { ...NIGHT, moon: [1190, 250, 72, '#c8ffe8'], glow: '#8ae0c8', frame: harbor, wall: ['#143440', '#1f4c54', '#081820'],
    props(g, F) {
      for (const x of [600, 760, 1300, 1460]) { g.fillStyle = '#20180f'; g.beginPath(); g.moveTo(x - 32, F); g.lineTo(x - 24, 60); g.lineTo(x + 24, 60); g.lineTo(x + 32, F); g.fill(); g.fillStyle = '#4a7a5a'; g.fillRect(x - 32, F - 240, 64, 240); g.fillStyle = '#d8d0b0'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(x - 24 + rnd() * 48, F - 30 - rnd() * 230, 6 + rnd() * 5, 0, 7); g.fill() } } g.fillStyle = '#2e2216'; g.fillRect(480, 40, 1090, 60); for (let i = 0; i < 15; i++) { g.fillStyle = '#160f08'; g.fillRect(480 + i * 76, 40, 6, 60) }
      g.strokeStyle = '#b8a070'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(790 + i * 26, 100); g.quadraticCurveTo(850 + i * 14, 240, 980 + i * 6, 100 + i * 16); g.moveTo(790 + i * 5, 100 + i * 17); g.quadraticCurveTo(880, 180 + i * 10, 1000, 100 + i * 5); g.stroke() }
      for (const [x, s] of [[680, 1], [1390, 1.1]]) { g.fillStyle = '#5a3a22'; g.beginPath(); g.roundRect(x - 60 * s, F - 130 * s, 120 * s, 130 * s, 18); g.fill(); g.strokeStyle = '#1a120a'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#8a9aa0'; g.fillRect(x - 62 * s, F - 100 * s, 124 * s, 12); g.fillRect(x - 62 * s, F - 40 * s, 124 * s, 12); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#a8c8d0' : '#7aa0b0'; g.beginPath(); g.ellipse(x - 40 * s + i * 20 * s, F - 146 * s, 13, 32, 0.4 - i * 0.2, 0, 7); g.fill() } } lampOf(g, 760, 210, 34)
    } },
  // 점성술사의 방
  bluffer: { wall: ['#3a1f4e', '#4e2a62', '#150a1e'], stone: '#5e3470', edge: '#e0a85a', ...NIGHT, glow: '#ffb070', frame: room,
    props(g, F) {
      for (const s of [-1, 1]) { g.fillStyle = '#8a2a5a'; g.beginPath(); g.moveTo(1024 + s * 60, 40); g.quadraticCurveTo(1024 + s * 330, 220, 1024 + s * 400, F); g.lineTo(1024 + s * 490, F); g.lineTo(1024 + s * 490, 40); g.fill(); g.strokeStyle = '#5a1640'; g.lineWidth = 10; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(1024 + s * (180 + i * 80), 40); g.quadraticCurveTo(1024 + s * (380 + i * 24), 300, 1024 + s * (420 + i * 18), F); g.stroke() } g.fillStyle = GOLD; for (let i = 0; i < 15; i++) { const t = i / 14, x = 1024 + s * (60 + 340 * (1 - (1 - t) ** 2)), y = 60 + (F - 60) * t * t; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill() } }
      // 별자리 원반
      glow(g, 1024, 380, 420, '#ffc87a', 0.6); g.fillStyle = '#1c1440'; g.beginPath(); g.arc(1024, 380, 250, 0, 7); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 14; g.stroke(); g.lineWidth = 5; for (const r of [205, 120]) { g.beginPath(); g.arc(1024, 380, r, 0, 7); g.stroke() } for (let i = 0; i < 12; i++) { const a = i * P / 6; g.beginPath(); g.moveTo(1024 + Math.cos(a) * 205, 380 + Math.sin(a) * 205); g.lineTo(1024 + Math.cos(a) * 248, 380 + Math.sin(a) * 248); g.stroke() } g.fillStyle = '#ffe49a'; g.beginPath(); g.arc(1024, 380, 58, 0, 7); g.fill(); g.fillStyle = '#1c1440'; g.beginPath(); g.arc(1046, 368, 48, 0, 7); g.fill(); const p = Array.from({ length: 9 }, (_, i) => [1024 + Math.cos(i * 0.72) * (140 + (i % 3) * 22), 380 + Math.sin(i * 0.72) * (140 + (i % 3) * 22)]); g.strokeStyle = '#8ad0ff'; g.lineWidth = 4; g.beginPath(); p.forEach((q) => g.lineTo(...q)); g.stroke(); for (const q of p) { glow(g, ...q, 34, '#c8f0ff', 1); g.fillStyle = '#fff'; g.beginPath(); g.arc(...q, 8, 0, 7); g.fill() }
      for (const [x, h] of [[660, 120], [700, 80], [1350, 130], [1395, 76]]) { g.fillStyle = '#e8dcc0'; g.fillRect(x - 13, F - 60 - h, 26, h); flameAt(g, x, F - 62 - h, 22, '#ffa83a', '#ffe08a') }
    } },
  // 폭풍 속 갑판
  charger: { sky: ['#101c30', '#2c4a62', '#6a8a98'], town: ['#2c4a5a', '#182e3c'], sea: '#1c4454', glow: '#a8d0e0', wall: ['#18283c', '#2c4658', '#0a121c'],
    frame(g, F, o) {
      const k = g.createLinearGradient(0, 0, 0, F); o.sky.forEach((c, i) => k.addColorStop(i / 2, c)); g.fillStyle = k; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { g.globalAlpha = 0.25; g.fillStyle = i % 2 ? '#0c1626' : '#4a6a80'; g.beginPath(); g.ellipse(rnd() * W, rnd() * 420, 140 + rnd() * 260, 40 + rnd() * 70, 0, 0, 7); g.fill() } g.globalAlpha = 1
      g.lineJoin = 'round'; for (const [x, c] of [[780, 1], [1290, 0.8]]) { const p = [[x, 0], [x - 40, 130], [x + 20, 150], [x - 60, 330], [x - 10, 340], [x - 90, 560]]; glow(g, x - 30, 260, 420 * c, '#c8e8ff', 0.8); for (const [w, q] of [[20, '#a8d8ff'], [8, '#ffffff']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); p.forEach((a) => g.lineTo(...a)); g.stroke() } }
      for (let l = 0; l < 4; l++) { g.fillStyle = ['#3a6a7c', '#2a5468', '#1c4052', '#102c3c'][l]; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 10; i++) { const x = i * 230 - 120 + l * 70, y = F - 380 + l * 90; g.lineTo(x, y + 60); g.quadraticCurveTo(x + 130, y - 90, x + 200, y + 10); g.quadraticCurveTo(x + 160, y + 10, x + 170, y + 50) } g.lineTo(W, H); g.fill(); g.strokeStyle = '#d8f0f4'; g.lineWidth = 6; g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1 }
    },
    props(g, F) {
      g.fillStyle = '#2a1a10'; g.fillRect(990, 0, 68, F); g.fillRect(620, 210, 810, 34); g.fillStyle = '#c8bc9a'; g.beginPath(); g.moveTo(650, 244); g.lineTo(1400, 244); g.quadraticCurveTo(1330, 480, 1420, 650); g.lineTo(1190, 590); g.lineTo(1024, 680); g.lineTo(800, 600); g.lineTo(630, 690); g.quadraticCurveTo(720, 460, 650, 244); g.fill(); g.strokeStyle = '#7a6a4a'; g.lineWidth = 6; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(650 + i * 125, 244); g.quadraticCurveTo(640 + i * 125 + 20, 440, 640 + i * 126, 620); g.stroke() } g.strokeStyle = '#1a110a'; g.lineWidth = 7; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(1024, 40); g.lineTo(1024 + s * (420 + i * 60), F); g.stroke() }
      g.fillStyle = '#4a2e1a'; g.fillRect(480, F - 130, 1100, 30); for (let i = 0; i < 18; i++) g.fillRect(500 + i * 62, F - 130, 18, 130); lampOf(g, 660, 340, 38); lampOf(g, 1390, 340, 38); g.strokeStyle = '#c8e0ec'; g.globalAlpha = 0.35; g.lineWidth = 3; for (let i = 0; i < 200; i++) { const x = rnd() * W, y = rnd() * F; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 26, y + 80); g.stroke() } g.globalAlpha = 1
    } },
  // 탐정 사무소
  honest: { wall: ['#4a3828', '#5c4632', '#1a120c'], stone: '#66503a', edge: '#d8a868', ...NIGHT, moon: [930, 250, 54, '#e8f0c8'], window: [900, 380, 420, 560], glow: '#ffcf80', frame: room,
    props(g, F) {
      // 실로 이은 단서 판
      g.fillStyle = '#a87a4a'; g.fillRect(1160, 170, 330, 400); g.strokeStyle = '#3a2414'; g.lineWidth = 16; g.strokeRect(1160, 170, 330, 400); const p = [[1220, 240], [1330, 220], [1440, 260], [1240, 360], [1350, 350], [1440, 420], [1230, 490], [1350, 500]]; p.forEach(([x, y], i) => { g.save(); g.translate(x, y); g.rotate((rnd() - 0.5) * 0.3); g.fillStyle = i % 3 ? '#f0e4c4' : '#c8d0c0'; g.fillRect(-34, -40, 68, 80); g.fillStyle = '#5a4a3a'; if (i % 2) for (let j = 0; j < 4; j++) g.fillRect(-24, -26 + j * 15, 48 - (j % 2) * 14, 5); else { g.beginPath(); g.arc(0, -10, 15, 0, 7); g.roundRect(-20, 6, 40, 26, 9); g.fill() } g.restore() }); g.strokeStyle = '#d8282a'; g.lineWidth = 5; g.beginPath(); for (const i of [0, 4, 2, 5, 7, 4, 3, 6]) g.lineTo(p[i][0], p[i][1] - 34); g.stroke(); for (const [x, y] of p) { g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(x, y - 34, 9, 0, 7); g.fill() }
      g.fillStyle = '#2c1c10'; g.fillRect(1170, F - 330, 320, 330); for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const h = 62 + rnd() * 24; g.fillStyle = ['#8a2a2a', '#2f5a5a', '#8a6a2a', '#3a3a62', '#5a3a22'][(rnd() * 5) | 0]; g.fillRect(1184 + i * 25, F - 230 + r * 104 - h, 21, h); if (!r) continue }
      g.fillStyle = '#2f6a4a'; g.beginPath(); g.moveTo(610, F - 210); g.quadraticCurveTo(690, F - 300, 770, F - 210); g.fill(); g.fillStyle = BRASS; g.fillRect(684, F - 210, 13, 130); g.fillRect(640, F - 90, 100, 18); glow(g, 690, F - 170, 260, '#ffe08a', 0.8)
    } },
  // 가라앉은 배
  rock: { ...SEA, glow: '#5af0dc', frame: deep, wall: ['#12505e', '#1c6a72', '#06202a'],
    props(g, F) {
      g.save(); g.translate(1024, F + 10); g.rotate(-0.09); g.fillStyle = '#2c2a22'; g.beginPath(); g.moveTo(-470, -420); g.quadraticCurveTo(-410, 40, -140, 30); g.lineTo(300, 30); g.quadraticCurveTo(470, -60, 520, -520); g.lineTo(430, -420); g.quadraticCurveTo(0, -320, -470, -420); g.fill(); g.strokeStyle = '#5a5a44'; g.lineWidth = 7; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-440 + i * 26, -350 + i * 74); g.quadraticCurveTo(0, -260 + i * 72, 460 - i * 34, -370 + i * 76); g.stroke() } g.fillStyle = '#071c22'; g.beginPath(); g.moveTo(-90, -240); g.lineTo(30, -280); g.lineTo(130, -200); g.lineTo(90, -70); g.lineTo(-50, -60); g.fill(); for (const x of [-290, -190, 230, 320]) { glow(g, x, -200, 90, '#5affdc', 0.6); g.fillStyle = '#8affe8'; g.beginPath(); g.arc(x, -200, 22, 0, 7); g.fill(); g.strokeStyle = BRASS; g.lineWidth = 9; g.stroke() } g.fillStyle = '#2c2a22'; g.fillRect(-30, -860, 40, 520); g.fillRect(-210, -740, 400, 24); g.restore()
      g.strokeStyle = '#8a7a4a'; g.lineWidth = 22; g.beginPath(); g.moveTo(1420, F); g.lineTo(1420, F - 250); g.moveTo(1360, F - 190); g.lineTo(1480, F - 190); g.moveTo(1330, F - 90); g.quadraticCurveTo(1420, F + 40, 1510, F - 90); g.stroke(); g.lineWidth = 14; g.beginPath(); g.arc(1420, F - 280, 30, 0, 7); g.stroke()
    } },
  // 빛 없는 해구
  ambusher: { sky: ['#1c1440', '#140e34', '#06040f'], ruin: ['#2a1f58', '#1e1644', '#110c2a'], edge: '#8a7aff', glow: '#b05aff', frame: deep, wall: ['#1c1440', '#2a1c58', '#06040f'],
    props(g, F) {
      for (let i = 0; i < 26; i++) { const x = 540 + rnd() * 980, y = 90 + rnd() * 760, c = ['#ffe86a', '#5af0ff', '#ff6ad8'][i % 3], r = 4 + rnd() * 9; glow(g, x, y, r * 9, c, 0.8); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
      // 매달린 등불들과 그 아래의 이빨
      for (const [x, y, s] of [[730, 330, 1], [1320, 430, 1.1], [1130, 190, 0.7]]) { g.strokeStyle = '#4a3478'; g.lineWidth = 9 * s; g.beginPath(); g.moveTo(x + 130 * s, y + 210 * s); g.quadraticCurveTo(x + 90 * s, y - 120 * s, x, y - 30 * s); g.stroke(); glow(g, x, y, 260 * s, '#ffe05a', 0.9); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(x, y, 27 * s, 0, 7); g.fill(); g.fillStyle = '#120a28'; g.beginPath(); g.ellipse(x + 90 * s, y + 250 * s, 190 * s, 120 * s, 0, 0, 7); g.fill(); g.fillStyle = '#f0e8c8'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(x - 60 * s + i * 32 * s, y + 220 * s); g.lineTo(x - 44 * s + i * 32 * s, y + (262 + (i % 2) * 24) * s); g.lineTo(x - 30 * s + i * 32 * s, y + 220 * s); g.fill() } g.fillStyle = '#c8fff0'; g.beginPath(); g.arc(x + 30 * s, y + 180 * s, 9 * s, 0, 7); g.arc(x + 150 * s, y + 180 * s, 9 * s, 0, 7); g.fill() }
    } },
  // 벽에 눈이 돋은 지하실
  fickle: { wall: ['#2c4a34', '#3c6440', '#0e1a12'], stone: '#56784a', edge: '#b0d870', depth: ['#24402e', '#3a6038', '#7a9a3a'], glow: '#c8e85a',
    props(g, F) {
      for (let i = 0; i < 30; i++) { const a = i * 2.4, q = 200 + rnd() * 320, x = 1024 + Math.cos(a) * q * 1.05, y = 500 + Math.sin(a) * q * 0.9, r = 22 + rnd() * 40; g.fillStyle = '#4a6a34'; g.beginPath(); g.ellipse(x, y, r * 1.6, r * 1.3, a, 0, 7); g.fill(); glow(g, x, y, r * 2.4, '#e8f05a', 0.4); g.fillStyle = '#f0e070'; g.beginPath(); g.ellipse(x, y, r, r * 0.72, 0, 0, 7); g.fill(); g.fillStyle = '#161c0a'; g.beginPath(); g.ellipse(x + (1024 - x) * 0.03, y + (700 - y) * 0.03, r * 0.18, r * 0.56, 0, 0, 7); g.fill() }
      for (let i = 0; i < 26; i++) { const x = 560 + rnd() * 930; g.strokeStyle = ['#6a9a44', '#8ab850', '#4a7a3a'][i % 3]; g.lineCap = 'round'; g.lineWidth = 12 + rnd() * 18; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd() - 0.5) * 20, 60 + rnd() * 240); g.stroke() }
      g.fillStyle = '#5a8a3c'; g.beginPath(); g.moveTo(460, F); for (let i = 0; i <= 14; i++) g.quadraticCurveTo(440 + i * 80, F - 90 - rnd() * 70, 500 + i * 80, F - 40); g.lineTo(1600, F); g.fill()
    } },
  // 바닷가 묘지
  avenger: { sky: ['#141830', '#343a62', '#8a86a8'], town: ['#3a3c5e', '#1e2038'], sea: '#262a48', moon: [1100, 270, 120, '#c8d8ff'], glow: '#b8c0ff', frame: harbor, wall: ['#1c2038', '#343a5c', '#0a0c18'],
    props(g, F) {
      g.fillStyle = '#181a2c'; g.beginPath(); g.moveTo(400, H); g.lineTo(400, F - 90); g.quadraticCurveTo(1024, F - 210, 1650, F - 80); g.lineTo(1650, H); g.fill()
      for (const [x, s, a, t] of [[620, 1, -0.08, 0], [780, 0.8, 0.06, 1], [1290, 0.85, -0.05, 2], [1440, 1.05, 0.09, 0], [920, 0.6, 0.03, 0], [1160, 0.62, -0.06, 1]]) { g.save(); g.translate(x, F - 70); g.rotate(a); g.scale(s, s); g.fillStyle = '#5c6288'; g.strokeStyle = '#14162a'; g.lineWidth = 8; g.beginPath(); if (t === 1) { g.rect(-18, -260, 36, 260); g.rect(-80, -200, 160, 34) } else if (t === 2) { g.moveTo(-50, 0); g.lineTo(-30, -280); g.lineTo(0, -330); g.lineTo(30, -280); g.lineTo(50, 0) } else { g.moveTo(-70, 0); g.lineTo(-70, -150); g.arc(0, -150, 70, P, 0); g.lineTo(70, 0) } g.fill(); g.stroke(); if (!t) { g.fillStyle = '#2c3050'; for (let i = 0; i < 3; i++) g.fillRect(-40, -140 + i * 28, 80 - i * 16, 9) } g.restore() }
      for (let i = 0; i < 16; i++) { const x = 560 + rnd() * 950, y = F - 60 - rnd() * 40; if (Math.abs(x - 1024) < 60) continue; g.strokeStyle = '#2c4a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y + 50); g.lineTo(x + 6, y); g.stroke(); g.fillStyle = '#c82a44'; g.beginPath(); g.arc(x + 6, y - 6, 14, 0, 7); g.fill(); g.fillStyle = '#ff6a7a'; g.beginPath(); g.arc(x + 3, y - 9, 6, 0, 7); g.fill() } lampOf(g, 700, F - 150, 34, '#8ad0ff'); lampOf(g, 1370, F - 160, 34, '#8ad0ff'); fog(g, '#c8d0ff', 30, F - 220, F)
    } },
  // 가면이 걸린 예배당
  mimic: { wall: ['#1f3a30', '#2c5040', '#0a1610'], stone: '#3e6650', edge: '#c8b86a', depth: ['#1c3a2e', '#2c5a44', '#5a9a70'], pointed: true, glow: '#8affb0',
    props(g, F) {
      const m = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); glow(g, 0, 0, 130 * s, '#a0ffc0', 0.45); g.strokeStyle = '#16241c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -80 * s); g.lineTo(0, -160 * s); g.stroke(); g.fillStyle = '#ece8d8'; g.beginPath(); g.ellipse(0, 0, 52 * s, 76 * s, 0, 0, 7); g.fill(); g.fillStyle = '#b8b8a4'; g.beginPath(); g.ellipse(20 * s, 14 * s, 26 * s, 56 * s, 0, 0, 7); g.fill(); g.fillStyle = '#ece8d8'; g.beginPath(); g.ellipse(-5 * s, 2 * s, 38 * s, 64 * s, 0, 0, 7); g.fill(); g.fillStyle = '#0c1410'; g.beginPath(); g.ellipse(-20 * s, -12 * s, 13 * s, 7 * s, 0.1, 0, 7); g.ellipse(20 * s, -12 * s, 13 * s, 7 * s, -0.1, 0, 7); g.fill(); g.restore() }
      for (const [x, y, s, a] of [[720, 300, 1, -0.08], [1330, 290, 1.05, 0.08], [860, 200, 0.75, 0.05], [1190, 190, 0.78, -0.05], [690, 560, 0.9, 0.08], [1360, 570, 0.95, -0.1], [840, 450, 0.65, -0.04], [1210, 440, 0.65, 0.05]]) m(x, y, s, a)
      glow(g, 1024, 330, 340, '#7affa8', 0.7); g.fillStyle = GOLD; g.beginPath(); g.ellipse(1024, 330, 132, 78, 0, 0, 7); g.fill(); g.fillStyle = '#14281e'; g.beginPath(); g.ellipse(1024, 330, 104, 55, 0, 0, 7); g.fill(); g.fillStyle = '#8affb0'; g.beginPath(); g.arc(1024, 330, 48, 0, 7); g.fill(); g.fillStyle = '#0a1410'; g.beginPath(); g.ellipse(1024, 330, 13, 42, 0, 0, 7); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 9; for (let i = 0; i < 12; i++) { const a = i * P / 6 + 0.26; g.beginPath(); g.moveTo(1024 + Math.cos(a) * 156, 330 + Math.sin(a) * 104); g.lineTo(1024 + Math.cos(a) * 205, 330 + Math.sin(a) * 156); g.stroke() }
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 1024 + s * (230 + i * 42), h = 50 + rnd() * 90; g.fillStyle = '#d8d8c0'; g.fillRect(x - 9, F - 20 - h, 18, h); flameAt(g, x, F - 20 - h, 18, '#4ae88a', '#d0ffd8') }
    } },
  // 가라앉은 도시의 옥좌
  ruler: { sky: ['#1c6a68', '#0e4048', '#041a20'], ruin: ['#1f6a60', '#154a48', '#0a2a2e'], edge: '#8affc8', glow: '#5affa8', frame: deep, wall: ['#0e4048', '#1c6058', '#041418'],
    props(g, F) {
      for (const s of [-1, 1]) { suckers(g, 1024 + s * 500, F + 40, 1024 + s * 350, 130, s * 190, 74, '#1f6a50', '#b8c890'); suckers(g, 1024 + s * 330, F + 60, 1024 + s * 540, 330, -s * 150, 54, '#2c8060', '#c8d49a') }
      g.fillStyle = '#123c3c'; g.beginPath(); g.moveTo(760, F); g.lineTo(820, 330); g.lineTo(890, 190); g.lineTo(960, 300); g.lineTo(1024, 110); g.lineTo(1088, 300); g.lineTo(1158, 190); g.lineTo(1228, 330); g.lineTo(1288, F); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 10; g.stroke(); glow(g, 1024, 350, 300, '#ffd86a', 0.7); g.fillStyle = GOLD; g.beginPath(); g.ellipse(1024, 350, 82, 50, 0, 0, 7); g.fill(); g.fillStyle = '#e83a3a'; g.beginPath(); g.ellipse(1024, 350, 17, 45, 0, 0, 7); g.fill()
      g.strokeStyle = '#4ae0a0'; g.lineWidth = 6; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 1024 + s * (150 + i * 8), y = 470 + i * 84; g.beginPath(); g.arc(x, y, 22, i, i + 4.4); g.moveTo(x - 24, y + 30); g.lineTo(x + 24, y + 30); g.stroke() }
      for (let i = 0; i < 46; i++) { const x = 620 + rnd() * 800, y = F - 6 - rnd() * 34; g.fillStyle = i % 3 ? GOLD : '#a8762a'; g.beginPath(); g.ellipse(x, y, 19, 9, 0, 0, 7); g.fill() }
    } },
}
export function table() {
  const S = 1400, c = mk(S, S), g = c.getContext('2d'), m = S / 2
  g.fillStyle = '#12262a'; g.fillRect(0, 0, S, S)
  for (let i = 0; i < 22; i++) { const y = (i * S) / 22; g.fillStyle = ['#254a48', '#1e3e40', '#2c5450', '#22443f'][(i * 7) % 4]; g.fillRect(0, y, S, S / 22 - 5); for (let j = 0; j < 9; j++) { g.strokeStyle = j % 2 ? '#132c2e' : '#4a7a6c'; g.globalAlpha = 0.45; g.lineWidth = 2 + rnd() * 3; const yy = y + rnd() * 56, x = rnd() * S; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 120, yy + 9, x + 240, yy - 9, x + 420, yy); g.stroke() } g.globalAlpha = 1 }
  // 젖은 자리와 따개비
  for (let i = 0; i < 24; i++) { g.globalAlpha = 0.22; g.fillStyle = i % 2 ? '#7ac8b0' : '#0a1c20'; g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 40 + rnd() * 90, 24 + rnd() * 50, rnd() * 3, 0, 7); g.fill() } g.globalAlpha = 1
  const ring = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(m, m, r, 0, 7); g.stroke() }
  ring(m - 14, 28, '#6a5428'); ring(m - 30, 6, '#d8b05a'); ring(m - 96, 88, '#0c1e24'); ring(m - 144, 7, '#a88a44')
  for (let i = 0; i < 72; i++) { const a = (i / 72) * P * 2; g.save(); g.translate(m + Math.cos(a) * (m - 88), m + Math.sin(a) * (m - 88)); g.rotate(a + P / 2); g.strokeStyle = i % 6 === 0 ? '#6affc0' : '#b8964a'; g.lineWidth = 5; g.beginPath(); if (i % 6 === 0) { g.ellipse(0, 0, 25, 14, 0, 0, 7); g.moveTo(0, -11); g.lineTo(0, 11) } else if (i % 2) { g.arc(0, 0, 16, 0.4, 4.6); g.moveTo(0, -4); g.arc(0, 0, 7, 3, 7) } else { g.moveTo(-10, -20); g.lineTo(10, 0); g.lineTo(-10, 20) } g.stroke(); g.restore() }
  glow(g, m, 260, 620, '#4aa890', 0.42)
  return c
}
export function back() {
  const w = 500, h = 700, c = mk(w, h), g = c.getContext('2d'), x = w / 2, y = h / 2
  const k = g.createRadialGradient(x, y, 30, x, y, 420); k.addColorStop(0, '#1f6a5a'); k.addColorStop(1, '#071c20'); g.fillStyle = k; g.fillRect(0, 0, w, h)
  g.strokeStyle = '#2f8470'; g.lineWidth = 5; for (let j = 0; j < 15; j++) for (let i = -1; i < 9; i++) { g.beginPath(); g.arc(i * 64 + (j % 2) * 32, j * 52, 32, 0, P); g.stroke() }
  g.strokeStyle = '#081416'; g.lineWidth = 44; g.strokeRect(0, 0, w, h); g.strokeStyle = GOLD; g.lineWidth = 12; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 4; g.strokeRect(54, 54, w - 108, h - 108)
  g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * P / 4 + P / 8; for (let j = 0; j <= 26; j++) { const t = j / 26, r = 80 + t * 130, b = a + Math.sin(t * 4) * 0.36; g.fillStyle = '#123c36'; g.beginPath(); g.arc(x + Math.cos(b) * r * 0.86, y + Math.sin(b) * r * 1.16, 27 * (1 - t * 0.86), 0, 7); g.fill() } } for (let i = 0; i < 8; i++) { const a = i * P / 4 + P / 8; for (let j = 1; j <= 7; j++) { const t = j / 8, r = 80 + t * 130, b = a + Math.sin(t * 4) * 0.36; g.fillStyle = '#d8c080'; g.beginPath(); g.arc(x + Math.cos(b) * r * 0.86, y + Math.sin(b) * r * 1.16, 9 * (1 - t * 0.8), 0, 7); g.fill() } }
  g.fillStyle = GOLD; g.beginPath(); g.moveTo(x - 128, y); g.quadraticCurveTo(x, y - 142, x + 128, y); g.quadraticCurveTo(x, y + 142, x - 128, y); g.fill(); g.fillStyle = '#081416'; g.beginPath(); g.moveTo(x - 104, y); g.quadraticCurveTo(x, y - 112, x + 104, y); g.quadraticCurveTo(x, y + 112, x - 104, y); g.fill(); glow(g, x, y, 120, '#6affb8', 0.9); g.fillStyle = '#8affc4'; g.beginPath(); g.arc(x, y, 46, 0, 7); g.fill(); g.fillStyle = '#081416'; g.beginPath(); g.ellipse(x, y, 11, 42, 0, 0, 7); g.fill()
  return c
}
