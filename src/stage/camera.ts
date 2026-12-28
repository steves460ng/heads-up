/** 인물을 화면의 빈자리에 담는 카메라. 다가가기, 흔들림, 마우스 따라 보기를 맡는다. */
import * as THREE from 'three'

/** 인물을 담을 자리. 화면의 위아래 px, 옆으로 비키는 정도(폭의 비율), 가까이 당기는지 */
export interface Shot {
  top: number
  bottom: number
  side?: number
  close?: boolean
}

/** 인물을 담을 자리가 이보다 낮아지지 않게 한다(px) */
const MIN_ROOM = 80
/** 이보다 작은 흔들림은 멈춘 것으로 본다 */
const MIN_SHAKE = 0.002
/** 마우스를 따라가는 빠르기 */
const LOOK_SPEED = 0.12

export class StageCamera {
  readonly view = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
  /** 마우스가 화면 가운데에서 벗어난 정도 -1~1 */
  readonly look = { x: 0, y: 0 }
  private readonly size = { width: 0, height: 0 }
  private readonly isStill: boolean
  private shot: Required<Shot> = { top: 0, bottom: 1, side: 0, close: false }
  private shake = 0
  /** 지금 다가간 정도 0~1 */
  private closeness = 0
  private side = 0

  constructor(isStill: boolean) {
    this.isStill = isStill
  }

  get hasSize(): boolean {
    return this.size.width > 0
  }

  setSize(width: number, height: number) {
    this.size.width = width
    this.size.height = height
    this.view.aspect = width / height
  }

  setShot(shot: Shot) {
    this.shot = { side: 0, close: false, ...shot }
  }

  /** 마우스 쪽으로 조금씩 시선을 옮긴다 */
  followPointer(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    this.look.x += ((event.clientX / innerWidth) * 2 - 1 - this.look.x) * LOOK_SPEED
    this.look.y += ((event.clientY / innerHeight) * 2 - 1 - this.look.y) * LOOK_SPEED
  }

  /** 적어도 이만큼은 흔들리게 한다 */
  startShake(amount: number) {
    if (this.isStill) return
    this.shake = Math.max(this.shake, amount)
  }

  /** 하던 흔들림과 상관없이 이만큼 흔든다 */
  resetShake(amount: number) {
    if (!this.isStill) this.shake = amount
  }

  fadeShake(seconds: number) {
    this.shake = this.shake < MIN_SHAKE ? 0 : this.shake * 0.012 ** seconds
  }

  /** 당길지 말지에 맞춰 부드럽게 다가가거나 물러난다 */
  moveCloser(seconds: number) {
    const speed = this.isStill ? 99 : 3.2
    this.closeness += (Number(this.shot.close) - this.closeness) * Math.min(1, seconds * speed)
  }

  jumpToShot() {
    this.closeness = Number(this.shot.close)
  }

  /** 카메라를 놓는다. time은 무대가 흐른 시간(초) */
  place(time: number) {
    const { width, height } = this.size
    const { top, bottom, side } = this.shot
    const room = Math.max(MIN_ROOM, bottom - top)
    const distance = 10.5 - this.closeness * 1.2
    // 인물이 차지할 높이. 폭이 좁으면 더 멀리 선다
    const figureHeight = Math.max(4.35, (5.3 * room) / width) - this.closeness * 0.55
    this.view.fov = (2 * Math.atan((figureHeight * height) / room / 2 / distance) * 180) / Math.PI

    const driftX = this.isStill ? 0 : Math.sin(time * 0.3) * 0.12 + this.look.x * 0.35
    const driftY = this.isStill ? 0 : this.look.y * 0.12
    const jolt = () => (Math.random() - 0.5) * this.shake
    this.view.position.set(driftX + jolt(), 1.35 + driftY + jolt(), distance)
    this.view.lookAt(0, 0.3 + this.closeness * 0.2, 0)

    this.side += (side - this.side) * (this.isStill ? 1 : 0.06)
    this.view.setViewOffset(width, height, -this.side * width, height / 2 - (top + bottom) / 2, width, height)
    this.view.updateProjectionMatrix()
  }
}
