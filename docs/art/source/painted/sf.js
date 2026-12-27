// SF의 문양, 배경, 식탁, 카드 뒷면. 버려진 우주 정거장
import { P, W, H, box, cap, ell, glow, mk, rnd, sub, tor, tube } from './kit.js'

const IRON = '#4d5868', DARK = '#1c222e', STEEL = '#a4b0c0'
function laser() {
  const g = '#2f8a58', d = '#174a34'
  return [[
    box(0.35, 0.1, 0, 0.85, 0.26, 0.24, 0.1, { c: IRON }), box(0.45, 0.32, 0, 0.6, 0.12, 0.17, 0.05, { c: g, k: 0.02 }), box(1.05, 0.08, 0, 0.24, 0.32, 0.27, 0.08, { c: d, k: 0.02 }),
    cap([-0.4, 0.12, 0], [-1.25, 0.12, 0], 0.17, 0.13, { c: STEEL, k: 0.02 }), [-0.55, -0.78, -1.0].map((x) => tor(x, 0.12, 0, 0.21, 0.055, { c: g, k: 0.01, rot: [0, 0, P / 2] })), cap([-1.24, 0.12, 0], [-1.42, 0.12, 0], 0.18, 0.21, { c: DARK, k: 0.01 }), ell(-1.48, 0.12, 0, 0.09, 0.14, 0.14, { c: '#b8ffd0', k: 0.01, e: 1 }),
    cap([0.62, -0.1, 0], [0.92, -0.85, 0], 0.19, 0.21, { c: d, k: 0.04 }), tube([[0.5, -0.12, 0, 0.05], [0.3, -0.42, 0, 0.05], [0.62, -0.5, 0, 0.05]], { c: STEEL, k: 0.02 }), cap([0.36, -0.12, 0], [0.38, -0.2, 0], 0.06, 0.05, { c: '#e8c040', k: 0.01 }),
    cap([0.05, 0.62, 0], [0.8, 0.62, 0], 0.12, 0.12, { c: DARK, k: 0.01 }), cap([0.2, 0.5, 0], [0.2, 0.36, 0], 0.05, 0.05, { c: STEEL, k: 0.01 }), cap([0.65, 0.5, 0], [0.65, 0.36, 0], 0.05, 0.05, { c: STEEL, k: 0.01 }), ell(0.0, 0.62, 0, 0.05, 0.1, 0.1, { c: '#6af0a0', k: 0.01, e: 1 }),
    [0, 1, 2, 3].map((i) => box(0.0 + i * 0.2, 0.06, 0.25, 0.055, 0.12, 0.04, 0.02, { c: '#5affa0', k: 0.01, e: 0.9 })),
  ], [-1.75, -1.2, -0.5, 1.5, 0.95, 0.5]]
}
function reactor() {
  const o = '#ffb42e', b = '#8a5a1c'
  return [[
    ell(0, 0, 0, 0.5, 0.5, 0.5, { c: '#ffe08a', e: 1 }), [0, 1, 2].map((i) => tor(0, 0, 0, 0.95 + i * 0.13, 0.07, { c: i === 1 ? STEEL : b, k: 0.01, rot: [0.5 + i * 0.75, 0, 0.3 + i * 1.1] })), [0, 1, 2].map((i) => { const a = 0.6 + i * 2.1; return [cap([Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.1], [Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0], 0.12, 0.2, { c: IRON, k: 0.02 }), ell(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0, 0.2, 0.2, 0.2, { c: o, k: 0.02, e: 0.5 })] }),
    cap([0, -1.75, 0], [0, -1.4, 0], 0.75, 0.55, { c: DARK, k: 0.02 }), tor(0, -1.42, 0, 0.62, 0.08, { c: o, k: 0.02, e: 0.2 }), [0, 1, 2, 3, 4].map((i) => box((i - 2) * 0.27, -1.72, 0.7 - Math.abs(i - 2) * 0.08, 0.05, 0.16, 0.05, 0.02, { c: o, k: 0.01, e: 0.8 })), cap([0, 1.65, 0], [0, 1.95, 0], 0.4, 0.55, { c: DARK, k: 0.02 }), tor(0, 1.55, 0, 0.42, 0.07, { c: o, k: 0.02 }),
  ], [-1.75, -2.55, -1.3, 1.75, 2.4, 1.3]]
}
function nanobot() {
  const r = '#c8322e', d = '#7a1a1c'
  return [[
    ell(0, 0.1, 0, 0.85, 0.72, 0.62, { c: r }), ell(0, 0.62, -0.05, 0.6, 0.35, 0.5, { c: '#e8564a', k: 0.05 }), tor(0, 0.02, 0, 0.86, 0.07, { c: d, k: 0.02, s: [1, 1, 0.74] }),
    ell(0.33, 0.3, 0.5, 0.26, 0.26, 0.14, { c: DARK, m: 1, k: 0.02 }), ell(0.33, 0.3, 0.6, 0.18, 0.18, 0.09, { c: '#fff4e0', m: 1, k: 0.01, e: 0.9 }), ell(0.29, 0.28, 0.69, 0.07, 0.09, 0.04, { op: 'paint', c: '#2a0c10', m: 1, k: 0.02 }),
    [0, 1, 2].map((i) => [tube([[0.7, 0.1 - i * 0.22, 0.1 - i * 0.05, 0.1], [1.2, 0.36 - i * 0.36, 0.2, 0.085], [1.45 - i * 0.05, -0.2 - i * 0.42, 0.3, 0.05]], { c: STEEL, m: 1, k: 0.04 }), ell(1.2, 0.36 - i * 0.36, 0.2, 0.12, 0.12, 0.12, { c: d, m: 1, k: 0.02 })]),
    // 손에 든 부품과 빛나는 심장
    tube([[0.3, -0.45, 0.35, 0.1], [0.42, -0.85, 0.55, 0.08], [0.2, -1.05, 0.7, 0.06]], { c: STEEL, m: 1, k: 0.04 }), ell(0.13, -1.02, 0.72, 0.2, 0.19, 0.13, { c: '#ff6a5a', m: 1, k: 0.05, e: 0.7 }), cap([0.13, -1.1, 0.72], [0, -1.36, 0.72], 0.15, 0.04, { c: '#ff6a5a', m: 1, k: 0.05, e: 0.7 }), cap([0, 0.9, 0], [0, 1.35, 0.05], 0.05, 0.04, { c: STEEL, k: 0.03 }), ell(0, 1.44, 0.05, 0.12, 0.12, 0.12, { c: '#ffb0a0', k: 0.01, e: 1 }),
  ], [-1.75, -1.6, -0.9, 1.75, 1.65, 0.95]]
}
function hack() {
  const b = '#3a68b8', d = '#1c3466'
  return [[
    box(0, 0.35, 0, 1.0, 0.82, 0.3, 0.16, { c: b }), box(0, 0.38, 0.28, 0.86, 0.66, 0.08, 0.06, { c: d, k: 0.02 }), box(0, 0.38, 0.38, 0.76, 0.56, 0.08, 0.05, { ...sub, c: '#071228', k: 0.02 }), box(0, 0.38, 0.29, 0.77, 0.57, 0.03, 0.02, { c: '#0a1c3c', k: 0.01, e: 0.3 }),
    // 화면 속 해골
    ell(0, 0.5, 0.33, 0.32, 0.28, 0.06, { c: '#5ae8ff', k: 0.01, e: 0.95 }), box(0, 0.24, 0.33, 0.17, 0.11, 0.05, 0.03, { c: '#5ae8ff', k: 0.03, e: 0.95 }), ell(0.13, 0.47, 0.4, 0.085, 0.1, 0.08, { op: 'paint', c: '#0a1c3c', m: 1, k: 0.01 }), [-1, 0, 1].map((i) => box(i * 0.09, 0.18, 0.4, 0.013, 0.08, 0.08, 0.005, { op: 'paint', c: '#0a1c3c', k: 0.01 })), [0, 1, 2, 3].map((i) => box(i % 2 ? 0.55 : -0.55, 0.7 - i * 0.2, 0.33, 0.13, 0.025, 0.02, 0.01, { c: i % 3 ? '#5ae8ff' : '#ff5ac0', k: 0.005, e: 0.9 })),
    cap([0, -0.45, 0], [0, -0.8, 0], 0.18, 0.2, { c: d, k: 0.03 }), box(0, -0.98, 0.35, 0.95, 0.09, 0.42, 0.05, { c: b, k: 0.03, rot: [0.3, 0, 0] }), Array.from({ length: 21 }, (_, i) => box(((i % 7) - 3) * 0.24, -0.86 - Math.floor(i / 7) * 0.075, 0.2 + Math.floor(i / 7) * 0.23, 0.09, 0.035, 0.08, 0.02, { c: i % 5 === 2 ? '#5ae8ff' : STEEL, k: 0.008, rot: [0.3, 0, 0], e: i % 5 === 2 ? 0.8 : 0 })),
    tube([[-0.9, 0.0, -0.1, 0.07], [-1.35, -0.3, 0, 0.07], [-1.2, -1.1, 0.2, 0.07], [-1.5, -1.5, 0.3, 0.07]], { c: '#d83ab0', k: 0.02 }), tube([[0.9, 0.2, -0.1, 0.07], [1.4, 0.6, 0, 0.07], [1.35, 1.3, 0.1, 0.07]], { c: '#e8b83a', k: 0.02 }), cap([0.5, 1.1, 0], [0.72, 1.6, 0], 0.04, 0.03, { c: STEEL, k: 0.02 }), ell(0.73, 1.64, 0, 0.08, 0.08, 0.08, { c: '#ff5a5a', k: 0.01, e: 1 }),
  ], [-1.75, -1.75, -0.6, 1.75, 1.8, 1.05]]
}
export const BEAST = {
  damage: { f: laser, bg: ['#5ad08a', '#12503a', '#04160f'], key: '#f0fff0', fill: '#2c5a60', rim: '#6affb0', rot: [0.15, 0.42, 0.36], y: 0.1, x: 0.18, z: 1.16, glow: [[40, 470, 300, '#4affa0', 0.8]] },
  resource: { f: reactor, bg: ['#ffc85a', '#8a4c10', '#241006'], key: '#fff0cc', fill: '#5a5468', rim: '#ffe08a', rot: [0.15, 0.25, 0], y: 0, z: 1.02, glow: [[250, 350, 330, '#ffa82e', 0.75]] },
  heal: { f: nanobot, bg: ['#ff9a7a', '#8a1f2c', '#260810'], key: '#fff4e4', fill: '#6a4660', rim: '#ffb0a0', rot: [0.1, -0.25, 0.05], y: -0.05, z: 1.1, glow: [[250, 540, 190, '#ff5a4a', 0.7]] },
  disrupt: { f: hack, bg: ['#5ab8f0', '#173c86', '#060f28'], key: '#eef6ff', fill: '#34508c', rim: '#7ae8ff', rot: [0.12, -0.35, 0], y: -0.02, z: 1.06, glow: [[230, 270, 260, '#3ab8ff', 0.6]] },
}

// ── 배경 ──
const lamp = (g, x, y, w, h, c, a = 0.8) => { glow(g, x + w / 2, y + h / 2, Math.max(w, h) * 1.5, c, a * 0.6); g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = '#ffffffb0'; g.fillRect(x + w * 0.25, y + h * 0.2, w * 0.5, h * 0.6) }
/** 창밖의 우주 */
function space(g, neb, planet) {
  g.fillStyle = '#04060f'; g.fillRect(0, 0, W, H)
  for (let i = 0; i < 26; i++) glow(g, rnd() * W, rnd() * 900, 160 + rnd() * 330, neb[i % neb.length], 0.3)
  for (let i = 0; i < 420; i++) { g.globalAlpha = 0.3 + rnd() * 0.7; g.fillStyle = i % 5 ? '#ffffff' : '#a8d8ff'; const r = 1 + rnd() * rnd() * 5; g.fillRect(rnd() * W, rnd() * H, r, r) } g.globalAlpha = 1
  if (!planet) return
  const [x, y, r, a, b, ring] = planet
  glow(g, x, y, r * 1.6, a, 0.55)
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip()
  const k = g.createRadialGradient(x - r * 0.45, y - r * 0.45, r * 0.1, x, y, r); k.addColorStop(0, a); k.addColorStop(1, b); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2)
  for (let i = 0; i < 16; i++) { g.globalAlpha = 0.25; g.fillStyle = i % 2 ? a : b; g.beginPath(); g.ellipse(x + (rnd() - 0.5) * r, y - r + i * r * 0.13, r * (0.6 + rnd()), r * 0.05, -0.15, 0, 7); g.fill() }
  g.restore(); g.globalAlpha = 1
  if (ring) { g.strokeStyle = ring; for (const q of [1.5, 1.66, 1.8]) { g.globalAlpha = 0.75; g.lineWidth = r * 0.07; g.beginPath(); g.ellipse(x, y, r * q, r * q * 0.26, -0.3, -0.35, P + 0.35); g.stroke() } g.globalAlpha = 1 }
}
const oct = (g, x, y, w, h) => { const q = Math.min(w, h) * 0.24; g.moveTo(x - w / 2 + q, y - h / 2); g.lineTo(x + w / 2 - q, y - h / 2); g.lineTo(x + w / 2, y - h / 2 + q); g.lineTo(x + w / 2, y + h / 2); g.lineTo(x - w / 2, y + h / 2); g.lineTo(x - w / 2, y - h / 2 + q); g.closePath() }
/** 안으로 이어지는 여덟모 통로와 옆 벽 판 */
function hall(g, F, o) {
  for (let i = 0; i < 150; i++) { const x = Math.floor(rnd() * 16) * 128, y = Math.floor(rnd() * 9) * 128, w = 128 * (1 + (i % 2)), h = 128 * (1 + (i % 3 === 0)); g.globalAlpha = 0.35; g.fillStyle = [o.wall[0], o.stone, o.wall[2]][i % 3]; g.fillRect(x + 4, y + 4, w - 8, h - 8); g.globalAlpha = 0.5; g.fillStyle = o.edge; g.fillRect(x + 4, y + 4, w - 8, 3); if (i % 4 === 0) for (let j = 0; j < 5; j++) g.fillRect(x + 20, y + 30 + j * 14, 60, 5) } g.globalAlpha = 1
  o.depth.forEach((c, i) => {
    const w = [1240, 940, 660][i], h = [1080, 860, 640][i], y = F - h / 2 + 24
    g.fillStyle = o.wall[2]; g.beginPath(); oct(g, W / 2, y, w + 60, h + 60); g.fill()
    g.strokeStyle = o.edge; g.lineWidth = 7; g.stroke()
    g.fillStyle = c; g.beginPath(); oct(g, W / 2, y, w, h); g.fill()
    if (o.strip) for (const s of [-1, 1]) lamp(g, W / 2 + s * (w / 2 - 30) - 7, y - h * 0.18, 14, h * 0.42, o.strip, 0.7 - i * 0.15)
  })
  // 관과 전선
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = W / 2 + s * (690 + i * 66); g.strokeStyle = [o.stone, o.wall[2], o.edge, o.wall[2]][i]; g.lineWidth = 34 - i * 5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 300 + i * 90); g.lineTo(x + s * 60, 380 + i * 90); g.lineTo(x + s * 60, F); g.stroke(); g.fillStyle = o.wall[0]; for (let y = 90; y < F; y += 220) g.fillRect(x + (y > 340 + i * 90 ? s * 60 : 0) - 24, y, 48, 20) }
}
/** 큰 창. 살과 테두리만 그리고 밖은 우주다 */
function view(g, F, o) {
  space(g, o.neb, o.planet)
  o.outside?.(g, F)
  g.fillStyle = o.wall[2]; g.beginPath(); g.rect(0, 0, W, H); oct(g, W / 2, 500, 1560, 880); g.fill('evenodd')
  g.strokeStyle = o.stone; g.lineWidth = 46; g.beginPath(); oct(g, W / 2, 500, 1540, 860); g.stroke(); g.strokeStyle = o.edge; g.lineWidth = 7; g.beginPath(); oct(g, W / 2, 500, 1500, 820); g.stroke()
  for (const x of o.bars ?? [560, 1488]) { g.fillStyle = o.stone; g.fillRect(x - 24, 70, 48, 860); g.fillStyle = o.edge; g.fillRect(x - 24, 70, 7, 860); g.fillStyle = o.wall[2]; for (let y = 120; y < 900; y += 100) g.fillRect(x - 5, y, 10, 10) }
  g.fillStyle = o.wall[1]; g.fillRect(0, F - 90, W, 90); g.fillStyle = o.edge; g.fillRect(0, F - 92, W, 6)
}
const crate = (g, x, y, s, c, e) => { g.fillStyle = c; g.beginPath(); g.roundRect(x - s / 2, y - s, s, s, 7); g.fill(); g.strokeStyle = '#0a0d14'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#0a0d1470'; g.fillRect(x - s * 0.36, y - s * 0.8, s * 0.72, s * 0.5); g.fillStyle = e; g.fillRect(x - s * 0.4, y - s * 0.16, s * 0.3, s * 0.06) }
const screen = (g, x, y, w, h, c) => { glow(g, x + w / 2, y + h / 2, w * 1.1, c, 0.6); g.fillStyle = '#0a0e18'; g.fillRect(x - 9, y - 9, w + 18, h + 18); g.fillStyle = '#0c1c30'; g.fillRect(x, y, w, h); g.strokeStyle = c; g.lineWidth = 4; const t = (rnd() * 3) | 0; if (t === 0) { g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(x + (i / 10) * w, y + h * (0.25 + rnd() * 0.5)); g.stroke() } else if (t === 1) { g.fillStyle = c; for (let i = 0; i < 6; i++) g.fillRect(x + w * 0.1, y + h * (0.12 + i * 0.14), w * (0.2 + rnd() * 0.6), h * 0.06) } else { g.beginPath(); g.arc(x + w / 2, y + h / 2, h * 0.32, 0, 7); g.moveTo(x + w / 2 - h * 0.4, y + h / 2); g.lineTo(x + w / 2 + h * 0.4, y + h / 2); g.stroke() } }

export const WALLS = {
  // 폐품 창고
  coward: { wall: ['#16343c', '#1f4a50', '#0a171c'], stone: '#35626a', edge: '#7ab0b0', depth: ['#17363e', '#2a5a62', '#4f9a98'], strip: '#8af4ff', glow: '#8ae8e0', frame: hall,
    props(g, F) { const c = ['#4a6a78', '#8a7a4a', '#6a4a44', '#2f4a5a']; for (let i = 0; i < 26; i++) crate(g, 600 + rnd() * 850, F - rnd() * 120 - Math.abs(rnd() - 0.5) * 100, 70 + rnd() * 80, c[i % 4], i % 3 ? '#ffd24a' : '#5af0ff'); for (const [x, l] of [[720, 260], [900, 160], [1260, 210], [1370, 330]]) { g.strokeStyle = '#0a1014'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 26, l / 2, x, l); g.stroke(); lamp(g, x - 34, l, 68, 20, '#c8fff4', 0.9) } } },
  // 밀수꾼의 뒷골목 술집
  bluffer: { wall: ['#2a1a44', '#432258', '#120a20'], stone: '#5a3a78', edge: '#c06ac0', depth: ['#2c1846', '#5a2264', '#a83a78'], strip: '#ff6ad0', glow: '#ff8a70', frame: hall,
    props(g, F) {
      g.lineWidth = 13; g.lineCap = 'round'
      const sign = (c, f) => { glow(g, ...f[0], 240, c, 0.75); for (const [w, k] of [[17, c], [6, '#fff']]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); f[1](); g.stroke() } }
      sign('#4ff0ff', [[720, 300], () => { g.ellipse(720, 300, 82, 28, -0.3, 0, 7); g.moveTo(764, 300); g.arc(720, 300, 46, 0, 7) }]); sign('#ff5ac0', [[1330, 250], () => { g.moveTo(1270, 190); g.lineTo(1390, 190); g.lineTo(1330, 262); g.closePath(); g.moveTo(1330, 262); g.lineTo(1330, 334); g.moveTo(1290, 334); g.lineTo(1370, 334) }]); sign('#ffe05a', [[1000, 150], () => { g.moveTo(1020, 90); g.lineTo(970, 160); g.lineTo(1030, 160); g.lineTo(985, 224) }])
      g.fillStyle = '#1a0e28'; g.fillRect(610, F - 210, 830, 30); g.fillRect(610, F - 360, 830, 18); for (let i = 0; i < 34; i++) { const x = 630 + i * 24, y = i % 2 ? F - 210 : F - 360, h = 46 + rnd() * 66, c = ['#5af0d8', '#ff7ab8', '#ffd05a', '#8a8aff'][(rnd() * 4) | 0]; glow(g, x, y - h / 2, 60, c, 0.35); g.fillStyle = c; g.beginPath(); g.roundRect(x - 9, y - h, 18, h, 6); g.fill(); g.fillRect(x - 4, y - h - 14, 8, 18) }
    } },
  // 격납고
  charger: { wall: ['#2a1a22', '#4a2228', '#14090e'], stone: '#6a3a40', edge: '#c86a58', depth: ['#3a1820', '#7a2426', '#d0502e'], strip: '#ff5a40', glow: '#ff5a34', frame: hall,
    props(g, F) {
      for (const [x, s] of [[770, 1], [1290, 1], [1030, 0.82]]) { g.save(); g.translate(x, F); g.scale(s, s); g.fillStyle = '#1c0d12'; g.beginPath(); g.roundRect(-105, -480, 210, 210, 26); g.roundRect(-52, -570, 104, 96, 20); g.roundRect(-172, -490, 78, 250, 24); g.roundRect(94, -490, 78, 250, 24); g.roundRect(-92, -280, 72, 280, 14); g.roundRect(20, -280, 72, 280, 14); g.fill(); g.strokeStyle = '#8a3430'; g.lineWidth = 6; g.stroke(); lamp(g, -32, -532, 64, 13, '#ff4a3a', 1); g.fillStyle = '#ff8a4a'; g.fillRect(-18, -420, 36, 36); g.restore() }
      for (let i = 0; i < 22; i++) { g.fillStyle = i % 2 ? '#e0a030' : '#1a1216'; g.beginPath(); g.moveTo(560 + i * 44, F); g.lineTo(604 + i * 44, F); g.lineTo(624 + i * 44, F - 34); g.lineTo(580 + i * 44, F - 34); g.fill() }
      for (const x of [700, 1350]) { glow(g, x, 130, 330, '#ff2a2a', 0.8); g.fillStyle = '#ff5a4a'; g.beginPath(); g.arc(x, 130, 34, P, 0); g.fill(); g.fillStyle = '#2a1016'; g.fillRect(x - 44, 130, 88, 18) }
    } },
  // 보안 구역의 유치장
  honest: { wall: ['#1a2c4c', '#24406a', '#0b1424'], stone: '#3a5a8a', edge: '#8ab8e8', depth: ['#1c3254', '#2c5284', '#5a94c8'], strip: '#a8e0ff', glow: '#8ad0ff', frame: hall,
    props(g, F) {
      for (const x of [760, 1290]) { g.fillStyle = '#0c182c'; g.fillRect(x - 112, F - 580, 224, 580); glow(g, x, F - 320, 280, '#3a90ff', 0.6); for (let i = 0; i < 7; i++) { g.fillStyle = '#6ac8ff'; g.fillRect(x - 100 + i * 32, F - 570, 9, 560); g.fillStyle = '#e8fbff'; g.fillRect(x - 98 + i * 32, F - 570, 4, 560) } g.strokeStyle = '#5a7aa8'; g.lineWidth = 16; g.strokeRect(x - 116, F - 584, 232, 584) }
      glow(g, 1024, 260, 240, '#ffd86a', 0.45); g.fillStyle = '#d8a83a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * P * 2 - P / 2, r = i % 2 ? 48 : 108; g.lineTo(1024 + Math.cos(a) * r, 250 + Math.sin(a) * r) } g.fill(); g.fillStyle = '#24406a'; g.beginPath(); g.arc(1024, 250, 34, 0, 7); g.fill()
      for (const x of [930, 1050]) screen(g, x, F - 250, 84, 60, '#8ae0ff')
    } },
  // 소행성 갱도
  rock: { wall: ['#3a3038', '#5a4440', '#181216'], stone: '#7a5a4c', edge: '#c89a6a', neb: ['#5a3a8a', '#2a4a8a'], glow: '#ffb84a',
    frame(g, F, o) {
      space(g, ['#4a3a8a', '#1a4a7a'], [1290, 300, 150, '#c8a888', '#3a2430'])
      for (let l = 0; l < 3; l++) { g.fillStyle = ['#46383e', '#33282e', '#201a20'][l]; g.beginPath(); g.rect(0, 0, W, H); const n = 26, rx = [470, 590, 730][l], ry = [430, 500, 570][l]; for (let i = 0; i <= n; i++) { const a = (i / n) * P * 2, q = 1 + (rnd() - 0.5) * 0.16; g[i ? 'lineTo' : 'moveTo'](W / 2 + Math.cos(a) * rx * q, 560 + Math.sin(a) * ry * q) } g.fill('evenodd') }
      for (let i = 0; i < 170; i++) { const a = rnd() * 7, r = 1.05 + rnd() * 0.8, x = W / 2 + Math.cos(a) * 730 * r, y = 560 + Math.sin(a) * 570 * r, s = 26 + rnd() * 74; g.globalAlpha = 0.5; g.fillStyle = [o.stone, o.wall[0], o.wall[2]][i % 3]; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * 0.2, y - s * 0.7); g.lineTo(x + s, y - s * 0.1); g.lineTo(x + s * 0.3, y + s * 0.6); g.fill() } g.globalAlpha = 1
      g.fillStyle = '#2c2226'; g.fillRect(0, F - 60, W, 60)
    },
    props(g, F) {
      for (const [x, y, s, a] of [[640, F, 170, -0.3], [730, F, 110, 0.15], [1430, F, 190, 0.25], [1330, F, 120, -0.2], [600, 330, 100, 2.4], [1470, 380, 110, -2.3]]) { glow(g, x, y - s * 0.4, s * 2.2, '#ffa83a', 0.55); for (const q of [-0.35, 0, 0.35]) { g.save(); g.translate(x, y); g.rotate(a + q); g.fillStyle = '#e8902a'; g.beginPath(); g.moveTo(-s * 0.15, 0); g.lineTo(-s * 0.12, -s * 0.8); g.lineTo(0, -s); g.lineTo(s * 0.13, -s * 0.74); g.lineTo(s * 0.13, 0); g.fill(); g.fillStyle = '#ffe49a'; g.beginPath(); g.moveTo(-s * 0.12, -s * 0.8); g.lineTo(0, -s); g.lineTo(-s * 0.02, 0); g.lineTo(-s * 0.12, 0); g.fill(); g.restore() } }
      g.fillStyle = '#4a4650'; for (const x of [560, 1488]) { g.fillRect(x - 26, 120, 52, F - 120); g.fillStyle = '#3a3640' } g.fillRect(540, 110, 970, 46); for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#e0a832' : '#1e1a20'; g.beginPath(); g.moveTo(540 + i * 48, 156); g.lineTo(588 + i * 48, 156); g.lineTo(608 + i * 48, 122); g.lineTo(560 + i * 48, 122); g.fill() }
      for (const x of [760, 1024, 1290]) lamp(g, x - 40, 156, 80, 20, '#ffeeb0', 0.8)
    } },
  // 환풍구 위의 저격 자리
  ambusher: { wall: ['#142a2c', '#1c4040', '#081214'], stone: '#2c5650', edge: '#5ac0a0', depth: ['#122a2a', '#184440', '#2c7a64'], glow: '#5affa0', frame: hall,
    props(g, F) {
      glow(g, 1024, 380, 420, '#6affb0', 0.6); g.fillStyle = '#0a1616'; g.beginPath(); g.arc(1024, 400, 290, 0, 7); g.fill(); g.strokeStyle = '#3a7a6a'; g.lineWidth = 24; g.stroke(); for (let i = 0; i < 6; i++) { g.save(); g.translate(1024, 400); g.rotate(i * P / 3 + 0.3); g.fillStyle = i % 2 ? '#3f8a76' : '#2c6456'; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-90, -150, -40, -262); g.lineTo(60, -250); g.quadraticCurveTo(20, -130, 14, 0); g.fill(); g.restore() } g.fillStyle = '#8af4c0'; g.beginPath(); g.arc(1024, 400, 34, 0, 7); g.fill()
      g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const a = i * P / 3 + 0.8; g.globalAlpha = 0.2; g.fillStyle = '#6affb0'; g.beginPath(); g.moveTo(1024, 400); g.lineTo(1024 + Math.cos(a) * 1200, 400 + Math.sin(a) * 1200); g.lineTo(1024 + Math.cos(a + 0.22) * 1200, 400 + Math.sin(a + 0.22) * 1200); g.fill() } g.restore()
      g.strokeStyle = '#ff3a44'; g.lineWidth = 4; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(560, F - 120); g.lineTo(1500, 220); g.moveTo(1480, F - 200); g.lineTo(600, 300); g.stroke(); g.globalAlpha = 1
    } },
  // 멋대로 켜지는 통신실
  fickle: { wall: ['#241a48', '#38246a', '#0e0a20'], stone: '#4a3a88', edge: '#a87aff', depth: ['#261a4c', '#3c2470', '#6a3aa0'], glow: '#ff5ae0', frame: hall,
    props(g, F) { const c = ['#ff4fc8', '#4ff0e8', '#ffe04a', '#6af07a', '#8a9aff']; for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const w = 118 + rnd() * 30, h = 84 + rnd() * 22; g.save(); g.translate(590 + i * 158 + rnd() * 20, F - 170 - r * 142 + rnd() * 16); g.rotate((rnd() - 0.5) * 0.14); screen(g, 0, 0, w, h, c[(r * 3 + i * 2) % 5]); g.restore() } for (let i = 0; i < 16; i++) { g.strokeStyle = c[i % 5]; g.lineWidth = 7; g.globalAlpha = 0.8; const x = 600 + rnd() * 850; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 60, 200, x - 80, 420 + rnd() * 200, x + (rnd() - 0.5) * 260, F); g.stroke() } g.globalAlpha = 1 } },
  // 찢겨 나간 선체
  avenger: { wall: ['#1c2234', '#2c3450', '#0a0c16'], stone: '#46506e', edge: '#8a9ac0', neb: ['#8a2a4a', '#2a3a8a', '#b04a3a'], glow: '#ff4a4a',
    frame(g, F, o) {
      space(g, o.neb, [800, 330, 190, '#e07a5a', '#4a1426'])
      for (let i = 0; i < 40; i++) { const x = 500 + rnd() * 1050, y = 120 + rnd() * 700, s = 10 + rnd() * 40; g.save(); g.translate(x, y); g.rotate(rnd() * 7); g.fillStyle = i % 2 ? '#3a4460' : '#6a7694'; g.fillRect(-s, -s * 0.3, s * 2, s * 0.6); g.restore() }
      g.fillStyle = o.wall[1]; g.beginPath(); g.rect(0, 0, W, H); const n = 34; for (let i = 0; i <= n; i++) { const a = (i / n) * P * 2, q = i % 2 ? 0.86 + rnd() * 0.1 : 1.05 + rnd() * 0.16; g[i ? 'lineTo' : 'moveTo'](W / 2 + Math.cos(a) * 610 * q, 470 + Math.sin(a) * 440 * q) } g.fill('evenodd'); g.strokeStyle = '#ff6a4a'; g.lineWidth = 9; g.stroke(); g.strokeStyle = o.edge; g.lineWidth = 4; g.stroke()
      for (let i = 0; i < 60; i++) { const x = (rnd() < 0.5 ? rnd() * 380 : W - rnd() * 380), y = Math.floor(rnd() * 9) * 120; g.globalAlpha = 0.45; g.fillStyle = i % 2 ? o.stone : o.wall[2]; g.fillRect(x, y + 4, 150, 112) } g.globalAlpha = 1; g.fillStyle = o.wall[2]; g.fillRect(0, F - 40, W, 40)
    },
    props(g, F) { for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = 1024 + s * (430 + rnd() * 110), y = 120 + rnd() * 300; g.strokeStyle = ['#e04a4a', '#4a5a8a', '#d8a83a'][i % 3]; g.lineWidth = 9; g.beginPath(); g.moveTo(x + s * 90, y - 90); g.quadraticCurveTo(x, y, x - s * 20, y + 140 + rnd() * 160); g.stroke(); if (i % 3 === 0) glow(g, x - s * 20, y + 220, 120, '#ffd86a', 0.7) } for (const x of [690, 1360]) { glow(g, x, F - 60, 330, '#ff2a34', 0.75); lamp(g, x - 30, F - 90, 60, 22, '#ff5a5a', 1) } } },
  // 복제실
  mimic: { wall: ['#33465a', '#4a647a', '#162230'], stone: '#6a889e', edge: '#c8e4f0', depth: ['#30485c', '#4e7890', '#94c8d8'], strip: '#e8fbff', glow: '#b8f0ff', frame: hall,
    props(g, F) { for (const [x, s] of [[1024, 0.8], [720, 1], [1330, 1], [880, 0.72], [1170, 0.72]]) { const w = 170 * s, h = 620 * s, y = F - 10; glow(g, x, y - h / 2, 330 * s, '#6ae8ff', 0.6); g.fillStyle = '#7adcf0'; g.globalAlpha = 0.75; g.beginPath(); g.roundRect(x - w / 2, y - h, w, h, 60 * s); g.fill(); g.globalAlpha = 1; g.fillStyle = '#2f6a86'; g.beginPath(); g.ellipse(x, y - h * 0.72, 30 * s, 38 * s, 0, 0, 7); g.fill(); g.beginPath(); g.roundRect(x - 50 * s, y - h * 0.65, 100 * s, 190 * s, 40 * s); g.roundRect(x - 40 * s, y - h * 0.38, 34 * s, 190 * s, 14 * s); g.roundRect(x + 6 * s, y - h * 0.38, 34 * s, 190 * s, 14 * s); g.fill(); g.fillStyle = '#e8ffff'; for (let i = 0; i < 9; i++) { g.globalAlpha = 0.7; g.beginPath(); g.arc(x + (rnd() - 0.5) * w * 0.7, y - rnd() * h * 0.9, 4 + rnd() * 6, 0, 7); g.fill() } g.globalAlpha = 1; g.fillRect(x - w * 0.38, y - h * 0.9, 10 * s, h * 0.75); g.fillStyle = '#22364a'; g.fillRect(x - w * 0.6, y - h - 24 * s, w * 1.2, 46 * s); g.fillRect(x - w * 0.6, y - 50 * s, w * 1.2, 60 * s); lamp(g, x - 26 * s, y - 34 * s, 52 * s, 14 * s, '#ff6a6a', 0.7) } } },
  // 함교
  ruler: { wall: ['#1c1c44', '#2a2a60', '#0a0a1e'], stone: '#40408a', edge: '#d8b04a', neb: ['#5a2aa0', '#2a4ac0', '#a03a8a'], planet: [1040, 330, 250, '#b87aff', '#22124a', '#f0c87a'], bars: [470, 1578], glow: '#a88aff', frame: view,
    outside(g) { for (const [x, y, s] of [[700, 210, 1], [600, 420, 0.7], [1430, 190, 0.85], [1500, 470, 0.6], [780, 560, 0.5]]) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#2a3052'; g.beginPath(); g.moveTo(-120, 0); g.lineTo(40, -30); g.lineTo(110, -16); g.lineTo(110, 22); g.lineTo(40, 30); g.fill(); g.fillStyle = '#6a78b0'; g.fillRect(20, -52, 50, 24); g.fillStyle = '#ffe49a'; for (let i = 0; i < 6; i++) g.fillRect(-50 + i * 24, -4, 10, 7); g.restore(); glow(g, x + 118 * s, y, 90 * s, '#5ad8ff', 0.9) } },
    props(g, F) {
      for (const s of [-1, 1]) { const x = 1024 + s * 390; g.fillStyle = '#6a1f34'; g.beginPath(); g.moveTo(x - 66, 60); g.lineTo(x + 66, 60); g.lineTo(x + 60, 520); g.lineTo(x, 460); g.lineTo(x - 60, 520); g.fill(); g.strokeStyle = '#e0b04a'; g.lineWidth = 7; g.stroke(); g.lineWidth = 9; g.beginPath(); g.arc(x, 220, 34, 0.8, P * 2 + P - 0.8); g.moveTo(x - 44, 268); g.lineTo(x - 20, 246); g.moveTo(x + 44, 268); g.lineTo(x + 20, 246); g.stroke() }
      g.fillStyle = '#12123a'; g.beginPath(); g.moveTo(780, F); g.lineTo(840, F - 460); g.quadraticCurveTo(1024, F - 560, 1208, F - 460); g.lineTo(1268, F); g.fill(); g.strokeStyle = '#e0b04a'; g.lineWidth = 9; g.stroke()
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) screen(g, 1024 + s * (330 + i * 104) - 42, F - 170 + i * 8, 84, 58, i % 2 ? '#8a9aff' : '#5af0ff')
    } },
}
export function table() {
  const S = 1400, c = mk(S, S), g = c.getContext('2d'), m = S / 2
  g.fillStyle = '#1a2638'; g.fillRect(0, 0, S, S)
  for (let i = 0; i < 230; i++) { const s = 70, x = Math.floor(rnd() * 20) * s, y = Math.floor(rnd() * 20) * s, w = s * (1 + (i % 3)), h = s * (1 + (i % 2)); g.fillStyle = ['#223248', '#1c2a3e', '#2a3c54', '#182436'][i % 4]; g.fillRect(x + 3, y + 3, w - 6, h - 6); g.fillStyle = '#3f587440'; g.fillRect(x + 3, y + 3, w - 6, 3) }
  g.strokeStyle = '#2c6a86'; g.lineWidth = 4; for (let i = 0; i < 60; i++) { let x = Math.floor(rnd() * 40) * 35, y = Math.floor(rnd() * 40) * 35; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { const d = 35 * (1 + ((rnd() * 4) | 0)), q = (rnd() * 4) | 0; x += [d, -d, d, 0][q]; y += [d, d, 0, d][q]; g.lineTo(x, y) } g.stroke(); g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = '#4ab8d8'; g.fill() }
  const ring = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(m, m, r, 0, 7); g.stroke() }
  ring(m - 14, 28, '#55708c'); ring(m - 32, 6, '#7af0ff'); ring(m - 96, 88, '#0e1826'); ring(m - 144, 8, '#3aa8c8')
  for (let i = 0; i < 96; i++) { const a = (i / 96) * P * 2; g.save(); g.translate(m + Math.cos(a) * (m - 86), m + Math.sin(a) * (m - 86)); g.rotate(a); g.fillStyle = i % 8 === 0 ? '#7af0ff' : i % 2 ? '#2c6a86' : '#1c4258'; g.fillRect(i % 8 === 0 ? -30 : -14, -6, i % 8 === 0 ? 60 : 28, 12); g.restore() }
  glow(g, m, 260, 620, '#3a90b8', 0.45)
  return c
}
export function back() {
  const w = 500, h = 700, c = mk(w, h), g = c.getContext('2d'), x = w / 2, y = h / 2, cy = '#6af0ff'
  const k = g.createRadialGradient(x, y, 30, x, y, 420); k.addColorStop(0, '#2458a0'); k.addColorStop(1, '#08142e'); g.fillStyle = k; g.fillRect(0, 0, w, h)
  g.strokeStyle = '#2f6ab0'; g.lineWidth = 4; for (let j = -1; j < 13; j++) for (let i = -1; i < 9; i++) { const a = i * 62 + (j % 2) * 31, b = j * 54; g.beginPath(); for (let q = 0; q < 6; q++) g.lineTo(a + Math.cos(q * P / 3 + P / 6) * 34, b + Math.sin(q * P / 3 + P / 6) * 34); g.closePath(); g.stroke() }
  g.strokeStyle = '#0a1020'; g.lineWidth = 44; g.strokeRect(0, 0, w, h); g.strokeStyle = '#a8bcd0'; g.lineWidth = 12; g.strokeRect(34, 34, w - 68, h - 68); g.strokeStyle = cy; g.lineWidth = 4; g.strokeRect(54, 54, w - 108, h - 108)
  glow(g, x, y, 260, '#3ab8ff', 0.7); g.fillStyle = '#0a1a38'; g.beginPath(); g.arc(x, y, 128, 0, 7); g.fill(); g.strokeStyle = '#a8bcd0'; g.lineWidth = 12; g.stroke(); g.strokeStyle = cy; g.lineWidth = 9
  for (const a of [0.5, -0.5]) { g.beginPath(); g.ellipse(x, y, 176, 56, a, 0, 7); g.stroke() }
  g.fillStyle = '#e8b04a'; g.beginPath(); g.arc(x, y, 58, 0, 7); g.fill(); g.fillStyle = '#fff0b8'; g.beginPath(); g.arc(x - 18, y - 20, 20, 0, 7); g.fill()
  for (const [a, b] of [[x - 150, y - 90], [x + 150, y - 90], [x, 128], [x, h - 128]]) { glow(g, a, b, 70, cy, 0.8); g.fillStyle = '#e8ffff'; g.beginPath(); g.arc(a, b, 13, 0, 7); g.fill() }
  return c
}
