// 3D 무대: 인물의 관절, 움직임, 불꽃, 배경. 화면 문구와 규칙은 모른다.
import * as THREE from 'three'
import { paintMaterial, inkMaterial } from './sculpt.js'
import { CAST } from './cast.js'

const P = Math.PI
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const C = (h) => new THREE.Color(h)
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const TABLE = -1.42

/** 인물마다 다른 빛 */
const MOOD = {
  coward: { key: '#ffd9a0', fill: '#3f5a5c', rim: '#ff9d3c', fire: '#ffb52e' },
  charger: { key: '#ffc79a', fill: '#4c4a5e', rim: '#ff5a2a', fire: '#ff4a1c' },
  ruler: { key: '#dfe6ff', fill: '#454a78', rim: '#46e89a', fire: '#3fe88a' },
}

// 채널: 머리(h) 몸(t) 오른손(r 자유로운 손) 왼손(l 카드를 든 손) 표정
const BASE = {
  hx: 0, hy: 0, hz: 0, hf: 0, tx: 0.04, ty: 0, tz: 0, by: 0, bz: 0,
  rx: -0.82, ry: -1.24, rz: 1.12, ra: -P / 2, rb: P, rc: -0.35, fist: 0,
  lx: 0.86, ly: -0.72, lz: 1.12, la: P - 0.25, lb: 0, lc: 0.15,
  jaw: 0, bh: 0, ba: 0, lid: 0.12, ex: 0, ey: -0.05, fan: 1, held: 1, ear: 0, fire: 0,
}
const UP = { ra: P, rb: 0, rc: 0 } // 손가락이 위, 손바닥이 앞
// 성격이 몸에 드러나게 인물마다 자세와 동작을 따로 둔다. [초, 채널, 빠르기]
const ACT = {
  coward: {
    k: 95, idle: { hx: 0.06, hz: 0.05, by: -0.12, tx: 0.1, bh: 0.03, ba: 0.25, lid: 0.05 },
    think: [[0, { ex: -0.7, hy: -0.35, lid: 0.02, bh: 0.07, ba: 0.4 }], [0.45, { ex: 0.7, hy: 0.35 }], [0.9, { rx: -0.3, ry: -0.35, rz: 1.2, ...UP, rb: 1.2, rc: 0.4, ex: 0.1, hy: 0.1, hx: 0.12, jaw: 0.12 }]],
    burn: [[0, { by: -0.3, hx: 0.3, lid: 0.75, rx: -0.5, ry: -0.7, rz: 1.3 }], [0.35, { by: 0.06, hx: -0.12, lid: 0, jaw: 0.35, rx: -1.15, ry: 0.15, rz: 1.0, ...UP, bh: 0.1, fire: 1 }], [1.2, {}]],
    notice: [[0, { by: 0.1, hx: -0.1, lid: -0.1, bh: 0.14, ba: 0.2, jaw: 0.4, ear: 0.3, hf: 0.15 }], [0.5, { rx: -0.35, ry: -0.25, rz: 1.75, ra: -P / 2 + 0.1, rb: P, rc: 0, fist: 2, hy: -0.12 }], [1.7, {}]],
    hit: [[0, { hx: -0.5, hz: 0.35, tx: -0.35, by: 0.05, bz: -0.35, lid: 0.85, jaw: 0.5, ear: 0.5, rx: -1.5, ry: -0.2, rz: 0.7, ...UP }], [0.4, { hx: 0.3, by: -0.35, lid: 0.6, ear: 0.4 }], [1.1, {}]],
    win: [[0, { by: 0.15, jaw: 0.5, bh: 0.12, lid: 0, rx: -1.2, ry: 0.7, rz: 0.7, ...UP }], [0.25, { by: -0.05, hz: 0.25 }], [0.5, { by: 0.17, hz: -0.25 }], [0.75, { by: -0.05, hz: 0.25 }], [1, { by: 0.15 }], [1.4, {}]],
    fall: [[0, { hx: -0.55, tx: -0.45, bz: -0.4, lid: 0.9, jaw: 0.5, rx: -1.4, ry: 0.3, rz: 0.5, ...UP, held: 0 }], [0.55, { hx: 0.7, hz: 0.5, tx: 0.55, by: -0.95, bz: 0, lid: 1, jaw: 0.3, ear: 0.6, rx: -0.9, ry: -1.3, rz: 1.4, lx: 0.9, ly: -1.28, lz: 1.4, la: -P / 2, lb: P, lc: 0.4 }]],
  },
  charger: {
    k: 60, idle: { tx: 0.1, hx: -0.15, bh: -0.03, ba: -0.3, lid: 0.02, rx: -1.05, ry: -1.2, rz: 1.35, fist: 1, lx: 1.08, ly: -0.72, lz: 1.3 },
    think: [[0, { hz: 0.2, hx: 0.08, ba: -0.1, ex: 0.5, jaw: 0.08 }], [0.6, { rx: -0.42, ry: -0.42, rz: 1.35, ...UP, rb: 1.1, rc: 0.35, fist: 1, hz: -0.16, ex: -0.4 }]],
    burn: [[0, { rx: -1.3, ry: 0.85, rz: 0.75, ...UP, fist: 1, tx: -0.14, hx: -0.2, jaw: 0.2 }], [0.42, { rx: -0.95, ry: -1.2, rz: 1.5, fist: 1, tx: 0.3, hx: -0.18, jaw: 0.55, ba: -0.6, bh: -0.05, fire: 1, slam: 1 }], [1.35, {}]],
    notice: [[0, { bz: 0.35, tx: 0.32, hx: -0.22, jaw: 0.4, ba: -0.65, lid: 0, hf: 0.1, rx: -0.45, ry: -0.35, rz: 2.0, ra: -P / 2 + 0.1, fist: 2, rc: 0 }], [1.6, {}]],
    hit: [[0, { hx: -0.32, hy: 0.4, tx: -0.2, ty: 0.2, bz: -0.25, lid: 0.8, jaw: 0.35 }], [0.4, { hx: 0.16, hy: -0.1, tx: 0.25, ba: -0.7, lid: 0.3, jaw: 0.45 }], [1.1, {}]],
    win: [[0, { rx: -1.35, ry: 1.0, rz: 0.4, ...UP, fist: 1, tx: -0.15, hx: -0.4, jaw: 0.75, lid: 0.6 }], [0.7, { hz: 0.12, ry: 1.12 }], [1.0, { hz: -0.12, ry: 0.95 }], [1.5, {}]],
    fall: [[0, { hx: -0.45, tx: -0.35, bz: -0.35, jaw: 0.5, lid: 0.6, held: 0 }], [0.75, { hx: 0.65, hy: 0.35, tx: 0.7, by: -0.75, bz: 0.1, lid: 1, jaw: 0.25, rx: -1.35, ry: -1.25, rz: 1.5, fist: 0, lx: 1.35, ly: -1.25, lz: 1.5, la: -P / 2, lb: P, lc: 0.3, slam: 1 }]],
  },
  ruler: {
    k: 26, idle: { hx: 0.05, hz: -0.05, tx: 0, by: 0.05, ry: -1.2 },
    think: [[0, { hz: 0.18, hy: 0.12, rx: -0.38, ry: -0.42, rz: 1.1, ...UP, rb: 1.3, rc: 0.4 }], [0.8, { hz: 0.1, hx: 0.1 }]],
    burn: [[0, { rx: -0.95, ry: -0.75, rz: 1.45, ra: -P / 2, rb: 0, rc: 0, hx: 0.2 }], [0.5, { rx: -1.05, ry: 0.1, rz: 1.4, ra: -P / 2 - 0.35, rb: 0, rc: 0, hx: -0.12, jaw: 0.22, by: 0.2, fire: 1 }], [1.5, {}]],
    notice: [[0, { hx: 0.22, hf: 0.2, hz: 0 }], [0.55, { rx: -0.35, ry: -0.2, rz: 1.75, ra: -P / 2 + 0.15, rb: P, rc: 0, fist: 2, jaw: 0.2, hx: 0.12 }], [1.8, {}]],
    hit: [[0, { hx: -0.42, hz: -0.3, tx: -0.22, bz: -0.3, jaw: 0.5, rx: -1.3, ry: -0.3, rz: 0.8 }], [0.5, { hx: 0.2, jaw: 0.1 }], [1.2, {}]],
    win: [[0, { hx: -0.25, by: 0.28, jaw: 0.4, rx: -1.25, ry: 0.45, rz: 0.8, ra: P + 0.3, rb: 0, rc: 0.3 }], [0.9, { jaw: 0.1 }], [1.5, {}]],
    fall: [[0, { hx: -0.5, by: 0.3, jaw: 0.5, held: 0, rx: -1.2, ry: 0.5, rz: 0.7, ...UP }], [1.1, { hx: 0.6, hz: 0.3, tx: 0.45, by: -0.95, jaw: 0.35, rx: -0.8, ry: -1.25, rz: 1.5, lx: 0.8, ly: -1.25, lz: 1.5, la: -P / 2, lb: P }]],
  },
}
const SHOW = [[0, { ly: -0.45, lz: 1.3 }], [0.25, { ly: -1.22, lz: 1.75, la: -P / 2, lb: P, held: 0 }], [1.1, { ly: -1.24, lz: 1.3, held: 0, la: -P / 2, lb: P }]]

const FLAME = `
uniform float t,amt,seed;uniform vec3 a,b;varying vec2 u;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=u;float y=p.y/max(amt,.001);
  float w=n(vec2(p.x*3.2+seed,p.y*2.4-t*1.7))*.6+n(vec2(p.x*8.+seed,p.y*5.-t*3.1))*.4;
  float x=(p.x-.5)*2.;x+=(w-.5)*(.25+1.1*p.y);
  float tongue=.8+.2*sin(p.x*13.+seed+w*3.);
  float f=(1.12-x*x*1.35)*tongue-y*.95+(w-.5)*.9;
  f*=smoothstep(0.,.22,p.y)*smoothstep(1.,.8,p.y);
  float o=smoothstep(.04,.13,f),m=smoothstep(.27,.34,f),c=smoothstep(.52,.6,f);
  vec3 col=mix(a*.62,a,m);col=mix(col,b,c);
  gl_FragColor=vec4(col,o*(.5+.5*m)*smoothstep(0.,.05,amt));
  #include <colorspace_fragment>
}`

export function createStage(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  R.setPixelRatio(Math.min(devicePixelRatio, 2))
  const scene = new THREE.Scene()
  scene.background = C('#0b0f12')
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
  const tex = new THREE.TextureLoader()
  const load = (f) => { const x = tex.load(f); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x }

  const u = { key: { value: C('#fff') }, fill: { value: C('#445') }, rim: { value: C('#f80') }, fire: { value: C('#f80') }, heat: { value: 0 }, hit: { value: 0 }, fade: { value: 0 }, t: { value: 0 } }
  const paint = paintMaterial(u), ink = inkMaterial({ ink: { value: 0.0058 } })

  const back = new THREE.Mesh(new THREE.PlaneGeometry(26 * 1.8, 14.6 * 1.5), new THREE.MeshBasicMaterial({ color: '#fff' }))
  back.position.set(0, 2.6, -6)
  scene.add(back)
  const table = new THREE.Mesh(new THREE.CircleGeometry(5.6, 72), new THREE.MeshBasicMaterial({ map: load('art/table.webp') }))
  table.rotation.x = -P / 2
  table.position.set(0, TABLE, 4.7)
  scene.add(table)
  const rimM = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.09, 8, 96), new THREE.MeshBasicMaterial({ color: '#5b3d1f' }))
  rimM.rotation.x = -P / 2
  rimM.position.copy(table.position)
  scene.add(rimM)
  const shC = document.createElement('canvas')
  shC.width = shC.height = 128
  const sg = shC.getContext('2d'), gr = sg.createRadialGradient(64, 64, 4, 64, 64, 62)
  gr.addColorStop(0, 'rgba(6,4,6,.85)'); gr.addColorStop(0.55, 'rgba(6,4,6,.5)'); gr.addColorStop(1, 'rgba(6,4,6,0)')
  sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shC), transparent: true, depthWrite: false }))
  shadow.rotation.x = -P / 2
  shadow.position.set(0, TABLE + 0.01, 0.9)
  scene.add(shadow)

  // 불꽃
  const flames = []
  const flame = (x, y, z, w, h, seed, who, order = 1) => {
    const U = { t: u.t, amt: { value: 0 }, seed: { value: seed }, a: { value: C('#f60') }, b: { value: C('#ffe9a8') } }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, fragmentShader: FLAME,
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    }))
    m.geometry.translate(0, h / 2, 0)
    m.position.set(x, y, z)
    m.renderOrder = order
    scene.add(m)
    const f = { m, U, who, v: 0, base: m.position.clone() }
    flames.push(f)
    return f
  }
  ;[[-1.75, 3.9], [1.75, 4.1], [-0.7, 4.7], [0.8, 4.6]].forEach(([x, h], i) => flame(x, TABLE - 0.1, -1.0 - i * 0.12, 2.1, h, i * 7.3, 'foe'))
  for (const [x, i] of [[-1.5, 0], [0.1, 1], [1.6, 2]]) flame(x, TABLE, 4.1 + i * 0.05, 2.3, 1.9, 20 + i * 5, 'me', 2)
  const palm = flame(0, 0, 0, 0.95, 1.35, 3.1, 'palm', 3)

  // 불티
  const N = 90, sp = new Float32Array(N * 3), sd = []
  for (let i = 0; i < N; i++) sd.push([Math.random(), Math.random(), Math.random(), 0.3 + Math.random()])
  const eg = new THREE.BufferGeometry()
  eg.setAttribute('position', new THREE.BufferAttribute(sp, 3))
  const em = new THREE.PointsMaterial({ color: '#ffb04a', size: 0.045, transparent: true, opacity: 0.9, depthWrite: false })
  const embers = new THREE.Points(eg, em)
  scene.add(embers)

  const cardBack = load('art/back.webp')
  const rigs = {}
  function build(id) {
    if (rigs[id]) return rigs[id]
    const c = CAST[id](), root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), jaw = new THREE.Group()
    const part = (g, to) => {
      const m = new THREE.Mesh(g, paint), o = new THREE.Mesh(g, ink)
      const w = new THREE.Group()
      w.add(m, o); to.add(w)
      return w
    }
    // 몸은 허리(식탁 아래)에서 돈다
    body.position.set(...c.torsoAt)
    body.position.y -= 1.4
    part(c.torso(), body).position.y = 1.4
    head.position.set(c.neck[0], c.neck[1] + 1.4, c.neck[2])
    part(c.head(), head)
    jaw.position.set(...c.jawAt)
    part(c.jaw(), jaw)
    head.add(jaw)
    body.add(head)
    root.add(body)
    const flat = (g, col, e = 0) => {
      const n = g.attributes.position.count, k = C(col)
      g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [k.r, k.g, k.b]).flat(), 3))
      g.setAttribute('ex', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [e, 1]).flat(), 2))
      return g
    }
    const eyes = [], lids = [], brows = []
    for (const s of [-1, 1]) {
      const eye = new THREE.Group()
      eye.position.set(c.eyeAt[0] * s, c.eyeAt[1], c.eyeAt[2])
      eye.add(new THREE.Mesh(flat(new THREE.SphereGeometry(c.eyeR, 24, 18), c.eye.white, c.eye.e ?? 0.22), paint))
      const pt = (r, col, e) => {
        const a = Math.asin(Math.min(1, r / c.eyeR))
        const g = flat(new THREE.SphereGeometry(c.eyeR * 1.012, 20, 8, 0, P * 2, 0, a), col, e)
        g.rotateX(P / 2)
        return new THREE.Mesh(g, paint)
      }
      if (c.eye.irisR) eye.add(pt(c.eye.irisR, c.eye.iris, c.eye.e ?? 0.1))
      if (c.eye.pupil) { const q = pt(c.eye.pupil, '#0a0605', 0.4); q.scale.setScalar(1.012); eye.add(q) }
      head.add(eye); eyes.push(eye)
      if (c.lid) {
        const g = flat(new THREE.SphereGeometry(c.eyeR * 1.07, 24, 12, 0, P * 2, 0, P / 2), c.lid)
        const l = new THREE.Mesh(g, paint)
        l.position.copy(eye.position); head.add(l); lids.push(l)
      }
      if (c.brow) {
        const g = flat(new THREE.CapsuleGeometry(c.brow.r, c.brow.w * 1.5, 6, 12), c.brow.c)
        g.rotateZ(P / 2)
        const b = new THREE.Mesh(g, paint)
        b.position.set(c.brow.at[0] * s, c.brow.at[1], c.brow.at[2])
        b.userData = { s, y: c.brow.at[1] }
        head.add(b); brows.push(b)
      }
    }
    const arms = [-1, 1].map((s) => {
      const up = part(c.upper(c.len[0]), root), lo = part(c.fore(c.len[1]), root)
      const hands = (s < 0 ? [0, 1, 2] : [0, 1]).map((f) => part(c.hand(f), root))
      if (s > 0) for (const h of hands) h.scale.x = -1
      return { s, up, lo, hands, sh: V(c.shoulder[0] * s, c.shoulder[1] + 1.4, c.shoulder[2]) }
    })
    const held = new THREE.Group()
    ;[-1, 1].forEach((s) => {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.86), new THREE.MeshBasicMaterial({ map: cardBack, side: THREE.DoubleSide }))
      g.geometry.translate(0, 0.42, 0)
      g.userData.s = s
      g.position.z = s * 0.012
      held.add(g)
    })
    root.add(held)
    root.visible = false
    scene.add(root)
    return (rigs[id] = { id, c, root, body, head, jaw, eyes, lids, brows, arms, held })
  }

  let cur = null, act = null, pose = { ...BASE }, vel = {}, heat = 0, heatV = 0, mine = 0, mineKick = 0, shake = 0, look = [0, 0], blink = 2, kick = 0, fallen = false, intro = 0
  for (const k in BASE) vel[k] = 0

  function show(id) {
    const r = build(id)
    for (const k in rigs) rigs[k].root.visible = false
    r.root.visible = true
    cur = r; act = null; fallen = false; heat = 0
    pose = { ...BASE, ...ACT[id].idle }
    for (const k in vel) vel[k] = 0
    const m = MOOD[id]
    for (const k of ['key', 'fill', 'rim', 'fire']) u[k].value.set(m[k])
    back.material.map = bg[id] ??= wide(load(`art/bg-${id}.webp`))
    back.material.needsUpdate = true
    for (const f of flames) f.U.a.value.set(f.who === 'me' ? '#ff8420' : m.fire)
    em.color.set(m.fire)
    u.fade.value = 0
  }
  const bg = {}
  // 아주 넓은 화면에서는 그림 바깥을 거울처럼 이어 붙인다
  function wide(x) { x.wrapS = x.wrapT = THREE.MirroredRepeatWrapping; x.repeat.set(1.8, 1.5); x.offset.set(-0.4, -0.25); return x }
  function play(name) {
    if (!cur) return
    if (name === 'idle') { act = null; fallen = false; return }
    act = { name, t: 0, keys: name === 'show' ? SHOW : ACT[cur.id][name], i: -1, tgt: {} }
    fallen = name === 'fall'
    if (name === 'hit' || name === 'fall') { u.hit.value = 1; shake = 0.16 }
    if (still) { act.t = 0.6 }
  }

  let region = [0, 1], side = 0, sideT = 0
  const size = V(0, 0, 0)
  /** 화면의 [위, 아래] px 사이에 인물이 들어오게 카메라를 맞춘다 */
  function frame(top, bottom, side = 0) { region = [top, bottom]; sideT = side; resize() }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    size.set(w, h, 0)
    R.setSize(w, h, false)
    cam.aspect = w / h
  }
  function camera(t) {
    const w = size.x, h = size.y, rh = Math.max(80, region[1] - region[0])
    const D = 10.5 - intro * 1.2
    const H = Math.max(4.15, (5.3 * rh) / w) - intro * 0.55 // 인물이 차지할 높이(폭이 좁으면 더 멀리)
    const full = (H * h) / rh
    cam.fov = (2 * Math.atan(full / 2 / D) * 180) / P
    const mid = 0.42 + intro * 0.2
    const sx = still ? 0 : Math.sin(t * 0.3) * 0.12 + look[0] * 0.35, sy = 1.35 + (still ? 0 : look[1] * 0.12)
    cam.position.set(sx + (Math.random() - 0.5) * shake, sy + (Math.random() - 0.5) * shake, D)
    cam.lookAt(0, mid, 0)
    side += (sideT - side) * (still ? 1 : 0.06)
    cam.setViewOffset(w, h, -side * w, h / 2 - (region[0] + region[1]) / 2, w, h)
    cam.updateProjectionMatrix()
  }

  const q = new THREE.Quaternion(), dn = V(0, -1, 0), S = V(0, 0, 0), H = V(0, 0, 0), E = V(0, 0, 0), A = V(0, 0, 0), B = V(0, 0, 0)
  function arm(a, hx, hy, hz, ra, rb, rc, fist) {
    const [l1, l2] = cur.c.len
    S.copy(a.sh).applyMatrix4(cur.body.matrix)
    H.set(hx, hy, hz)
    A.subVectors(H, S)
    let d = A.length()
    const mx = (l1 + l2) * 0.995
    if (d > mx) { H.copy(S).addScaledVector(A.normalize(), mx); d = mx; A.multiplyScalar(d) }
    A.divideScalar(d)
    const x = (d * d + l1 * l1 - l2 * l2) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x))
    B.set(a.s * 1.0, -0.55, -0.35)
    B.addScaledVector(A, -B.dot(A)).normalize()
    E.copy(S).addScaledVector(A, x).addScaledVector(B, y)
    a.up.position.copy(S)
    a.up.quaternion.setFromUnitVectors(dn, A.subVectors(E, S).normalize())
    a.lo.position.copy(E)
    a.lo.quaternion.setFromUnitVectors(dn, A.subVectors(H, E).normalize())
    a.hands.forEach((h, i) => { h.visible = i === fist })
    for (const h of a.hands) { h.position.copy(H); h.rotation.set(ra, rb * a.s * -1, rc * a.s * -1) }
    return H
  }

  let last = performance.now(), T = 0
  function step(dt) {
    T += dt; u.t.value = still ? 1 : T
    const def = ACT[cur.id], tgt = { ...BASE, ...def.idle }
    if (fallen && !act) act = { name: 'fall', t: 9, keys: def.fall, i: -1 }
    if (act) {
      act.t += dt
      for (let i = 0; i < act.keys.length; i++) {
        const [t, ch] = act.keys[i]
        if (act.t < t) break
        if (!Object.keys(ch).length) for (const k in tgt) tgt[k] = { ...BASE, ...def.idle }[k]
        Object.assign(tgt, ch)
        if (act.i < i) { act.i = i; if (ch.slam) { shake = Math.max(shake, 0.14); kick = 1 } }
      }
      const end = act.keys.at(-1)
      if (act.name !== 'fall' && act.name !== 'think' && act.name !== 'show' && act.t > end[0] + 0.1) act = null
    }
    const K = def.k, c = 2 * Math.sqrt(K) * (cur.id === 'ruler' ? 0.95 : 0.62)
    for (const k in BASE) {
      if (still) { pose[k] = tgt[k]; continue }
      if (k === 'fist' || k === 'held') { pose[k] = tgt[k]; continue }
      const n = 2
      for (let i = 0; i < n; i++) {
        vel[k] += ((tgt[k] - pose[k]) * K - vel[k] * c) * (dt / n)
        pose[k] += vel[k] * (dt / n)
      }
    }
    const p = { ...pose }
    if (!still && !fallen) {
      // 숨쉬기와 버릇
      if (cur.id === 'coward') {
        p.by += Math.sin(T * 3.1) * 0.018; p.hx += Math.sin(T * 3.1 + 0.6) * 0.02
        p.hz += Math.sin(T * 0.9) * 0.05; p.hy += Math.sin(T * 0.7) * 0.13 + Math.sin(T * 27) * 0.006
        p.ex += Math.sign(Math.sin(T * 1.7)) * 0.28 * (Math.sin(T * 0.6) > 0 ? 1 : 0); p.ear += Math.max(0, Math.sin(T * 5)) * 0.1 * (Math.sin(T * 0.8) > 0.6 ? 1 : 0)
        p.ly += Math.sin(T * 23) * 0.006
      } else if (cur.id === 'charger') {
        const b = Math.sin(T * 1.7)
        p.by += b * 0.03; p.tx += b * 0.015; p.hx -= b * 0.03; p.hy += Math.sin(T * 0.5) * 0.08; p.jaw += Math.max(0, b) * 0.05
      } else {
        p.by += Math.sin(T * 0.9) * 0.055; p.hz += Math.sin(T * 0.55) * 0.04; p.hy += Math.sin(T * 0.4) * 0.1; p.ly += Math.sin(T * 0.9 + 0.5) * 0.03
        if (!act) p.ry += Math.max(0, Math.sin(T * 2.2)) * 0.02
      }
      blink -= dt
      if (blink < 0.13) p.lid = Math.max(p.lid, 1)
      if (blink < 0) blink = 1.6 + Math.random() * 3
    }
    const r = cur
    r.root.position.set(0, p.by, p.bz)
    r.body.rotation.set(p.tx, p.ty, p.tz)
    r.body.updateMatrix()
    r.head.rotation.set(p.hx + (still ? 0 : -look[1] * 0.05), p.hy + (still ? 0 : look[0] * 0.18), p.hz)
    r.head.position.z = r.c.neck[2] + p.hf
    r.jaw.rotation.x = Math.max(0, p.jaw)
    r.eyes.forEach((e) => e.rotation.set(-p.ey * 0.6, p.ex * 0.55 + look[0] * 0.2, 0))
    r.lids.forEach((l) => (l.rotation.x = -0.35 + p.lid * 1.75))
    r.brows.forEach((b) => { b.position.y = b.userData.y + p.bh; b.rotation.z = -p.ba * b.userData.s })
    // 손은 식탁을 뚫지 않는다
    const fl = TABLE + 0.13 - p.by
    const h1 = arm(r.arms[0], p.rx, Math.max(fl, p.ry), p.rz, p.ra, p.rb, p.rc, p.fist).clone()
    const h2 = arm(r.arms[1], p.lx, Math.max(fl, p.ly), p.lz, p.la, p.lb, p.lc, p.held > 0.5 ? 1 : 0)
    r.held.visible = p.held > 0.5
    r.held.position.set(h2.x - 0.02, h2.y + 0.2, h2.z - 0.03)
    r.held.rotation.set(-0.12, -0.15, -0.05)
    r.held.children.forEach((m) => (m.rotation.z = -m.userData.s * 0.17 * p.fan))
    palm.m.position.set(h1.x, h1.y + p.by + (r.id === 'ruler' ? 0.05 : 0.18), h1.z + p.bz + 0.1)

    heatV += (heat - heatV) * Math.min(1, dt * 4)
    kick *= Math.pow(0.02, dt)
    mineKick *= Math.pow(0.1, dt)
    u.heat.value = heatV / 9 + pose.fire * 0.5 + kick * 0.3
    for (const f of flames) {
      const want = f.who === 'me' ? mineKick * 0.62 : f.who === 'palm' ? Math.max(0, pose.fire) * 0.9 : fallen ? 0 : heatV <= 0.05 ? 0 : 0.36 + (heatV / 9) * 0.6 + kick * 0.18
      f.v += (want - f.v) * Math.min(1, dt * 7)
      f.U.amt.value = f.v
      f.m.scale.x = 0.35 + f.v * 0.75
      f.m.visible = f.v > 0.02
    }
    u.hit.value *= Math.pow(0.004, dt)
    shake *= Math.pow(0.012, dt)
    if (shake < 0.002) shake = 0
    if (fallen) u.fade.value += (0.6 - u.fade.value) * Math.min(1, dt * 1.2)
    else u.fade.value *= Math.pow(0.05, dt)
    const spd = 0.35 + heatV * 0.09
    for (let i = 0; i < N; i++) {
      const [a, b, d, s] = sd[i], life = (b + T * 0.09 * s * (1 + spd)) % 1
      const on = i < 26 + heatV * 7
      sp[i * 3] = on ? (a - 0.5) * 8 + Math.sin(T * s + i) * 0.35 : 99
      sp[i * 3 + 1] = -1.6 + life * 5.2
      sp[i * 3 + 2] = -2.4 + d * 4.6
    }
    eg.attributes.position.needsUpdate = true
  }
  let run = true, introT = 0
  function loop(now) {
    requestAnimationFrame(loop)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!run || !cur) return
    intro += (introT - intro) * Math.min(1, dt * (still ? 99 : 3.2))
    step(dt); camera(T)
    R.render(scene, cam)
  }
  requestAnimationFrame(loop)
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver((e) => (run = e.at(-1).isIntersecting)).observe(canvas)
  if (matchMedia('(hover:hover)').matches)
    addEventListener('pointermove', (e) => { look[0] += ((e.clientX / innerWidth) * 2 - 1 - look[0]) * 0.12; look[1] += ((e.clientY / innerHeight) * 2 - 1 - look[1]) * 0.12 })

  return {
    show, play, frame, build,
    heat: (n) => (heat = n),
    /** 내 투지. 새로 태우면 식탁 아래에서 솟는다 */
    mine(n) { if (n > mine) mineKick = still ? 0 : 0.4 + (n - mine) * 0.2; mine = n },
    shake: (n) => { if (!still) shake = Math.max(shake, n) },
    intro: (on) => (introT = on ? 1 : 0),
    /** 점검용: 시간을 직접 흘린다 */
    advance(s) { for (let i = 0; i < s * 60; i++) step(1 / 60); camera(T); R.render(scene, cam) },
  }
}
