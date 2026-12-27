/** 3D 무대: 인물의 관절, 움직임, 불꽃, 배경. 화면 문구와 규칙은 모른다. */
import * as THREE from 'three'
import { createPacer, tooSlow } from './frames.ts'
import { flameMaterial, inkMaterial, paintMaterial } from './materials.ts'
import { BASE_POSE, type Actor, type Cue, type Eye, type Figure, type Key, type MeshData, type Pose } from './types.ts'

/** 테마가 무대에 주는 것 */
export interface StageKit {
  actors: Record<string, Actor>
  sculpt: (who: string) => Promise<Figure>
  backdrop: (who: string) => string
  table: string
  cardBack: string
  /** 식탁 테두리의 색 */
  edge?: string
}
/** 인물을 담을 자리. 화면의 위아래 px, 옆으로 비키는 정도(폭의 비율), 가까이 당기는지 */
export interface Shot {
  top: number
  bottom: number
  side?: number
  close?: boolean
}

const P = Math.PI
const C = (h: string) => new THREE.Color(h)
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const TABLE = -1.42
/** 식탁의 먼 끝. 몸통은 늘 이보다 뒤에 있어 식탁이 몸 앞을 가린다. 손만 식탁 위로 나온다 */
const BRINK = 0.86
const RADIUS = 5.6
/** 카드를 엎은 뒤 라운드가 끝날 때까지의 왼손 */
const LAID: Partial<Pose> = { ly: -1.24, lz: 1.35, la: -P / 2, lb: P }
/** 끝난 뒤에도 그 자세로 남는 동작 */
const HOLDS: readonly Cue[] = ['think', 'show', 'fold', 'fall']
const CHANNELS = Object.keys(BASE_POSE) as (keyof Pose)[]

interface Arm {
  s: 1 | -1
  up: THREE.Group
  lo: THREE.Group
  hands: THREE.Group[]
  sh: THREE.Vector3
}
interface Puppet {
  who: string
  actor: Actor
  figure: Figure
  root: THREE.Group
  body: THREE.Group
  head: THREE.Group
  jaw: THREE.Group
  eyes: THREE.Group[]
  lids: THREE.Mesh[]
  brows: { mesh: THREE.Mesh; s: number; y: number }[]
  arms: [Arm, Arm]
  held: THREE.Group
  /** 식탁 높이에서 몸통이 앞으로 나온 정도 */
  belly: number
}

export function createStage(canvas: HTMLCanvasElement, kit: StageKit) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  let ratio = Math.min(devicePixelRatio, 2)
  renderer.setPixelRatio(ratio)
  const scene = new THREE.Scene()
  scene.background = C('#0b0f12')
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
  const loader = new THREE.TextureLoader()
  const load = (url: string) => {
    const x = loader.load(url)
    x.colorSpace = THREE.SRGBColorSpace
    x.anisotropy = 4
    return x
  }

  const u = {
    key: { value: C('#fff') }, fill: { value: C('#445') }, rim: { value: C('#f80') }, fire: { value: C('#f80') },
    heat: { value: 0 }, hit: { value: 0 }, fade: { value: 0 }, t: { value: 0 },
  }
  const paint = paintMaterial(u), ink = inkMaterial({ ink: { value: 0.0058 } })

  const backMaterial = new THREE.MeshBasicMaterial({ color: '#fff' })
  const back = new THREE.Mesh(new THREE.PlaneGeometry(26 * 1.8, 14.6 * 1.5), backMaterial)
  back.position.set(0, 2.6, -6)
  const table = new THREE.Mesh(new THREE.CircleGeometry(RADIUS, 72), new THREE.MeshBasicMaterial({ map: load(kit.table) }))
  table.rotation.x = -P / 2
  table.position.set(0, TABLE, BRINK + RADIUS)
  const edge = new THREE.Mesh(new THREE.TorusGeometry(RADIUS, 0.09, 8, 96), new THREE.MeshBasicMaterial({ color: kit.edge ?? '#5b3d1f' }))
  edge.rotation.x = -P / 2
  edge.position.copy(table.position)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.2), new THREE.MeshBasicMaterial({ map: shade(), transparent: true, depthWrite: false }))
  shadow.rotation.x = -P / 2
  shadow.position.set(0, TABLE + 0.01, BRINK + 1.1)
  scene.add(back, table, edge, shadow)

  // 불꽃: 상대의 등 뒤, 내 자리 앞, 상대의 손바닥
  type FlameAt = 'foe' | 'me' | 'palm' | 'pillar'
  const flames: { mesh: THREE.Mesh; at: FlameAt; order: number; color: { value: THREE.Color }; amount: { value: number } }[] = []
  const flame = (at: FlameAt, x: number, y: number, z: number, w: number, h: number, seed: number, order: number) => {
    const amount = { value: 0 }, color = { value: C('#f60') }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), flameMaterial({ t: u.t, amt: amount, seed: { value: seed }, a: color, b: { value: C('#ffe9a8') } }))
    mesh.geometry.translate(0, h / 2, 0)
    mesh.position.set(x, y, z)
    mesh.renderOrder = order
    scene.add(mesh)
    flames.push({ mesh, at, order: flames.filter((f) => f.at === at).length, color, amount })
    return mesh
  }
  ;([[-1.75, 3.9], [1.75, 4.1], [-0.7, 4.7], [0.8, 4.6]] as const).forEach(([x, h], i) => flame('foe', x, TABLE - 0.55, -1.0 - i * 0.12, 2.1, h, i * 7.3, 1))
  // 새로 태운 만큼만 솟는 불기둥. 상대는 양옆, 나는 식탁 앞쪽
  ;[-2.0, 2.0].forEach((x, i) => flame('pillar', x, TABLE - 0.2, 0.5, 2.3, 5.6, 40 + i * 9, 2))
  ;[0, -1.5, 1.5].forEach((x, i) => flame('me', x, TABLE, 4.1 + i * 0.05, 1.9, 2.7, 20 + i * 5, 3))
  const palm = flame('palm', 0, 0, 0, 1.0, 1.5, 3.1, 4)

  // 불티
  const EMBERS = 90
  const emberAt = new Float32Array(EMBERS * 3)
  const emberSeed = Array.from({ length: EMBERS }, () => [Math.random(), Math.random(), Math.random(), 0.3 + Math.random()] as const)
  const emberGeometry = new THREE.BufferGeometry()
  const emberPosition = new THREE.BufferAttribute(emberAt, 3)
  emberGeometry.setAttribute('position', emberPosition)
  const emberMaterial = new THREE.PointsMaterial({ color: '#ffb04a', size: 0.045, transparent: true, opacity: 0.9, depthWrite: false })
  const embers = new THREE.Points(emberGeometry, emberMaterial)
  embers.frustumCulled = false
  scene.add(embers)

  const cardBack = load(kit.cardBack)
  const puppets = new Map<string, Promise<Puppet>>()
  const prepare = (who: string): Promise<Puppet> => {
    let made = puppets.get(who)
    if (!made) {
      made = kit.sculpt(who).then((figure) => {
        const puppet = assemble(who, kit.actors[who]!, figure, paint, ink, cardBack)
        puppet.root.visible = false
        scene.add(puppet.root)
        return puppet
      })
      made.catch(() => puppets.delete(who)) // 다음에 다시 빚어 본다
      puppets.set(who, made)
    }
    return made
  }

  let cur: Puppet | null = null
  let act: { name: Cue; t: number; keys: readonly Key[]; seen: number } | null = null
  /** 카드를 식탁에 내려놓았는지 */
  let laid = false
  let fallen = false
  let pose: Pose = { ...BASE_POSE }
  const speed = { ...BASE_POSE }
  /** 방금 태운 투지. 누가 얼마나 태웠는지와 남은 시간(초) */
  const BURN = 1.5
  let surge: { by: 'me' | 'foe'; n: number; left: number } | null = null
  let heat = 0, heatNow = 0, dim = 0, kick = 0, shake = 0, blink = 2, close = 0, side = 0, pace = 1
  const look = { x: 0, y: 0 }
  let shot: Required<Shot> = { top: 0, bottom: 1, side: 0, close: false }
  const backdrops = new Map<string, THREE.Texture>()
  let wanted = ''

  /** 인물을 부른다. 다 빚어 화면에 나오면 끝난다. 그사이 다른 인물을 부르면 false */
  async function cast(who: string): Promise<boolean> {
    wanted = who
    if (cur?.who === who) return true
    if (cur) cur.root.visible = false
    cur = null
    const next = await prepare(who)
    if (wanted !== who || dead) return false
    cur = next
    next.root.visible = true
    act = null
    laid = fallen = false
    heatNow = 0
    pose = { ...BASE_POSE, ...next.actor.idle }
    for (const k of CHANNELS) speed[k] = 0
    const { light } = next.actor
    for (const k of ['key', 'fill', 'rim', 'fire'] as const) u[k].value.set(light[k])
    let map = backdrops.get(who)
    if (!map) {
      // 아주 넓은 화면에서는 그림 바깥을 거울처럼 이어 붙인다
      map = load(kit.backdrop(who))
      map.wrapS = map.wrapT = THREE.MirroredRepeatWrapping
      map.repeat.set(1.8, 1.5)
      map.offset.set(-0.4, -0.25)
      backdrops.set(who, map)
    }
    backMaterial.map = map
    backMaterial.needsUpdate = true
    for (const f of flames) f.color.value.set(f.at === 'me' ? '#ff8420' : light.fire)
    emberMaterial.color.set(light.fire)
    u.fade.value = 0
    u.hit.value = 0
    return true
  }

  /** idle은 새 라운드의 처음 자세로 되돌린다 */
  function play(name: Cue) {
    if (!cur) return
    if (name === 'idle') {
      act = null
      laid = fallen = false
      return
    }
    act = { name, t: still ? 9 : 0, keys: cur.actor.acts[name], seen: -1 }
    fallen = name === 'fall'
    if (fallen || name === 'fold') laid = true
    if (name === 'hit' || name === 'fall') {
      u.hit.value = 1
      if (!still) shake = 0.16
    }
  }

  const size = { w: 0, h: 0 }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    Object.assign(size, { w, h })
    renderer.setSize(w, h, false)
    cam.aspect = w / h
  }
  function camera(t: number) {
    const { w, h } = size
    const room = Math.max(80, shot.bottom - shot.top)
    const distance = 10.5 - close * 1.2
    // 인물이 차지할 높이. 폭이 좁으면 더 멀리 선다
    const height = Math.max(4.35, (5.3 * room) / w) - close * 0.55
    cam.fov = (2 * Math.atan((height * h) / room / 2 / distance) * 180) / P
    const drift = still ? 0 : Math.sin(t * 0.3) * 0.12 + look.x * 0.35
    const jolt = () => (Math.random() - 0.5) * shake
    cam.position.set(drift + jolt(), 1.35 + (still ? 0 : look.y * 0.12) + jolt(), distance)
    cam.lookAt(0, 0.3 + close * 0.2, 0)
    side += (shot.side - side) * (still ? 1 : 0.06)
    cam.setViewOffset(w, h, -side * w, h / 2 - (shot.top + shot.bottom) / 2, w, h)
    cam.updateProjectionMatrix()
  }

  const down = V(0, -1, 0), S = V(), H = V(), E = V(), A = V(), B = V()
  /** 어깨와 손의 자리에서 팔꿈치를 찾는다. 손의 자리는 H에 남는다 */
  function reach(p: Puppet, a: Arm, x: number, y: number, z: number, ra: number, rb: number, rc: number, shape: number) {
    const [l1, l2] = p.figure.rig.arm
    S.copy(a.sh).applyMatrix4(p.body.matrix)
    H.set(x, y, z)
    A.subVectors(H, S)
    let d = A.length()
    const longest = (l1 + l2) * 0.995
    if (d > longest) {
      H.copy(S).addScaledVector(A.normalize(), longest)
      d = longest
      A.multiplyScalar(d)
    }
    A.divideScalar(d)
    const along = (d * d + l1 * l1 - l2 * l2) / (2 * d), out = Math.sqrt(Math.max(0, l1 * l1 - along * along))
    B.set(a.s, -0.55, -0.35)
    B.addScaledVector(A, -B.dot(A)).normalize()
    E.copy(S).addScaledVector(A, along).addScaledVector(B, out)
    a.up.position.copy(S)
    a.up.quaternion.setFromUnitVectors(down, A.subVectors(E, S).normalize())
    a.lo.position.copy(E)
    a.lo.quaternion.setFromUnitVectors(down, A.subVectors(H, E).normalize())
    a.hands.forEach((h, i) => {
      h.visible = i === shape
      h.position.copy(H)
      h.rotation.set(ra, -rb * a.s, -rc * a.s)
    })
  }

  let T = 0
  function step(dt: number) {
    const p = cur!
    const { actor, figure: { rig } } = p
    T += dt
    u.t.value = still ? 1 : T
    const rest = { ...BASE_POSE, ...actor.idle, ...(laid ? LAID : null) }
    let goal: Pose = rest
    if (act) {
      act.t += dt / pace
      goal = { ...rest }
      act.keys.forEach(([at, change, slam], i) => {
        if (act!.t < at) return
        if (Object.keys(change).length) Object.assign(goal, change)
        else goal = { ...rest }
        if (act!.seen < i) {
          act!.seen = i
          if (slam && !still) {
            shake = Math.max(shake, 0.14)
            kick = 1
          }
        }
      })
      if (act.name === 'show' && act.t > 0.25) laid = true
      if (!HOLDS.includes(act.name) && act.t > act.keys.at(-1)![0] + 0.1) act = null
    }
    const K = actor.spring / pace, damp = 2 * Math.sqrt(K) * actor.damping
    for (const k of CHANNELS) {
      if (still || k === 'hand') {
        pose[k] = goal[k]
        continue
      }
      if (k === 'fire') {
        pose.fire += (goal.fire - pose.fire) * Math.min(1, dt * 14)
        continue
      }
      // 뻣뻣한 용수철이 튀어 나가지 않게 잘게 나눈다
      for (let i = 0; i < 4; i++) {
        speed[k] += ((goal[k] - pose[k]) * K - speed[k] * damp) * (dt / 4)
        pose[k] += speed[k] * (dt / 4)
      }
    }
    const q = { ...pose }
    if (!still && !fallen) {
      const { breath, sway, nod = 0, dart = 0, shiver = 0, chatter = 0, wobble = 0 } = actor.life
      const b = Math.sin(T * breath[0])
      q.by += b * breath[1]
      q.hx -= b * breath[1] * 0.9
      q.ly += Math.sin(T * breath[0] + 0.5) * breath[1] * 0.5 + Math.sin(T * 23) * shiver
      q.hz += Math.sin(T * sway[0]) * sway[1]
      q.hy += Math.sin(T * sway[0] * 0.77) * nod + Math.sin(T * 27) * shiver
      q.ex += Math.sin(T * 0.6) > 0 ? Math.sign(Math.sin(T * 1.7)) * dart : 0
      q.sq += Math.sin(T * 2.3) * wobble
      if (Math.sin(T * 0.8) > 0.75) q.jaw += Math.max(0, Math.sin(T * 26)) * chatter
      blink -= dt
      if (blink < 0.13) q.lid = Math.max(q.lid, 1)
      if (blink < 0) blink = 1.6 + Math.random() * 3
    }
    q.bz = Math.min(q.bz, BRINK - 0.06 - p.belly)
    p.root.position.set(0, q.by, q.bz)
    p.body.rotation.set(q.tx, q.ty, q.tz)
    p.body.scale.set(1 + q.sq * 0.5, 1 - q.sq * 0.5, 1 + q.sq * 0.5)
    p.body.updateMatrix()
    p.head.rotation.set(q.hx - (still ? 0 : look.y * 0.05), q.hy + (still ? 0 : look.x * 0.18), q.hz)
    p.head.position.z = rig.neck[2] + q.hf
    p.jaw.rotation.x = Math.max(0, q.jaw)
    for (const eye of p.eyes) eye.rotation.set(-q.ey * 0.6, q.ex * 0.55 + look.x * 0.2, 0)
    for (const lid of p.lids) lid.rotation.x = -0.35 + q.lid * 1.75
    for (const { mesh, s, y } of p.brows) {
      mesh.position.y = y + q.bh
      mesh.rotation.z = -q.ba * s
    }
    // 손은 식탁을 뚫지 않는다
    const floor = TABLE + 0.13 - q.by
    reach(p, p.arms[0], q.rx, Math.max(floor, q.ry), q.rz, q.ra, q.rb, q.rc, q.hand)
    palm.position.set(H.x, H.y + q.by + (actor.palm ?? 0.18), H.z + q.bz + 0.1)
    reach(p, p.arms[1], q.lx, Math.max(floor, q.ly), q.lz, q.la, q.lb, q.lc, laid ? 0 : 1)
    p.held.visible = !laid
    p.held.position.set(H.x - 0.02, H.y + 0.2, H.z - 0.03)

    heatNow += (heat - heatNow) * Math.min(1, dt * 4)
    kick *= 0.02 ** dt
    if (surge && (surge.left -= dt / pace) < 0) surge = null
    // 타오르는 동안 둘레를 어둡게 눌러 불꽃이 먼저 보이게 한다
    dim += ((surge ? 0.35 + surge.n * 0.13 : 0) - dim) * Math.min(1, dt * 9)
    backMaterial.color.setScalar(1 - dim)
    const [byMe, byFoe] = [surge?.by === 'me' ? surge.n : 0, surge?.by === 'foe' ? surge.n : 0]
    u.heat.value = heatNow / 9 + pose.fire * 0.5 + kick * 0.3
    for (const f of flames) {
      const want = f.at === 'me' ? (f.order < byMe ? 0.5 + byMe * 0.15 : 0)
        : f.at === 'pillar' ? (byFoe > 1 ? byFoe * 0.32 : 0)
        : f.at === 'palm' ? Math.max(0, pose.fire, byFoe ? 0.9 : 0) * (0.55 + Math.max(1, byFoe) * 0.16)
        : fallen || heatNow <= 0.05 ? 0 : 0.36 + (heatNow / 9) * 0.6 + kick * 0.18 + (byFoe === 3 ? 0.35 : 0)
      f.amount.value += (want - f.amount.value) * Math.min(1, dt * 7)
      f.mesh.scale.x = 0.35 + f.amount.value * 0.75
      f.mesh.visible = f.amount.value > 0.02
    }
    u.hit.value *= 0.004 ** dt
    shake = shake < 0.002 ? 0 : shake * 0.012 ** dt
    if (fallen) u.fade.value += (0.6 - u.fade.value) * Math.min(1, dt * 1.2)
    else u.fade.value *= 0.05 ** dt
    emberSeed.forEach(([a, b, d, s], i) => {
      const on = i < 26 + heatNow * 7
      emberAt[i * 3] = on ? (a - 0.5) * 8 + Math.sin((still ? 0 : T) * s + i) * 0.35 : 99
      emberAt[i * 3 + 1] = -1.6 + ((b + (still ? 0 : T) * 0.09 * s * (1.35 + heatNow * 0.09)) % 1) * 5.2
      emberAt[i * 3 + 2] = -2.4 + d * 4.6
    })
    emberPosition.needsUpdate = true
  }

  let last = performance.now(), slow = 0, frames = 0, dead = false, shown = true, awake = true
  let rate: number | null = null
  const due = createPacer()
  function loop(now: number) {
    if (!awake || !shown || !cur || !size.w) return void (last = now)
    if (!due(now, rate)) return
    const raw = now - last
    const dt = Math.min(0.05, raw / 1000)
    last = now
    // 버거운 기기에서는 해상도를 낮춘다
    if (raw < 500 && ++frames > 60) {
      if (raw > tooSlow(rate)) slow++
      if (frames > 150) {
        if (slow > 45 && ratio > 1) {
          ratio = Math.max(1, ratio - 0.5)
          renderer.setPixelRatio(ratio)
          resize()
        }
        frames = slow = 0
      }
    }
    close += (Number(shot.close) - close) * Math.min(1, dt * (still ? 99 : 3.2))
    step(dt)
    camera(T)
    renderer.render(scene, cam)
  }
  renderer.setAnimationLoop(loop)
  const watch = new ResizeObserver(resize)
  watch.observe(canvas)
  resize()
  const follow = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    look.x += ((e.clientX / innerWidth) * 2 - 1 - look.x) * 0.12
    look.y += ((e.clientY / innerHeight) * 2 - 1 - look.y) * 0.12
  }
  addEventListener('pointermove', follow)
  const sleep = () => (shown = !document.hidden)
  document.addEventListener('visibilitychange', sleep)

  return {
    cast,
    /** 곧 나올 인물을 미리 빚어 둔다 */
    prepare: (who: string) => void prepare(who).catch(() => {}),
    play,
    heat: (n: number) => { heat = n },
    /** 새로 태운 투지. 하나면 불꽃 하나, 둘이면 불기둥, 셋이면 무대를 덮는다 */
    burn(by: 'me' | 'foe', n: number) {
      if (!n) return
      surge = { by, n, left: BURN }
      if (!still && n > 1) shake = Math.max(shake, n * 0.06)
    },
    shake: (n: number) => { if (!still) shake = Math.max(shake, n) },
    frame: (s: Shot) => { shot = { side: 0, close: false, ...s } },
    pace: (n: number) => { pace = n },
    /** 초당 그릴 횟수. null이면 화면이 되는 만큼 */
    frameRate: (n: number | null) => {
      rate = n
      frames = slow = 0
    },
    /** 인물이 나오지 않는 화면에서는 쉰다 */
    awake: (on: boolean) => { awake = on },
    /** 점검용: 시간을 직접 흘린다 */
    advance(seconds: number) {
      resize()
      close = Number(shot.close)
      for (let i = 0; i < seconds * 60; i++) step(1 / 60)
      camera(T)
      renderer.render(scene, cam)
    },
    dispose() {
      dead = true
      renderer.setAnimationLoop(null)
      watch.disconnect()
      removeEventListener('pointermove', follow)
      document.removeEventListener('visibilitychange', sleep)
      renderer.dispose()
      renderer.forceContextLoss() // 그래픽 메모리를 한꺼번에 돌려준다
    },
  }
}
export type Stage = ReturnType<typeof createStage>

/** 인물의 발밑 그늘 */
function shade() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 4, 64, 64, 62)
  r.addColorStop(0, 'rgba(6,4,6,.85)')
  r.addColorStop(0.55, 'rgba(6,4,6,.5)')
  r.addColorStop(1, 'rgba(6,4,6,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

/** 빚은 부위를 관절에 끼운다 */
function assemble(who: string, actor: Actor, figure: Figure, paint: THREE.Material, ink: THREE.Material, cardBack: THREE.Texture): Puppet {
  const { rig, meshes } = figure
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), jaw = new THREE.Group(), held = new THREE.Group()
  const part = (data: MeshData, to: THREE.Group) => {
    const g = new THREE.BufferGeometry()
    for (const [name, size] of [['position', 3], ['normal', 3], ['color', 3], ['ex', 2]] as const) g.setAttribute(name, new THREE.BufferAttribute(data[name], size))
    g.setIndex(new THREE.BufferAttribute(data.index, 1))
    const w = new THREE.Group()
    w.add(new THREE.Mesh(g, paint), new THREE.Mesh(g, ink))
    to.add(w)
    return w
  }
  // 들썩여도 밑동이 드러나지 않게 허리 아래를 식탁 밑으로 길게 늘인다
  const torso = meshes.torso.position
  let belly = 0
  for (let i = 0; i < torso.length; i += 3) {
    const y = torso[i + 1]!
    if (y < -1.2) torso[i + 1] = -1.2 + (y + 1.2) * 3.4
    if (Math.abs(torso[i + 1]! - TABLE) < 0.25) belly = Math.max(belly, torso[i + 2]!)
  }
  // 몸은 허리(식탁 아래)에서 돈다
  body.position.y = -1.4
  part(meshes.torso, body).position.y = 1.4
  head.position.set(rig.neck[0], rig.neck[1] + 1.4, rig.neck[2])
  part(meshes.head, head)
  jaw.position.set(...rig.jaw)
  part(meshes.jaw, jaw)
  head.add(jaw)
  body.add(head)
  root.add(body, held)

  /** 색과 발광이 고른 매끈한 조각 */
  const smooth = (g: THREE.BufferGeometry, color: string, glow = 0) => {
    const n = g.attributes.position!.count, k = C(color)
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [k.r, k.g, k.b]).flat(), 3))
    g.setAttribute('ex', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [glow, 1]).flat(), 2))
    return new THREE.Mesh(g, paint)
  }
  const { eyeR } = rig
  const eyeball = ({ white, iris, irisR, pupil, glow }: Eye) => {
    const eye = new THREE.Group()
    eye.add(smooth(new THREE.SphereGeometry(eyeR, 24, 18), white, glow ?? 0.22))
    const disc = (r: number, color: string, e: number, lift = 1.012) => {
      const g = new THREE.SphereGeometry(eyeR * lift, 20, 8, 0, P * 2, 0, Math.asin(Math.min(1, r / eyeR)))
      g.rotateX(P / 2)
      eye.add(smooth(g, color, e))
    }
    if (iris && irisR) disc(irisR, iris, glow ?? 0.1)
    if (pupil) disc(pupil, '#0a0605', 0.4, 1.024)
    return eye
  }
  const eyes: THREE.Group[] = [], lids: THREE.Mesh[] = [], brows: Puppet['brows'] = []
  ;([-1, 1] as const).forEach((s, i) => {
    const eye = eyeball(rig.eyes[i]!)
    eye.position.set(rig.eyeAt[0] * s, rig.eyeAt[1], rig.eyeAt[2])
    head.add(eye)
    eyes.push(eye)
    if (rig.lid) {
      const lid = smooth(new THREE.SphereGeometry(eyeR * 1.07, 24, 12, 0, P * 2, 0, P / 2), rig.lid)
      lid.position.copy(eye.position)
      head.add(lid)
      lids.push(lid)
    }
    if (rig.brow) {
      const { c, at, w, r } = rig.brow
      const g = new THREE.CapsuleGeometry(r, w * 1.5, 6, 12)
      g.rotateZ(P / 2)
      const mesh = smooth(g, c)
      mesh.position.set(at[0] * s, at[1], at[2])
      head.add(mesh)
      brows.push({ mesh, s, y: at[1] })
    }
  })
  const arm = (s: 1 | -1): Arm => {
    const hands = (s < 0 ? meshes.hands : meshes.hands.slice(0, 2)).map((m) => part(m, root))
    if (s > 0) for (const h of hands) h.scale.x = -1
    return { s, up: part(meshes.upper, root), lo: part(meshes.fore, root), hands, sh: V(rig.shoulder[0] * s, rig.shoulder[1] + 1.4, rig.shoulder[2]) }
  }
  for (const s of [-1, 1]) {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.86), new THREE.MeshBasicMaterial({ map: cardBack, side: THREE.DoubleSide }))
    card.geometry.translate(0, 0.42, 0)
    card.position.z = s * 0.012
    card.rotation.z = -s * 0.17
    held.add(card)
  }
  held.rotation.set(-0.12, -0.15, -0.05)
  return { who, actor, figure, root, body, head, jaw, eyes, lids, brows, arms: [arm(-1), arm(1)], held, belly }
}
