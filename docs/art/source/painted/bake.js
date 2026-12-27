import * as THREE from 'three'
import { mesh } from '/src/stage/sculpt.ts'
import { paintMaterial, inkMaterial } from '/src/stage/materials.ts'
import { createStage } from '/src/stage/stage.ts'
import { H, P, W, arch, brush, glow, mk, rnd, save, stones } from './kit.js'

// ?theme=sf. 고르지 않으면 판타지
const want = new URLSearchParams(location.search), theme = want.get('theme') ?? 'fantasy'
want.delete('theme')
const art = await import(`./${theme}.js`)
const { painted } = await import(`/src/themes/${theme}/painted/index.ts`)

const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
function beast(id) {
  const o = art.BEAST[id], W = 500, H = 700
  R.setSize(W, H, false); R.setClearColor(0, 0)
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 40)
  cam.position.set(0, 0, 9)
  const u = Object.fromEntries(Object.entries({ key: o.key, fill: o.fill, rim: o.rim, fire: '#000' }).map(([k, v]) => [k, { value: new THREE.Color(v) }]))
  Object.assign(u, { heat: { value: 0 }, hit: { value: 0 }, fade: { value: 0 }, t: { value: 0 } })
  const [parts, bd] = o.f(), data = mesh(parts, bd, 0.026), g = new THREE.BufferGeometry()
  for (const [name, size] of [['position', 3], ['normal', 3], ['color', 3], ['ex', 2]]) g.setAttribute(name, new THREE.BufferAttribute(data[name], size))
  g.setIndex(new THREE.BufferAttribute(data.index, 1))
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
  for (const v of o.glow ?? []) glow(x, ...v)
  const p = brush(c, [24, 12, 6, 3.4], 0.42), q = p.getContext('2d')
  const v = q.createLinearGradient(0, 0, 0, H)
  v.addColorStop(0, 'rgba(8,5,6,.62)'); v.addColorStop(0.3, 'rgba(8,5,6,0)'); v.addColorStop(0.75, 'rgba(8,5,6,0)'); v.addColorStop(1, 'rgba(8,5,6,.5)')
  q.fillStyle = v; q.fillRect(0, 0, W, H)
  const s = mk(360, 504); s.getContext('2d').drawImage(p, 0, 0, 360, 504)
  save(s, `suit-${id}.webp`)
}

// ── 배경 ──
function wall(o) {
  const c = mk(W, H), g = c.getContext('2d'), F = 1010 // 바닥
  let k = g.createLinearGradient(0, 0, 0, H)
  k.addColorStop(0, o.wall[0]); k.addColorStop(0.6, o.wall[1]); k.addColorStop(1, o.wall[2])
  g.fillStyle = k; g.fillRect(0, 0, W, H)
  if (o.frame) o.frame(g, F, o)
  else stones(g, [o.wall[0], o.stone, o.wall[2]], 1500, 0, F)
  // 뒤로 겹친 아치 세 겹: 멀수록 밝다
  if (!o.open && !o.frame) o.depth.forEach((col, i) => {
    g.fillStyle = col; g.beginPath()
    const w = [760, 560, 380][i], h = [900, 720, 560][i]
    for (const x of [-1, 0, 1]) arch(g, W / 2 + x * [900, 830, 760][i], F, w, h, o.pointed)
    g.fill()
    g.strokeStyle = o.edge; g.globalAlpha = 0.5 - i * 0.12; g.lineWidth = 14 - i * 4; g.stroke(); g.globalAlpha = 1
  })
  glow(g, W / 2, F - 260, 560, o.glow, 0.85)
  o.props(g, F)
  // 앞기둥
  for (const x of o.frame ? [] : [560, 1488]) {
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
const shrink = (c, w, h) => { const o = mk(w, h); o.getContext('2d').drawImage(c, 0, 0, w, h); return o }
// ── 초상: 3D 인물을 배경 앞에 세워 찍는다. 3D를 쓰지 않는 곳에 쓴다 ──
async function portraits(ids) {
  const cv = mk(900, 900)
  cv.style.cssText = 'width:900px;height:900px;position:fixed;left:0;top:0'
  document.body.append(cv)
  const { kit, close } = await painted.openStage()
  const s = createStage(cv, kit)
  s.awake(false)
  s.frame({ top: 0, bottom: 837 })
  for (const id of ids) {
    await s.cast(id)
    await new Promise((r) => setTimeout(r, 600)) // 배경 그림을 읽는 동안
    s.advance(1.4)
    const o = mk(320, 320)
    o.getContext('2d').drawImage(cv, 200, 110, 500, 500, 0, 0, 320, 320) // 얼굴 둘레만
    save(o, `face-${id}.webp`, 0.84)
  }
  s.dispose(); close()
}
// ?suits, ?walls=rock,mimic, ?table, ?faces=rock 처럼 고르면 그것만 굽는다
const pick = (key, all) => (!want.size ? all : want.has(key) ? want.get(key)?.split(',').filter(Boolean).concat(want.get(key) ? [] : all) : [])
for (const id of pick('suits', Object.keys(art.BEAST))) beast(id)
for (const id of pick('walls', Object.keys(art.WALLS))) save(wall(art.WALLS[id]), `bg-${id}.webp`, 0.8)
if (!want.size || want.has('table')) {
  save(shrink(brush(art.table(), [26, 12, 6], 0.35), 1024, 1024), 'table.webp', 0.82)
  save(shrink(brush(art.back(), [9, 5], 0.5), 300, 420), 'back.webp')
}
await portraits(pick('faces', Object.keys(art.WALLS)))
window.done = true
