/** 투지의 불꽃과 불티. 상대의 등 뒤, 내 자리 앞, 상대의 손바닥에서 타오른다. */
import * as THREE from 'three'
import { TABLE_HEIGHT } from './layout.ts'
import { createFlameMaterial } from './materials.ts'

export type Side = 'me' | 'foe'
/** pillar는 상대의 양옆에서 솟는 불기둥 */
type FlamePlace = Side | 'palm' | 'pillar'

interface Flame {
  mesh: THREE.Mesh
  place: FlamePlace
  /** 같은 자리에서 몇 번째 불꽃인지 */
  order: number
  color: { value: THREE.Color }
  amount: { value: number }
}
interface FlameShape {
  position: readonly [number, number, number]
  width: number
  height: number
  seed: number
  renderOrder: number
}
/** 방금 태운 투지 */
interface Surge {
  by: Side
  count: number
  secondsLeft: number
}
export interface FlameMoment {
  seconds: number
  pace: number
  /** 상대의 자세가 정한 손바닥 불꽃 */
  palmFire: number
  hasFallen: boolean
}

const SURGE_SECONDS = 1.5
/** 투지가 이만큼이면 가장 뜨겁다 */
const FULL_HEAT = 9
const MY_FLAME_COLOR = '#ff8420'
const FLAME_CORE_COLOR = '#ffe9a8'
const HIDDEN_AMOUNT = 0.02

const EMBER_COUNT = 90
/** 투지가 없을 때 떠다니는 불티의 수 */
const RESTING_EMBERS = 26
/** 쉬는 불티를 치워 두는, 화면 밖의 자리 */
const OFFSCREEN = 99

/** 상대의 등 뒤: [x, 높이] */
const FOE_FLAMES = [
  [-1.75, 3.9],
  [1.75, 4.1],
  [-0.7, 4.7],
  [0.8, 4.6],
] as const
const PILLAR_FLAMES = [-2.0, 2.0]
const MY_FLAMES = [0, -1.5, 1.5]

/** 불티 하나의 버릇: 가로, 세로, 깊이의 자리(0~1)와 빠르기 */
type EmberSeed = readonly [across: number, start: number, depth: number, speed: number]

/** 떠오르는 불티 */
class Embers {
  private readonly points = new Float32Array(EMBER_COUNT * 3)
  private readonly seeds: EmberSeed[]
  private readonly positions = new THREE.BufferAttribute(this.points, 3)
  private readonly material = new THREE.PointsMaterial({
    color: '#ffb04a',
    size: 0.045,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  })

  constructor(scene: THREE.Scene) {
    const makeSeed = (): EmberSeed => [Math.random(), Math.random(), Math.random(), 0.3 + Math.random()]
    this.seeds = Array.from({ length: EMBER_COUNT }, makeSeed)
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', this.positions)
    const embers = new THREE.Points(geometry, this.material)
    // 자리를 매 프레임 바꾸므로 처음 자리로 화면 밖인지 따지지 않게 한다
    embers.frustumCulled = false
    scene.add(embers)
  }

  setColor(color: string) {
    this.material.color.set(color)
  }

  /** 투지가 뜨거울수록 많이, 빨리 오른다 */
  update(time: number, heat: number) {
    this.seeds.forEach(([across, start, depth, speed], index) => {
      const isFloating = index < RESTING_EMBERS + heat * 7
      const x = (across - 0.5) * 8 + Math.sin(time * speed + index) * 0.35
      const rise = (start + time * 0.09 * speed * (1.35 + heat * 0.09)) % 1
      this.points[index * 3] = isFloating ? x : OFFSCREEN
      this.points[index * 3 + 1] = -1.6 + rise * 5.2
      this.points[index * 3 + 2] = -2.4 + depth * 4.6
    })
    this.positions.needsUpdate = true
  }
}

export class Fire {
  /** 배경을 어둡게 누를 정도 */
  dimness = 0
  /** 부드럽게 따라가는 지금의 투지 */
  heat = 0
  /** 식탁을 내리쳤을 때 튀는 정도 */
  kick = 0
  private targetHeat = 0
  private surge: Surge | null = null
  private readonly flames: Flame[] = []
  private readonly palmFlame: THREE.Mesh
  private readonly embers: Embers
  private readonly scene: THREE.Scene
  private readonly time: { value: number }

  constructor(scene: THREE.Scene, time: { value: number }) {
    this.scene = scene
    this.time = time
    FOE_FLAMES.forEach(([x, height], index) => {
      const position = [x, TABLE_HEIGHT - 0.55, -1.0 - index * 0.12] as const
      this.addFlame('foe', { position, width: 2.1, height, seed: index * 7.3, renderOrder: 1 })
    })
    PILLAR_FLAMES.forEach((x, index) => {
      const position = [x, TABLE_HEIGHT - 0.2, 0.5] as const
      this.addFlame('pillar', { position, width: 2.3, height: 5.6, seed: 40 + index * 9, renderOrder: 2 })
    })
    MY_FLAMES.forEach((x, index) => {
      const position = [x, TABLE_HEIGHT, 4.1 + index * 0.05] as const
      this.addFlame('me', { position, width: 1.9, height: 2.7, seed: 20 + index * 5, renderOrder: 3 })
    })
    this.palmFlame = this.addFlame('palm', { position: [0, 0, 0], width: 1.0, height: 1.5, seed: 3.1, renderOrder: 4 })
    this.embers = new Embers(scene)
  }

  /** 상대의 불꽃 색을 바꾼다. 내 불꽃은 늘 같은 색이다 */
  setFoeColor(color: string) {
    for (const flame of this.flames) flame.color.value.set(flame.place === 'me' ? MY_FLAME_COLOR : color)
    this.embers.setColor(color)
  }

  setHeat(heat: number) {
    this.targetHeat = heat
  }

  /** 새로 태운 투지만큼 불꽃을 솟게 한다 */
  startSurge(by: Side, count: number) {
    this.surge = { by, count, secondsLeft: SURGE_SECONDS }
  }

  /** 상대의 손바닥 위로 불꽃을 옮긴다 */
  movePalmFlame(x: number, y: number, z: number) {
    this.palmFlame.position.set(x, y, z)
  }

  /** 시간을 흘려 투지와 불꽃의 크기를 바꾼다 */
  update(moment: FlameMoment) {
    const { seconds, pace } = moment
    this.heat += (this.targetHeat - this.heat) * Math.min(1, seconds * 4)
    this.kick *= 0.02 ** seconds
    this.fadeSurge(seconds / pace)
    // 타오르는 동안 둘레를 어둡게 눌러 불꽃이 먼저 보이게 한다
    const targetDimness = this.surge ? 0.35 + this.surge.count * 0.13 : 0
    this.dimness += (targetDimness - this.dimness) * Math.min(1, seconds * 9)

    for (const flame of this.flames) {
      const { amount, mesh } = flame
      amount.value += (this.getTargetAmount(flame, moment) - amount.value) * Math.min(1, seconds * 7)
      mesh.scale.x = 0.35 + amount.value * 0.75
      mesh.visible = amount.value > HIDDEN_AMOUNT
    }
  }

  updateEmbers(time: number) {
    this.embers.update(time, this.heat)
  }

  private fadeSurge(seconds: number) {
    if (!this.surge) return
    this.surge.secondsLeft -= seconds
    if (this.surge.secondsLeft < 0) this.surge = null
  }

  /** 불꽃 하나를 세운다. 밑동이 position에 온다 */
  private addFlame(place: FlamePlace, shape: FlameShape): THREE.Mesh {
    const amount = { value: 0 }
    const color = { value: new THREE.Color('#f60') }
    const material = createFlameMaterial({
      time: this.time,
      amount,
      seed: { value: shape.seed },
      color,
      coreColor: { value: new THREE.Color(FLAME_CORE_COLOR) },
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(shape.width, shape.height), material)
    mesh.geometry.translate(0, shape.height / 2, 0)
    mesh.position.set(...shape.position)
    mesh.renderOrder = shape.renderOrder
    this.scene.add(mesh)

    const order = this.flames.filter((flame) => flame.place === place).length
    this.flames.push({ mesh, place, order, color, amount })
    return mesh
  }

  private getSurgeCount(side: Side): number {
    return this.surge?.by === side ? this.surge.count : 0
  }

  /** 불꽃 하나가 지금 솟아야 할 정도 */
  private getTargetAmount({ place, order }: Flame, { palmFire, hasFallen }: FlameMoment): number {
    const burnedByMe = this.getSurgeCount('me')
    const burnedByFoe = this.getSurgeCount('foe')
    switch (place) {
      case 'me':
        return order < burnedByMe ? 0.5 + burnedByMe * 0.15 : 0
      case 'pillar':
        return burnedByFoe > 1 ? burnedByFoe * 0.32 : 0
      case 'palm':
        return Math.max(0, palmFire, burnedByFoe ? 0.9 : 0) * (0.55 + Math.max(1, burnedByFoe) * 0.16)
      case 'foe':
        if (hasFallen || this.heat <= 0.05) return 0
        return 0.36 + (this.heat / FULL_HEAT) * 0.6 + this.kick * 0.18 + (burnedByFoe === 3 ? 0.35 : 0)
    }
  }

  /** 인물에게 비치는 불빛의 세기 */
  getGlow(palmFire: number): number {
    return this.heat / FULL_HEAT + palmFire * 0.5 + this.kick * 0.3
  }
}
