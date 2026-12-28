/** 빚은 부위를 관절에 끼운 인물 하나. 정해진 자세대로 관절을 움직인다. */
import * as THREE from 'three'
import { TABLE_FAR_EDGE, TABLE_HEIGHT } from './layout.ts'
import type { Actor, Eye, Figure, MeshData, Pose, Rig } from './types.ts'

/** 화면의 왼쪽(-1)과 오른쪽(1) */
type Direction = -1 | 1
interface Arm {
  direction: Direction
  upper: THREE.Group
  fore: THREE.Group
  /** 편 손, 주먹, 가리키는 손 */
  hands: THREE.Group[]
  shoulder: THREE.Vector3
}
interface Brow {
  mesh: THREE.Mesh
  direction: Direction
  restY: number
}
interface HandGoal {
  position: readonly [number, number, number]
  turn: readonly [number, number, number]
  shape: number
}
interface Look {
  x: number
  y: number
}
/** 마우스를 따라 보는 정도 -1~1. 움직임을 줄인 화면에서는 눈만 따라간다 */
export interface Gaze {
  head: Look
  eyes: Look
}
export interface PuppetMaterials {
  paint: THREE.Material
  ink: THREE.Material
  cardBack: THREE.Texture
}

const OPEN_HAND = 0
const FIST = 1
/** 몸이 도는 허리의 높이. 식탁 아래에 있다 */
const WAIST = -1.4
/** 이 아래의 몸통은 식탁 밑으로 길게 늘인다 */
const STRETCH_START = -1.2
const STRETCH = 3.4
/** 손이 식탁을 뚫지 않게 띄우는 높이 */
const HAND_CLEARANCE = 0.13
/** 팔을 완전히 펴면 팔꿈치 방향이 튀므로 조금 남긴다 */
const MAX_REACH = 0.995
const DOWN = new THREE.Vector3(0, -1, 0)

// 매 프레임 새로 만들지 않게 돌려쓰는 벡터
const shoulderPoint = new THREE.Vector3()
const handPoint = new THREE.Vector3()
const elbowPoint = new THREE.Vector3()
const armDirection = new THREE.Vector3()
const elbowDirection = new THREE.Vector3()

/** 정점마다 같은 값을 되풀이한 속성을 만든다 */
function repeatAttribute(values: readonly number[], count: number): THREE.Float32BufferAttribute {
  const repeated = Array.from({ length: count }, () => values).flat()
  return new THREE.Float32BufferAttribute(repeated, values.length)
}

/** 빚은 메시를 three.js의 도형으로 바꾼다 */
export function makeGeometry(data: MeshData): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(data.position, 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(data.normal, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(data.color, 3))
  geometry.setAttribute('glowShade', new THREE.BufferAttribute(data.glowShade, 2))
  geometry.setIndex(new THREE.BufferAttribute(data.index, 1))
  return geometry
}

/**
 * 들썩여도 밑동이 드러나지 않게 허리 아래를 식탁 밑으로 길게 늘인다.
 * 식탁 높이에서 몸통이 앞으로 나온 정도를 돌려준다.
 */
function stretchTorso(positions: Float32Array): number {
  let belly = 0
  for (let offset = 0; offset < positions.length; offset += 3) {
    const y = positions[offset + 1]!
    if (y < STRETCH_START) positions[offset + 1] = STRETCH_START + (y - STRETCH_START) * STRETCH
    const isAtTable = Math.abs(positions[offset + 1]! - TABLE_HEIGHT) < 0.25
    if (isAtTable) belly = Math.max(belly, positions[offset + 2]!)
  }
  return belly
}

/** 손에 든 카드 두 장을 만든다 */
function makeHeldCards(cardBack: THREE.Texture): THREE.Group {
  const cards = new THREE.Group()
  for (const direction of [-1, 1]) {
    const material = new THREE.MeshBasicMaterial({ map: cardBack, side: THREE.DoubleSide })
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.86), material)
    card.geometry.translate(0, 0.42, 0)
    card.position.z = direction * 0.012
    card.rotation.z = -direction * 0.17
    cards.add(card)
  }
  cards.rotation.set(-0.12, -0.15, -0.05)
  return cards
}

export class Puppet {
  readonly root = new THREE.Group()
  readonly actor: Actor
  private readonly body = new THREE.Group()
  private readonly head = new THREE.Group()
  private readonly jaw = new THREE.Group()
  private readonly eyes: THREE.Group[] = []
  private readonly lids: THREE.Mesh[] = []
  private readonly brows: Brow[] = []
  private readonly heldCards: THREE.Group
  private readonly freeArm: Arm
  private readonly cardArm: Arm
  private readonly belly: number
  private readonly rig: Rig
  private readonly materials: PuppetMaterials

  constructor(actor: Actor, { rig, meshes }: Figure, materials: PuppetMaterials) {
    this.actor = actor
    this.rig = rig
    this.materials = materials
    this.belly = stretchTorso(meshes.torso.position)
    this.heldCards = makeHeldCards(materials.cardBack)

    this.joinBody(meshes)
    this.addFace()
    this.freeArm = this.makeArm(-1, meshes)
    this.cardArm = this.makeArm(1, meshes)
  }

  /** 몸통, 머리, 턱을 잇는다. 몸은 허리에서 돈다 */
  private joinBody(meshes: Figure['meshes']) {
    const { neck, jaw } = this.rig
    this.body.position.y = WAIST
    this.addPart(meshes.torso, this.body).position.y = -WAIST
    this.head.position.set(neck[0], neck[1] - WAIST, neck[2])
    this.addPart(meshes.head, this.head)
    this.jaw.position.set(...jaw)
    this.addPart(meshes.jaw, this.jaw)
    this.head.add(this.jaw)
    this.body.add(this.head)
    this.root.add(this.body, this.heldCards)
  }

  /** 빚은 부위에 먹선을 둘러 붙인다 */
  private addPart(data: MeshData, parent: THREE.Group): THREE.Group {
    const geometry = makeGeometry(data)
    const part = new THREE.Group()
    part.add(new THREE.Mesh(geometry, this.materials.paint), new THREE.Mesh(geometry, this.materials.ink))
    parent.add(part)
    return part
  }

  /** 색과 발광이 고른 매끈한 조각을 만든다 */
  private makeSmoothMesh(geometry: THREE.BufferGeometry, color: string, glow = 0): THREE.Mesh {
    const vertexCount = geometry.attributes.position!.count
    geometry.setAttribute('color', repeatAttribute(new THREE.Color(color).toArray(), vertexCount))
    geometry.setAttribute('glowShade', repeatAttribute([glow, 1], vertexCount))
    return new THREE.Mesh(geometry, this.materials.paint)
  }

  /** 눈, 눈꺼풀, 눈썹을 붙인다 */
  private addFace() {
    const { eyes, eyeAt, lid, brow } = this.rig
    const directions = [-1, 1] as const
    directions.forEach((direction, index) => {
      const eye = this.makeEye(eyes[index]!)
      eye.position.set(eyeAt[0] * direction, eyeAt[1], eyeAt[2])
      this.head.add(eye)
      this.eyes.push(eye)
      if (lid) this.addLid(lid, eye.position)
      if (brow) this.addBrow(brow, direction)
    })
  }

  private makeEye({ white, iris, irisRadius, pupil, glow }: Eye): THREE.Group {
    const { eyeRadius } = this.rig
    const eye = new THREE.Group()
    eye.add(this.makeSmoothMesh(new THREE.SphereGeometry(eyeRadius, 24, 18), white, glow ?? 0.22))

    // 눈동자는 눈알보다 살짝 큰 공의 앞쪽만 잘라 얹는다
    const addDisc = (radius: number, color: string, discGlow: number, lift: number) => {
      const angle = Math.asin(Math.min(1, radius / eyeRadius))
      const geometry = new THREE.SphereGeometry(eyeRadius * lift, 20, 8, 0, Math.PI * 2, 0, angle)
      geometry.rotateX(Math.PI / 2)
      eye.add(this.makeSmoothMesh(geometry, color, discGlow))
    }
    if (iris && irisRadius) addDisc(irisRadius, iris, glow ?? 0.1, 1.012)
    if (pupil) addDisc(pupil, '#0a0605', 0.4, 1.024)
    return eye
  }

  private addLid(color: string, eyePosition: THREE.Vector3) {
    const radius = this.rig.eyeRadius * 1.07
    const lid = this.makeSmoothMesh(new THREE.SphereGeometry(radius, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), color)
    lid.position.copy(eyePosition)
    this.head.add(lid)
    this.lids.push(lid)
  }

  private addBrow({ color, at, width, radius }: NonNullable<Rig['brow']>, direction: Direction) {
    const geometry = new THREE.CapsuleGeometry(radius, width * 1.5, 6, 12)
    geometry.rotateZ(Math.PI / 2)
    const mesh = this.makeSmoothMesh(geometry, color)
    mesh.position.set(at[0] * direction, at[1], at[2])
    this.head.add(mesh)
    this.brows.push({ mesh, direction, restY: at[1] })
  }

  /** 카드를 드는 오른쪽 팔은 왼손을 뒤집어 쓰고, 가리키는 손이 필요 없다 */
  private makeArm(direction: Direction, meshes: Figure['meshes']): Arm {
    const { shoulder } = this.rig
    const handMeshes = direction < 0 ? meshes.hands : meshes.hands.slice(0, 2)
    const hands = handMeshes.map((mesh) => this.addPart(mesh, this.root))
    if (direction > 0) for (const hand of hands) hand.scale.x = -1
    return {
      direction,
      upper: this.addPart(meshes.upper, this.root),
      fore: this.addPart(meshes.fore, this.root),
      hands,
      shoulder: new THREE.Vector3(shoulder[0] * direction, shoulder[1] - WAIST, shoulder[2]),
    }
  }

  /** 자세대로 온몸을 움직인다. 불꽃을 띄울 손바닥의 자리를 돌려준다 */
  applyPose(pose: Pose, gaze: Gaze, isLaid: boolean): readonly [number, number, number] {
    const bodyForward = Math.min(pose.bodyForward, TABLE_FAR_EDGE - 0.06 - this.belly)
    this.root.position.set(0, pose.bodyLift, bodyForward)
    this.body.rotation.set(pose.torsoX, pose.torsoY, pose.torsoZ)
    this.body.scale.set(1 + pose.squash * 0.5, 1 - pose.squash * 0.5, 1 + pose.squash * 0.5)
    this.body.updateMatrix()
    this.applyFace(pose, gaze)

    const lowestHand = TABLE_HEIGHT + HAND_CLEARANCE - pose.bodyLift
    this.moveArm(this.freeArm, {
      position: [pose.freeX, Math.max(lowestHand, pose.freeY), pose.freeZ],
      turn: [pose.freeTurnX, pose.freeTurnY, pose.freeTurnZ],
      shape: pose.handShape,
    })
    const palmHeight = this.actor.palm ?? 0.18
    const palm = [handPoint.x, handPoint.y + pose.bodyLift + palmHeight, handPoint.z + bodyForward + 0.1] as const

    this.moveArm(this.cardArm, {
      position: [pose.cardX, Math.max(lowestHand, pose.cardY), pose.cardZ],
      turn: [pose.cardTurnX, pose.cardTurnY, pose.cardTurnZ],
      shape: isLaid ? OPEN_HAND : FIST,
    })
    this.heldCards.visible = !isLaid
    this.heldCards.position.set(handPoint.x - 0.02, handPoint.y + 0.2, handPoint.z - 0.03)
    return palm
  }

  /** 머리와 표정을 움직인다 */
  private applyFace(pose: Pose, { head, eyes }: Gaze) {
    this.head.rotation.set(pose.headX - head.y * 0.05, pose.headY + head.x * 0.18, pose.headZ)
    this.head.position.z = this.rig.neck[2] + pose.headForward
    this.jaw.rotation.x = Math.max(0, pose.jaw)
    for (const eye of this.eyes) eye.rotation.set(-pose.eyeY * 0.6, pose.eyeX * 0.55 + eyes.x * 0.2, 0)
    for (const lid of this.lids) lid.rotation.x = -0.35 + pose.lid * 1.75
    for (const { mesh, direction, restY } of this.brows) {
      mesh.position.y = restY + pose.browLift
      mesh.rotation.z = -pose.browAngle * direction
    }
  }

  /** 손을 목표에 두고 팔꿈치를 맞춘다. 실제로 닿은 손의 자리는 handPoint에 남는다 */
  private moveArm(arm: Arm, { position, turn, shape }: HandGoal) {
    shoulderPoint.copy(arm.shoulder).applyMatrix4(this.body.matrix)
    handPoint.set(...position)
    this.bendElbow(arm.direction)

    arm.upper.position.copy(shoulderPoint)
    arm.upper.quaternion.setFromUnitVectors(DOWN, armDirection.subVectors(elbowPoint, shoulderPoint).normalize())
    arm.fore.position.copy(elbowPoint)
    arm.fore.quaternion.setFromUnitVectors(DOWN, armDirection.subVectors(handPoint, elbowPoint).normalize())
    arm.hands.forEach((hand, index) => {
      hand.visible = index === shape
      hand.position.copy(handPoint)
      hand.rotation.set(turn[0], -turn[1] * arm.direction, -turn[2] * arm.direction)
    })
  }

  /** 어깨와 손의 자리에서 팔꿈치를 찾는다. 팔이 닿지 않으면 손을 당긴다 */
  private bendElbow(direction: Direction) {
    const [upperLength, foreLength] = this.rig.arm
    const longest = (upperLength + foreLength) * MAX_REACH
    armDirection.subVectors(handPoint, shoulderPoint)
    let distance = armDirection.length()
    if (distance > longest) {
      handPoint.copy(shoulderPoint).addScaledVector(armDirection.normalize(), longest)
      distance = longest
      armDirection.multiplyScalar(distance)
    }
    armDirection.divideScalar(distance)

    const along = (distance * distance + upperLength * upperLength - foreLength * foreLength) / (2 * distance)
    const outward = Math.sqrt(Math.max(0, upperLength * upperLength - along * along))
    // 팔꿈치는 바깥 아래 뒤쪽으로 굽는다
    elbowDirection.set(direction, -0.55, -0.35)
    elbowDirection.addScaledVector(armDirection, -elbowDirection.dot(armDirection)).normalize()
    elbowPoint.copy(shoulderPoint).addScaledVector(armDirection, along).addScaledVector(elbowDirection, outward)
  }
}
