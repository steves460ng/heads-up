// 아포칼립스의 문양, 배경, 식탁, 카드 뒷면. 모래에 묻힌 도시와 황무지
import { P, W, H, box, cap, ell, flameAt, glow, mk, rnd, sub, tor, tube } from './kit.js'

const IRON = '#5a5856', STEEL = '#a8a8a4', RUST = '#a4532a'
function firebomb() {
  const g = '#4c8a34', d = '#2a5420'
  return [[
    cap([0, -1.0, 0], [0, 0.05, 0], 0.5, 0.5, { c: g }), cap([0, 0.2, 0], [0, 0.72, 0], 0.42, 0.17, { c: g, k: 0.12 }), cap([0, 0.7, 0], [0, 1.05, 0], 0.17, 0.17, { c: d, k: 0.03 }), tor(0, 1.0, 0, 0.17, 0.06, { c: g, k: 0.02 }), box(0, -0.45, 0.42, 0.33, 0.3, 0.1, 0.04, { c: '#e8d8a8', k: 0.01 }), tube([[0, -0.52, 0.53, 0.15], [0.04, -0.38, 0.53, 0.11], [-0.02, -0.2, 0.53, 0.02]], { op: 'paint', c: '#c8402a', k: 0.012 }), cap([-0.34, -0.9, 0.28], [-0.34, 0.1, 0.28], 0.04, 0.03, { op: 'paint', c: '#c8f09a', k: 0.02, e: 0.4 }),
    // 불붙은 헝겊
    tube([[0, 1.05, 0, 0.14], [0.1, 1.3, 0.05, 0.15], [0.36, 1.38, 0.1, 0.12], [0.5, 1.2, 0.14, 0.06]], { c: '#d8c8a4', k: 0.03 }),
    [[0, 0.62, 0.24], [0.2, 0.5, 0.18], [-0.18, 0.42, 0.17], [0.42, 0.36, 0.13]].map(([x, h, r], i) => tube([[0.14 + x * 0.6, 1.32, 0.02, r], [0.1 + x, 1.32 + h * 0.6, 0.04, r * 0.8], [0.2 + x * 1.1, 1.36 + h * 1.35, 0.02, 0.02]], { c: i % 2 ? '#ffd84a' : '#ff9a2e', k: 0.05, e: 0.9 })),
  ], [-0.95, -1.7, -0.7, 1.15, 2.4, 0.75]]
}
function fuel() {
  const o = '#d8862a', d = '#8a4c14'
  return [[
    box(0, -0.2, 0, 0.95, 1.05, 0.36, 0.16, { c: o }), box(-0.2, 0.86, 0, 0.55, 0.1, 0.24, 0.06, { c: o, k: 0.05 }), [[-0.62, 1.12], [0.24, 1.12]].map(([x, y]) => cap([x, 0.82, 0], [x, y, 0], 0.1, 0.1, { c: d, k: 0.03 })), cap([-0.62, 1.16, 0], [0.24, 1.16, 0], 0.11, 0.11, { c: d, k: 0.03 }), cap([0.6, 0.8, 0], [0.92, 1.24, 0], 0.2, 0.17, { c: IRON, k: 0.02 }), tor(0.76, 1.02, 0, 0.19, 0.05, { c: STEEL, k: 0.01, rot: [0, 0, -0.63] }), tube([[0.9, 1.22, 0, 0.12], [1.16, 1.5, 0, 0.1], [1.4, 1.42, 0, 0.09]], { c: STEEL, k: 0.02 }),
    // 눌러 만든 X자 무늬와 불꽃 표지
    [1, -1].map((s) => cap([-0.72, s * 0.75 - 0.2, 0.36], [0.72, -s * 0.75 - 0.2, 0.36], 0.075, 0.075, { c: d, k: 0.05 })), ell(0, -0.2, 0.38, 0.4, 0.4, 0.12, { c: '#2a1a10', k: 0.02 }), tube([[0, -0.42, 0.5, 0.17], [0.04, -0.2, 0.5, 0.14], [-0.02, 0.1, 0.5, 0.02]], { c: '#ffd84a', k: 0.02, e: 0.8 }), cap([0.12, -0.36, 0.5], [0.2, -0.08, 0.5], 0.1, 0.02, { c: '#ff9a2e', k: 0.04, e: 0.8 }), box(0, -1.2, 0, 1.0, 0.08, 0.4, 0.05, { c: d, k: 0.02 }), ell(0.62, -0.9, 0.32, 0.25, 0.2, 0.1, { op: 'paint', c: RUST, k: 0.12 }), ell(-0.6, 0.55, 0.32, 0.2, 0.2, 0.1, { op: 'paint', c: '#f8b85a', k: 0.12 }),
    tube([[1.42, 1.34, 0, 0.09], [1.44, 1.14, 0, 0.12], [1.44, 1.04, 0, 0.09]], { c: '#ffc23a', k: 0.02, e: 0.5 }),
  ], [-1.3, -1.6, -0.6, 1.75, 1.8, 0.75]]
}
function medkit() {
  const w = '#e4dcc4', r = '#c8302a', d = '#8a1c1c'
  return [[
    box(0, -0.3, 0, 1.15, 0.8, 0.42, 0.14, { c: r }), box(0, 0.12, 0, 1.18, 0.05, 0.45, 0.03, { c: d, k: 0.01 }), box(0.72, 0.12, 0.42, 0.13, 0.17, 0.07, 0.03, { c: STEEL, m: 1, k: 0.01 }), tube([[-0.42, 0.45, 0, 0.09], [-0.36, 0.84, 0, 0.09], [0.36, 0.84, 0, 0.09], [0.42, 0.45, 0, 0.09]], { c: IRON, k: 0.03 }),
    ell(0, -0.42, 0.4, 0.54, 0.52, 0.1, { c: w, k: 0.01 }), ell(0.15, -0.32, 0.5, 0.19, 0.18, 0.08, { c: '#ff5a4a', m: 1, k: 0.04, e: 0.4 }), cap([0.16, -0.4, 0.5], [0, -0.68, 0.5], 0.14, 0.04, { c: '#ff5a4a', m: 1, k: 0.05, e: 0.4 }), [[1.0, 0.3], [1.0, -0.95]].map(([x, y]) => box(x, y, 0.3, 0.2, 0.16, 0.18, 0.06, { c: d, m: 1, k: 0.02 })),
    // 풀린 붕대
    cap([-1.0, -1.15, 0.6], [-1.0, -0.8, 0.6], 0.3, 0.3, { c: w, k: 0.02 }), tor(-1.0, -0.6, 0.6, 0.17, 0.05, { c: '#b8ae94', k: 0.02 }), tube([[-0.8, -1.3, 0.7, 0.1], [-0.2, -1.42, 0.8, 0.1], [0.5, -1.28, 0.75, 0.1], [1.2, -1.45, 0.6, 0.06]], { c: w, k: 0.03 }), ell(0.5, 0.46, 0.3, 0.3, 0.1, 0.16, { op: 'paint', c: '#e8685a', k: 0.1 }),
  ], [-1.5, -1.75, -0.7, 1.5, 1.15, 1.15]]
}
function trap() {
  const b = '#5a7ea8', d = '#2c4668', T = (x, z, i, q) => cap([x, 0.0, z], [x * 0.82, 0.5, z * 0.72], 0.13, 0.012, { c: i % 2 ? STEEL : '#d0d8e0', k: 0.02 })
  return [[
    tor(0, -0.06, 0, 1.12, 0.12, { c: b }), Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * P * 2; return Math.abs(Math.cos(a)) > 0.95 ? [] : T(Math.cos(a) * 1.14, Math.sin(a) * 1.14, i) }), cap([-1.35, -0.08, 0], [1.35, -0.08, 0], 0.1, 0.1, { c: d, k: 0.03 }), cap([0, -0.12, -1.1], [0, -0.12, 1.1], 0.08, 0.08, { c: d, k: 0.03 }), cap([0, -0.05, 0], [0, 0.05, 0], 0.42, 0.38, { c: b, k: 0.02 }), tor(0, 0.06, 0, 0.3, 0.04, { c: '#e0b04a', k: 0.02 }), ell(0, 0.1, 0, 0.14, 0.05, 0.14, { c: '#ff5a3a', k: 0.01, e: 0.7 }), ell(1.34, 0, 0, 0.23, 0.17, 0.25, { c: d, m: 1, k: 0.03 }),
    Array.from({ length: 6 }, (_, i) => tor(0.2 + i * 0.24, -0.14 - i * 0.1, 1.3 + i * 0.1, 0.13, 0.045, { c: i % 2 ? STEEL : IRON, k: 0.01, rot: [i % 2 ? P / 2 : 0.2, 0, 0.3] })),
  ], [-1.75, -0.95, -1.4, 1.75, 0.7, 2.15]]
}
export const BEAST = {
  damage: { f: firebomb, bg: ['#a8b04a', '#3f5a1e', '#101a08'], key: '#fff2c0', fill: '#4a5a44', rim: '#ffc85a', rot: [0.1, 0.25, -0.24], y: -0.38, x: -0.05, z: 1.02, glow: [[330, 130, 250, '#ff8a2a', 0.75]] },
  resource: { f: fuel, bg: ['#ffc26a', '#8a5020', '#2a1408'], key: '#fff0cc', fill: '#5a4a5a', rim: '#ffe08a', rot: [0.12, -0.35, 0.05], y: -0.05, x: -0.1, z: 1.06, glow: [[230, 360, 230, '#ff9a2e', 0.5]] },
  heal: { f: medkit, bg: ['#f0a878', '#8a2a24', '#28090a'], key: '#fff4e0', fill: '#6a4a58', rim: '#ffd0a0', rot: [0.24, -0.36, 0.04], y: 0.25, z: 1.08, glow: [[250, 370, 230, '#ff5a4a', 0.4]] },
  disrupt: { f: trap, bg: ['#a8c4d4', '#3a5878', '#101a2a'], key: '#fff4e0', fill: '#3c5078', rim: '#ffd8a0', rot: [0.82, 0.3, 0.05], y: 0.15, z: 1.1, glow: [[250, 340, 200, '#ff8a5a', 0.4]] },
}

// ── 배경 ──
/** 모래바람 부는 하늘과 무너진 도시의 그림자 */
function waste(g, F, o) {
  const k = g.createLinearGradient(0, 0, 0, F); o.sky.forEach((c, i) => k.addColorStop(i / (o.sky.length - 1), c)); g.fillStyle = k; g.fillRect(0, 0, W, H)
  if (o.sun) { const [x, y, r, c] = o.sun; glow(g, x, y, r * 5, c, 0.7); g.fillStyle = '#fff2cc'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
  for (let i = 0; i < 40; i++) { g.globalAlpha = 0.14; g.fillStyle = i % 2 ? o.sky[0] : '#fff0d0'; g.beginPath(); g.ellipse(rnd() * W, rnd() * 620, 200 + rnd() * 330, 12 + rnd() * 34, -0.06, 0, 7); g.fill() } g.globalAlpha = 1
  for (let l = 0; l < 3; l++) { g.fillStyle = o.city[l]; for (let i = 0; i < 17; i++) { const x = i * 128 + rnd() * 60 - 30, w = 70 + rnd() * 90, h = [430, 330, 190][l] * (0.4 + rnd() * 0.75), y = F - 70 + l * 10; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 30, y - h); g.lineTo(x + w * 0.3, y - h - 40 * rnd()); g.lineTo(x + w * 0.5, y - h + 50 * rnd()); g.lineTo(x + w * 0.8, y - h - 20 * rnd()); g.lineTo(x + w, y - h + 70 * rnd()); g.lineTo(x + w, y); g.fill(); if (l) { g.save(); g.fillStyle = o.city[l - 1]; for (let j = 0; j < 12; j++) if (rnd() < 0.6) g.fillRect(x + 12 + (j % 3) * w * 0.28, y - h + 80 + Math.floor(j / 3) * 46, w * 0.13, 22); g.restore() } } }
  g.fillStyle = o.sand; g.beginPath(); g.moveTo(0, H); g.lineTo(0, F - 90); for (let i = 0; i <= 8; i++) g.quadraticCurveTo(i * 256 - 128, F - 90 - (i % 2 ? 50 : -14), i * 256, F - 76 + rnd() * 20); g.lineTo(W, H); g.fill()
}
/** 고철판을 이어 붙인 벽. 틈으로 빛이 샌다 */
function shack(g, F, o) {
  for (let i = 0; i < 90; i++) {
    const x = (i % 15) * 142 + rnd() * 34 - 20, y = Math.floor(i / 15) * 176 + rnd() * 30 - 20, w = 150 + rnd() * 60, h = 186 + rnd() * 30
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((rnd() - 0.5) * 0.08); const c = [o.wall[0], o.wall[1], o.stone, o.wall[2]][(rnd() * 4) | 0]; g.fillStyle = c; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#00000038'; if (i % 3) for (let q = -w / 2; q < w / 2; q += 20) g.fillRect(q, -h / 2, 8, h); g.globalAlpha = 0.4; g.fillStyle = o.edge; g.beginPath(); g.ellipse((rnd() - 0.5) * w * 0.6, (rnd() - 0.5) * h * 0.6, w * 0.2, h * 0.16, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#120c08'; g.lineWidth = 6; g.strokeRect(-w / 2, -h / 2, w, h); g.fillStyle = '#c8b8a0'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(a * (w / 2 - 14) - 4, b * (h / 2 - 14) - 4, 8, 8); g.restore()
  }
  if (o.hole) { const [x, y, w, h] = o.hole; g.save(); g.beginPath(); g.moveTo(x - w / 2, y + h / 2); g.lineTo(x - w * 0.46, y - h * 0.42); g.lineTo(x - w * 0.1, y - h / 2); g.lineTo(x + w * 0.44, y - h * 0.45); g.lineTo(x + w / 2, y + h / 2); g.closePath(); g.clip(); waste(g, F, o); g.restore(); g.strokeStyle = '#1a100a'; g.lineWidth = 26; g.stroke(); g.strokeStyle = o.edge; g.lineWidth = 6; g.stroke() }
  for (const x of [540, 1508]) { g.fillStyle = '#241810'; g.fillRect(x - 40, 0, 80, F); g.fillStyle = o.edge; g.globalAlpha = 0.5; g.fillRect(x + (x < W / 2 ? 28 : -40), 0, 12, F); g.globalAlpha = 1; for (let y = 60; y < F; y += 150) { g.fillStyle = '#4a4440'; g.fillRect(x - 50, y, 100, 24) } }
  g.fillStyle = '#1c130d'; g.fillRect(0, F - 36, W, 40)
}
const SKY = { sky: ['#8a5a4a', '#d08a4c', '#f4c878'], city: ['#c08a5a', '#8a5a40', '#54362a'], sand: '#a87040' }
const drum = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x - s * 0.36, y - s, s * 0.72, s, 8); g.fill(); g.strokeStyle = '#160e0a'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#00000050'; g.fillRect(x - s * 0.36, y - s * 0.7, s * 0.72, 8); g.fillRect(x - s * 0.36, y - s * 0.34, s * 0.72, 8); g.fillStyle = '#ffffff28'; g.fillRect(x - s * 0.26, y - s * 0.95, s * 0.1, s * 0.9) }
const tyre = (g, x, y, r) => { g.strokeStyle = '#1c1a1a'; g.lineWidth = r * 0.5; g.beginPath(); g.arc(x, y, r * 0.75, 0, 7); g.stroke(); g.strokeStyle = '#48423e'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r * 0.96, 0, 7); g.arc(x, y, r * 0.5, 0, 7); g.stroke() }
const bulb = (g, x, l, c = '#ffd88a') => { g.strokeStyle = '#120c08'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 16, l / 2, x, l); g.stroke(); glow(g, x, l + 16, 200, c, 0.85); g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(x, l + 16, 17, 0, 7); g.fill() }

export const WALLS = {
  // 지하 하수도의 은신처
  coward: { wall: ['#3a4238', '#4e5a48', '#181c16'], stone: '#5a5a48', edge: '#a89858', depth: ['#2c3a30', '#4a5a3c', '#8a8a4a'], glow: '#e8c85a',
    props(g, F) {
      for (const x of [730, 1320]) { g.fillStyle = '#5a5248'; g.fillRect(x - 100, 280, 200, 60); g.fillStyle = '#12160f'; g.beginPath(); g.arc(x, 420, 104, 0, 7); g.fill(); g.strokeStyle = '#7a6a50'; g.lineWidth = 26; g.stroke(); g.fillStyle = '#6a9a5a'; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(x - 50, 500); g.lineTo(x + 50, 500); g.lineTo(x + 66, F); g.lineTo(x - 66, F); g.fill(); g.globalAlpha = 1 }
      for (let i = 0; i < 34; i++) { const x = 650 + rnd() * 760, s = 40 + rnd() * 70, y = F - rnd() * 60; if (i % 3) drum(g, x, y, s, ['#b04a34', '#8a8a80', '#4a7a6a', '#c89a3a'][i % 4]); else { g.fillStyle = '#7a5a38'; g.fillRect(x - s / 2, y - s * 0.8, s, s * 0.8); g.strokeStyle = '#1a120a'; g.lineWidth = 4; g.strokeRect(x - s / 2, y - s * 0.8, s, s * 0.8) } }
      for (const [x, y] of [[880, F - 60], [1180, F - 70], [1024, F - 40]]) flameAt(g, x, y, 24, '#ff9a2a', '#ffe08a')
      for (let i = 0; i < 5; i++) { const x = 760 + i * 130, y = 640 + (i % 2) * 70; for (const s of [-1, 1]) { g.fillStyle = '#ffe85a'; g.beginPath(); g.arc(x + s * 9, y, 5, 0, 7); g.fill() } }
    } },
  // 약장수의 마차
  bluffer: { wall: ['#4a2c44', '#6a3c4c', '#1e1018'], stone: '#8a5040', edge: '#e0a84a', ...SKY, hole: [1024, 420, 620, 520], glow: '#ffc070', frame: shack,
    props(g, F) {
      for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#c84a3a' : '#e8d8b0'; g.beginPath(); g.moveTo(600 + i * 95, 0); g.lineTo(695 + i * 95, 0); g.lineTo(695 + i * 95, 130); g.arc(647 + i * 95, 130, 47, 0, P); g.fill() }
      for (const y of [F - 330, F - 170]) { g.fillStyle = '#3a2216'; g.fillRect(600, y, 850, 22); for (let i = 0; i < 26; i++) { const x = 625 + i * 32, h = 50 + rnd() * 56, c = ['#5ae07a', '#e25ac0', '#4ac0e8', '#e8d04a', '#c8443a'][(rnd() * 5) | 0]; if (y < F - 200 && x > 760 && x < 1290) continue; glow(g, x, y - h / 2, 56, c, 0.45); g.fillStyle = c; g.beginPath(); g.roundRect(x - 12, y - h, 24, h, 9); g.fill(); g.fillRect(x - 6, y - h - 12, 12, 14); g.fillStyle = '#c8a070'; g.fillRect(x - 6, y - h - 20, 12, 10) } }
      bulb(g, 740, 220); bulb(g, 1310, 250)
    } },
  // 폭주족의 투기장
  charger: { sky: ['#3a1420', '#a83a24', '#ff9a3a'], city: ['#8a3424', '#54201c', '#2a1014'], sand: '#5a2c1c', sun: [1024, 420, 120, '#ff7a2a'], glow: '#ff7a2c', frame: waste, wall: ['#3a1420', '#5a2420', '#1a0a0c'], stone: '#6a3428', edge: '#e08a4a',
    props(g, F) {
      // 철창 원형 경기장
      g.strokeStyle = '#1c1010'; g.lineWidth = 12; for (let i = 0; i <= 12; i++) { const x = 500 + i * 88; g.beginPath(); g.moveTo(x, F); g.quadraticCurveTo(x + (1024 - x) * 0.1, 300, 1024 + (x - 1024) * 0.3, 20); g.stroke() } g.lineWidth = 8; for (const [y, r] of [[700, 530], [480, 470], [270, 340], [110, 230]]) { g.beginPath(); g.ellipse(1024, y, r, r * 0.12, 0, 0, P); g.stroke() }
      for (let i = 0; i < 40; i++) { const x = 480 + i * 27 + rnd() * 12, y = F - 30 - rnd() * 40; g.fillStyle = ['#180a0c', '#2c1212', '#3e1a14'][i % 3]; g.beginPath(); g.arc(x, y - 66, 17, 0, 7); g.fill(); g.beginPath(); g.roundRect(x - 24, y - 52, 48, 110, 16); g.fill(); if (i % 4 === 0) { g.lineWidth = 9; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(x + 14, y - 40); g.lineTo(x + 26, y - 130); g.stroke() } if (i % 5 === 0) { g.beginPath(); g.moveTo(x - 6, y - 80); g.lineTo(x + 2, y - 112); g.lineTo(x + 10, y - 78); g.fill() } }
      for (const x of [650, 1400]) { drum(g, x, F, 170, '#6a3a24'); flameAt(g, x, F - 160, 110, '#ff5a1c', '#ffb43c') } for (const [x, y, r] of [[560, F - 40, 56], [1490, F - 40, 60], [1490, F - 130, 50]]) tyre(g, x, y, r)
    } },
  // 군 검문소
  honest: { sky: ['#5a6a70', '#a0a08a', '#e8d8a0'], city: ['#94947e', '#66685a', '#3e4238'], sand: '#8a7a54', sun: [1300, 260, 56, '#fff0b0'], glow: '#f0e0a0', frame: waste, wall: ['#4a5440', '#66704e', '#1c2018'], stone: '#7a7a58', edge: '#c8c08a',
    props(g, F) {
      // 망루와 깃발
      g.strokeStyle = '#33321f'; g.lineWidth = 18; for (const x of [660, 830]) { g.beginPath(); g.moveTo(x, F); g.lineTo(x + (745 - x) * 0.25, 330); g.stroke() } g.lineWidth = 9; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(668, F - i * 120); g.lineTo(822, F - 120 - i * 120); g.moveTo(822, F - i * 120); g.lineTo(668, F - 120 - i * 120); g.stroke() } g.fillStyle = '#4a4a30'; g.fillRect(620, 250, 250, 110); g.fillStyle = '#2c2c1c'; g.beginPath(); g.moveTo(590, 170); g.lineTo(745, 100); g.lineTo(900, 170); g.fill(); g.fillRect(630, 160, 14, 100); g.fillRect(846, 160, 14, 100); glow(g, 745, 220, 200, '#fff0b0', 0.7)
      g.fillStyle = '#3a3826'; g.fillRect(1330, 170, 16, F - 170); g.fillStyle = '#5a7040'; g.beginPath(); g.moveTo(1346, 180); g.quadraticCurveTo(1420, 150, 1510, 196); g.lineTo(1490, 250); g.lineTo(1514, 310); g.quadraticCurveTo(1420, 270, 1346, 310); g.fill(); g.fillStyle = '#e8d890'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * P * 2 - P / 2, r = i % 2 ? 16 : 38; g.lineTo(1424 + Math.cos(a) * r, 234 + Math.sin(a) * r) } g.fill()
      for (let r = 0; r < 4; r++) for (let i = 0; i < 16 - r; i++) { g.fillStyle = ['#a89a6c', '#94875c', '#bcae80'][(i + r) % 3]; g.beginPath(); g.ellipse(560 + r * 32 + i * 64, F - 10 - r * 40, 42, 25, 0, 0, 7); g.fill(); g.strokeStyle = '#4a4228'; g.lineWidth = 4; g.stroke() }
      g.strokeStyle = '#2a2820'; g.lineWidth = 5; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(620 + i * 50, F - 176, 34, 26, 0, 0, 7); g.stroke() }
    } },
  // 지하 방공호의 문
  rock: { wall: ['#4a4c44', '#62645a', '#1c1d1a'], stone: '#76766a', edge: '#e0c040', depth: ['#3e403a', '#54564c', '#6a6a56'], glow: '#f0d860',
    props(g, F) {
      const x = 1024, y = 540; g.fillStyle = '#2a2b28'; g.beginPath(); g.arc(x, y, 420, 0, 7); g.fill(); for (let i = 0; i < 40; i++) { const a = (i / 40) * P * 2; g.strokeStyle = i % 2 ? '#e0b82e' : '#1a1a18'; g.lineWidth = 40; g.beginPath(); g.arc(x, y, 398, a, a + P / 20); g.stroke() } g.fillStyle = '#7a7c72'; g.beginPath(); g.arc(x, y, 370, 0, 7); g.fill(); g.strokeStyle = '#3a3b36'; g.lineWidth = 14; g.stroke(); g.fillStyle = '#5c5e54'; g.beginPath(); g.arc(x, y, 270, 0, 7); g.fill(); g.stroke(); for (let i = 0; i < 12; i++) { const a = i * P / 6; g.fillStyle = '#a8a898'; g.beginPath(); g.arc(x + Math.cos(a) * 320, y + Math.sin(a) * 320, 22, 0, 7); g.fill(); g.stroke() }
      g.strokeStyle = '#c0a040'; g.lineWidth = 24; g.beginPath(); g.arc(x, y, 130, 0, 7); g.stroke(); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(i * P / 3) * 190, y + Math.sin(i * P / 3) * 190); g.stroke() }
      for (const q of [650, 1400]) { glow(g, q, 170, 260, '#ffd84a', 0.8); g.fillStyle = '#ffe88a'; g.fillRect(q - 40, 160, 80, 22) }
    } },
  // 모래 폭풍 속
  ambusher: { sky: ['#a86a44', '#d89a5c', '#f0c888'], city: ['#d09a62', '#b07a4c', '#7a5036'], sand: '#c08a50', sun: [1180, 300, 70, '#fff0c0'], glow: '#ffd890', frame: waste, wall: ['#a86a44', '#c08a50', '#5a3422'], stone: '#a8744a', edge: '#ffe0a0',
    props(g, F) {
      // 반쯤 묻힌 비행기와 뼈
      g.save(); g.translate(780, F - 60); g.rotate(-0.4); g.fillStyle = '#7a6a5c'; g.beginPath(); g.moveTo(-60, 60); g.lineTo(-90, -470); g.quadraticCurveTo(0, -600, 90, -470); g.lineTo(120, 60); g.fill(); g.fillStyle = '#54443a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(20, -400 + i * 72, 17, 0, 7); g.fill() } g.fillStyle = '#8a4a34'; g.beginPath(); g.moveTo(70, -470); g.lineTo(230, -600); g.lineTo(250, -540); g.lineTo(100, -350); g.fill(); g.restore()
      g.strokeStyle = '#f0e2c4'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.lineWidth = 22 - i * 2; g.beginPath(); g.moveTo(1220 + i * 48, F); g.quadraticCurveTo(1190 + i * 50, F - 330 + i * 34, 1330 + i * 40, F - 360 + i * 44); g.stroke() }
      for (let i = 0; i < 70; i++) { g.globalAlpha = 0.13 + rnd() * 0.12; g.fillStyle = i % 3 ? '#ffe0a8' : '#a86a3c'; g.beginPath(); g.ellipse(rnd() * W, 200 + rnd() * 760, 160 + rnd() * 380, 8 + rnd() * 34, -0.12, 0, 7); g.fill() } g.globalAlpha = 1
      g.fillStyle = '#c08a50'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, F - 60); g.quadraticCurveTo(700, F - 190, 1100, F - 40); g.quadraticCurveTo(1500, F - 140, W, F - 60); g.lineTo(W, H); g.fill()
    } },
  // 오염된 늪
  fickle: { sky: ['#2c3a3c', '#5a7a4a', '#c8d86a'], city: ['#6a8a4a', '#445c38', '#28382a'], sand: '#3a4a2a', sun: [880, 280, 74, '#d8ff7a'], glow: '#b8f05a', frame: waste, wall: ['#2c3a3c', '#4a6a40', '#121a12'], stone: '#5a7a4a', edge: '#c8f07a',
    props(g, F) {
      const k = g.createLinearGradient(0, F - 150, 0, F); k.addColorStop(0, '#a8e84a'); k.addColorStop(1, '#3f7a2a'); g.fillStyle = k; g.beginPath(); g.ellipse(1024, F, 640, 130, 0, 0, 7); g.fill(); glow(g, 1024, F - 40, 640, '#a8ff4a', 0.5)
      for (const [x, y, s, a] of [[690, F - 40, 210, -0.2], [1390, F - 30, 230, 0.25], [1260, F - 60, 150, -0.3], [840, F - 70, 130, 0.4]]) { g.save(); g.translate(x, y); g.rotate(a); drum(g, 0, 0, s, '#d8b02e'); g.fillStyle = '#1c1a10'; g.beginPath(); g.arc(0, -s * 0.52, s * 0.15, 0, 7); g.fill(); g.fillStyle = '#c8ff5a'; g.beginPath(); g.moveTo(-s * 0.2, -s); g.quadraticCurveTo(-s * 0.26, -s * 0.5, -s * 0.12, -s * 0.44); g.quadraticCurveTo(0, -s * 0.8, s * 0.16, -s); g.fill(); g.restore() }
      for (const [x, s] of [[600, 1], [1470, -1], [760, 0.7]]) { g.strokeStyle = '#1c2418'; g.lineCap = 'round'; const br = (x, y, a, l, w) => { if (w < 4) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); br(X, Y, a - 0.4 - rnd() * 0.3, l * 0.72, w * 0.62); br(X, Y, a + 0.35 + rnd() * 0.3, l * 0.7, w * 0.6) }; br(x, F - 30, -P / 2 + s * 0.15, 230, 46) }
      for (let i = 0; i < 30; i++) { const x = 560 + rnd() * 930, y = F - 30 - rnd() * 420 * rnd(), r = 6 + rnd() * 22; g.globalAlpha = 0.8; g.strokeStyle = '#e8ffb0'; g.lineWidth = 4; g.fillStyle = '#a8f05a70'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke() } g.globalAlpha = 1
    } },
  // 용접공의 작업장
  avenger: { wall: ['#33343e', '#474a56', '#14141a'], stone: '#5a4a44', edge: '#a85a34', glow: '#ff9a4a', ...{ sky: ['#1a2036', '#3a3c54', '#8a5a4a'], city: ['#4a4252', '#2c2a38', '#181822'], sand: '#2a2428' }, hole: [1024, 380, 460, 420], frame: shack,
    props(g, F) {
      for (const [x, y] of [[730, 420], [1330, 520]]) { glow(g, x, y, 340, '#8ad8ff', 0.9); glow(g, x, y, 130, '#ffffff', 1); g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const a = rnd() * P * 1.2 - 0.1, r = 40 + rnd() * 260; g.strokeStyle = i % 3 ? '#ffb84a' : '#fff4c8'; g.lineWidth = 3 + rnd() * 4; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r + r * 0.12); g.stroke() } }
      for (let i = 0; i < 6; i++) { const x = 620 + i * 160; g.strokeStyle = '#2a2422'; g.lineWidth = 5; for (let y = 0; y < 150 + (i % 3) * 60; y += 24) { g.beginPath(); g.ellipse(x, y + 12, (y / 24) % 2 ? 8 : 4, 14, 0, 0, 7); g.stroke() } g.lineWidth = 12; g.beginPath(); g.arc(x, 180 + (i % 3) * 60, 22, -P / 2, P); g.stroke() }
      g.fillStyle = '#3a2c26'; g.fillRect(560, F - 210, 340, 30); g.fillRect(1160, F - 210, 340, 30); for (const x of [580, 870, 1180, 1470]) g.fillRect(x - 12, F - 190, 24, 190); for (let i = 0; i < 12; i++) { const x = (i < 6 ? 580 : 1180) + (i % 6) * 54; g.fillStyle = [RUST, '#7a8088', '#c89a3a', '#4a7a6a'][i % 4]; g.fillRect(x, F - 210 - 30 - rnd() * 70, 34, 100); } drum(g, 960, F, 150, '#4a7a6a'); drum(g, 1080, F, 130, '#a8442e')
    } },
  // 유령 놀이공원의 거울 집
  mimic: { wall: ['#2c2a44', '#403a5c', '#12101e'], stone: '#5a4a74', edge: '#b0a0d8', depth: ['#262440', '#3a3a60', '#5a6a94'], glow: '#a0e0ff',
    props(g, F) {
      for (const [x, y, w, h, a] of [[740, F - 40, 190, 600, -0.06], [1310, F - 40, 200, 640, 0.07], [930, F - 20, 150, 500, 0.04], [1130, F - 20, 150, 470, -0.05], [1024, F - 200, 130, 560, 0]]) { g.save(); g.translate(x, y); g.rotate(a); glow(g, 0, -h / 2, h * 0.5, '#8ad8ff', 0.45); g.fillStyle = '#c89a4a'; g.beginPath(); g.ellipse(0, -h / 2, w / 2 + 20, h / 2 + 20, 0, 0, 7); g.fill(); const k = g.createLinearGradient(-w / 2, -h, w / 2, 0); k.addColorStop(0, '#d8f4ff'); k.addColorStop(0.5, '#6aa0bc'); k.addColorStop(1, '#2c4a68'); g.fillStyle = k; g.beginPath(); g.ellipse(0, -h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#2a2440'; g.beginPath(); g.arc(0, -h * 0.58, w * 0.17, 0, 7); g.roundRect(-w * 0.27, -h * 0.5, w * 0.54, h * 0.5, 26); g.fill(); g.fillStyle = '#ff4a4a'; g.beginPath(); g.arc(-w * 0.06, -h * 0.585, 5, 0, 7); g.arc(w * 0.06, -h * 0.585, 5, 0, 7); g.fill(); g.strokeStyle = '#eefaff'; g.lineWidth = 4; const p = [(rnd() - 0.5) * w * 0.4, -h * 0.4 - rnd() * h * 0.3]; for (let i = 0; i < 9; i++) { const b = i * 0.7 + rnd() * 0.4; g.beginPath(); g.moveTo(...p); g.lineTo(p[0] + Math.cos(b) * 90, p[1] + Math.sin(b) * 90); g.lineTo(p[0] + Math.cos(b + 0.2) * h, p[1] + Math.sin(b + 0.2) * h); g.stroke() } g.restore(); g.restore() }
      for (let i = 0; i < 15; i++) { const x = 590 + i * 62, y = 60 + Math.sin((i / 14) * P) * 80; glow(g, x, y, 60, ['#ffd86a', '#ff6a9a', '#6ae0ff'][i % 3], 0.9); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill() }
    } },
  // 고철 왕좌
  ruler: { sky: ['#3a1c34', '#9a3c3c', '#f0a050'], city: ['#8a4038', '#5a2830', '#30161e'], sand: '#6a3424', sun: [1024, 470, 210, '#ffb84a'], glow: '#ff9a4a', frame: waste, wall: ['#3a1c34', '#6a2c30', '#1c0c14'], stone: '#8a4a34', edge: '#e8a85a',
    props(g, F) {
      const gear = (x, y, r, c, n = 14) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * P * 2, q = i % 4 < 2 ? r : r * 0.84; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } g.fill(); g.strokeStyle = '#2a120c'; g.lineWidth = 7; g.stroke(); g.fillStyle = '#2a1410'; g.beginPath(); g.arc(x, y, r * 0.5, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = r * 0.13; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - Math.cos(i * P / 3) * r * 0.6, y - Math.sin(i * P / 3) * r * 0.6); g.lineTo(x + Math.cos(i * P / 3) * r * 0.6, y + Math.sin(i * P / 3) * r * 0.6); g.stroke() } }
      gear(1024, 330, 250, '#9a5230', 18); gear(770, 520, 150, '#7a3e28'); gear(1290, 500, 170, '#b0683a'); gear(690, 760, 110, '#a85c34'); gear(1390, 760, 120, '#7a3e28')
      g.fillStyle = '#4a2420'; g.beginPath(); g.moveTo(800, F); g.lineTo(840, 520); g.lineTo(900, 440); g.lineTo(1148, 440); g.lineTo(1208, 520); g.lineTo(1248, F); g.fill(); g.strokeStyle = '#c87a44'; g.lineWidth = 8; g.stroke()
      for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, y = F - 30 - i * 34; g.strokeStyle = i % 3 ? '#8a8a88' : '#b0683a'; g.lineCap = 'round'; g.lineWidth = 18; g.beginPath(); g.moveTo(1024 + s * 190, y); g.lineTo(1024 + s * (320 + rnd() * 110), y - 90 - rnd() * 60); g.stroke() }
      for (const x of [600, 1450]) { g.fillStyle = '#7a1f24'; g.beginPath(); g.moveTo(x - 62, 90); g.lineTo(x + 62, 90); g.lineTo(x + 50, 520); g.lineTo(x + 14, 470); g.lineTo(x - 22, 540); g.lineTo(x - 60, 480); g.fill(); gear(x, 250, 46, '#e0a04a', 10); drum(g, x, F, 160, '#5a2c20'); flameAt(g, x, F - 150, 96, '#ff6a1c', '#ffc84a') }
    } },
}
export function table() {
  const S = 1400, c = mk(S, S), g = c.getContext('2d'), m = S / 2
  g.fillStyle = '#4a3424'; g.fillRect(0, 0, S, S)
  for (let i = 0; i < 64; i++) { const x = (i % 8) * 180 + rnd() * 50 - 40, y = Math.floor(i / 8) * 180 + rnd() * 50 - 40, w = 190 + rnd() * 70, h = 190 + rnd() * 50; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((rnd() - 0.5) * 0.12); g.fillStyle = ['#6a4630', '#5a4a40', '#7a4e30', '#4e4440', '#64503a'][(rnd() * 5) | 0]; g.fillRect(-w / 2, -h / 2, w, h); g.globalAlpha = 0.5; g.fillStyle = '#94522a'; g.beginPath(); g.ellipse((rnd() - 0.5) * w * 0.7, (rnd() - 0.5) * h * 0.7, w * 0.24, h * 0.16, rnd() * 3, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#1e140e'; g.lineWidth = 7; g.strokeRect(-w / 2, -h / 2, w, h); g.fillStyle = '#b8a488'; for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(-w / 2 + 18 + (j % 4) * (w - 36) / 3, (j < 4 ? -1 : 1) * (h / 2 - 18), 7, 0, 7); g.fill() } g.restore() }
  const ring = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(m, m, r, 0, 7); g.stroke() }
  ring(m - 34, 90, '#26201c'); for (let i = 0; i < 80; i++) { const a = (i / 80) * P * 2; g.save(); g.translate(m + Math.cos(a) * (m - 34), m + Math.sin(a) * (m - 34)); g.rotate(a); g.fillStyle = '#48403a'; g.fillRect(-36, -7, 72, 15); g.restore() } ring(m - 88, 12, '#c87a3a'); ring(m - 104, 5, '#1e140e')
  glow(g, m, 260, 620, '#d08a4a', 0.42)
  return c
}
export function back() {
  const w = 500, h = 700, c = mk(w, h), g = c.getContext('2d'), x = w / 2, y = h / 2
  const k = g.createRadialGradient(x, y, 30, x, y, 420); k.addColorStop(0, '#a85a2c'); k.addColorStop(1, '#341a10'); g.fillStyle = k; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 26; i++) { g.globalAlpha = 0.35; g.fillStyle = i % 2 ? '#d88a44' : '#28140c'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 70, 14 + rnd() * 50, rnd() * 3, 0, 7); g.fill() } g.globalAlpha = 1
  g.save(); g.beginPath(); g.rect(20, 20, w - 40, 60); g.rect(20, h - 80, w - 40, 60); g.clip(); for (let i = -2; i < 16; i++) for (const q of [20, h - 80]) { g.fillStyle = i % 2 ? '#e0b030' : '#1c1612'; g.beginPath(); g.moveTo(i * 40, q + 60); g.lineTo(i * 40 + 40, q + 60); g.lineTo(i * 40 + 80, q); g.lineTo(i * 40 + 40, q); g.fill() } g.restore()
  g.strokeStyle = '#1a100a'; g.lineWidth = 44; g.strokeRect(0, 0, w, h); g.strokeStyle = '#a89a88'; g.lineWidth = 10; g.strokeRect(30, 30, w - 60, h - 60); g.fillStyle = '#e0d0b0'; for (const a of [52, w - 52]) for (const b of [112, h - 112, y]) { g.beginPath(); g.arc(a, b, 11, 0, 7); g.fill() }
  g.fillStyle = '#3a2018'; g.beginPath(); for (let i = 0; i < 48; i++) { const a = (i / 48) * P * 2, r = i % 4 < 2 ? 182 : 150; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) } g.fill(); g.strokeStyle = '#d8a05a'; g.lineWidth = 10; g.stroke()
  // 두개골과 엇갈린 스패너
  for (const s of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(s * 0.8); g.strokeStyle = '#a8a8a4'; g.lineWidth = 24; g.beginPath(); g.moveTo(0, -112); g.lineTo(0, 112); g.stroke(); for (const q of [-1, 1]) { g.lineWidth = 20; g.beginPath(); g.arc(0, q * 124, 21, q * P / 2 + 0.7, q * P / 2 + P * 2 - 0.7); g.stroke() } g.restore() }
  g.fillStyle = '#f0e4c8'; g.beginPath(); g.arc(x, y - 14, 74, 0, 7); g.fill(); g.beginPath(); g.roundRect(x - 40, y + 30, 80, 56, 12); g.fill(); g.fillStyle = '#28140c'; g.beginPath(); g.ellipse(x - 28, y - 8, 21, 25, 0.2, 0, 7); g.ellipse(x + 28, y - 8, 21, 25, -0.2, 0, 7); g.fill(); g.beginPath(); g.moveTo(x, y + 16); g.lineTo(x - 11, y + 38); g.lineTo(x + 11, y + 38); g.fill(); g.fillRect(x - 15, y + 58, 6, 28); g.fillRect(x + 9, y + 58, 6, 28)
  return c
}
