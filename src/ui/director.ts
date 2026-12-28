/** 화면이 바라는 장면을 3D 무대에 옮긴다. 무대가 아직 없으면 준비되는 대로 옮긴다. */
import type { OpponentId } from '../core/config.ts'
import type { Stage } from '../stage/stage.ts'
import type { Cue } from '../stage/types.ts'

export interface Standing {
  cue: Cue
  /** 바뀌면 같은 몸짓이라도 처음부터 다시 한다 */
  beat?: string
  /** 상대의 투지 */
  heat?: number
  /** 이 장면에서 새로 태운 투지 */
  burn?: { by: 'me' | 'foe'; count: number } | undefined
  /** 가까이 당겨 보여 준다 */
  close?: boolean
}
export interface StandingFoe extends Standing {
  who: OpponentId
}
/** 인물이 설 자리와 장면 */
interface Placement {
  element: HTMLElement
  scene: StandingFoe
}

export class Director {
  private readonly canvas: HTMLCanvasElement
  /** 무대에 나온 인물을 화면에 알린다. null이면 아직이다 */
  private readonly onCast: (who: OpponentId | null) => void
  private readonly sizeObserver = new ResizeObserver(() => this.frameFoe())
  private stage: Stage | null = null
  private placement: Placement | null = null
  private nextFoe: OpponentId | null = null
  private castFoe: OpponentId | null = null
  /** 그래픽 연결이 끊겼는지 */
  private isContextLost = false
  private pace = 1
  private frameRate: number | null = null

  constructor(canvas: HTMLCanvasElement, onCast: (who: OpponentId | null) => void) {
    this.canvas = canvas
    this.onCast = onCast
    this.sizeObserver.observe(canvas)
    canvas.addEventListener('webglcontextlost', this.handleContextLost)
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored)
  }

  /** 준비된 무대에 그동안 바란 것을 모두 옮긴다 */
  openStage(stage: Stage) {
    this.stage = stage
    stage.setPace(this.pace)
    stage.setFrameRate(this.frameRate)
    stage.setAwake(this.placement !== null)
    this.frameFoe()
    if (this.placement) this.callFoe(this.placement.scene)
    if (this.nextFoe) stage.prepare(this.nextFoe)
  }

  closeStage() {
    // 무대를 치우면서 일부러 끊는 것은 알리지 않는다.
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost)
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored)
    this.sizeObserver.disconnect()
    this.stage?.dispose()
    this.stage = null
  }

  setPace(pace: number) {
    this.pace = pace
    this.stage?.setPace(pace)
  }

  setFrameRate(rate: number | null) {
    this.frameRate = rate
    this.stage?.setFrameRate(rate)
  }

  /** 곧 만날 상대를 미리 빚게 한다 */
  prepareFoe(who: OpponentId | null) {
    this.nextFoe = who
    if (who) this.stage?.prepare(who)
  }

  /** 인물을 자리에 세우거나, 이미 서 있으면 장면을 바꾼다 */
  placeFoe(element: HTMLElement, scene: StandingFoe) {
    const previous = this.placement
    this.placement = { element, scene }
    if (previous?.element !== element) this.moveToElement(previous?.element ?? null, element)
    this.frameFoe()
    if (!this.stage) return

    if (previous?.scene.who !== scene.who) {
      this.callFoe(scene)
      return
    }
    const isSameAct = previous.scene.cue === scene.cue && previous.scene.beat === scene.beat
    if (isSameAct) this.stage.setHeat(scene.heat ?? 0)
    else this.playScene(scene)
  }

  /** 자리를 비운다. 이미 다른 자리로 옮겼으면 그대로 둔다 */
  leaveElement(element: HTMLElement) {
    if (this.placement?.element !== element) return
    this.sizeObserver.unobserve(element)
    this.placement = null
    this.stage?.setAwake(false)
  }

  /** 끊긴 동안에는 초상을 보여 준다 */
  private readonly handleContextLost = () => {
    this.isContextLost = true
    this.onCast(null)
  }

  /** 연결이 돌아오면 three.js가 다시 그린 인물로 바꾼다 */
  private readonly handleContextRestored = () => {
    this.isContextLost = false
    this.onCast(this.castFoe)
  }

  private moveToElement(previous: HTMLElement | null, next: HTMLElement) {
    if (previous) this.sizeObserver.unobserve(previous)
    this.sizeObserver.observe(next)
    this.stage?.setAwake(true)
  }

  /** 인물을 무대로 부른다. 나올 때까지는 초상이 보인다 */
  private callFoe({ who }: StandingFoe) {
    this.castFoe = null
    this.onCast(null)
    this.stage?.castPuppet(who).then(
      (isOnStage) => {
        if (isOnStage) this.welcomeFoe(who)
      },
      (error: unknown) => console.warn('인물을 빚지 못해 초상을 보여 준다', error),
    )
  }

  /** 막 나온 인물에게 지금 장면을 시킨다. 부르는 사이 장면이 바뀌었을 수 있다 */
  private welcomeFoe(who: OpponentId) {
    if (this.placement?.scene.who !== who) return
    this.playScene(this.placement.scene)
    this.castFoe = who
    if (!this.isContextLost) this.onCast(who)
  }

  private playScene({ cue, heat = 0, burn }: StandingFoe) {
    this.stage?.playCue(cue)
    this.stage?.setHeat(heat)
    if (burn) this.stage?.burnHeat(burn.by, burn.count)
  }

  /** 카메라를 인물이 설 자리에 맞춘다 */
  private frameFoe() {
    if (!this.placement || !this.stage) return
    const { element, scene } = this.placement
    const canvasBox = this.canvas.getBoundingClientRect()
    const spotBox = element.getBoundingClientRect()
    const spotCenter = spotBox.left + spotBox.width / 2 - canvasBox.left
    this.stage.setShot({
      top: spotBox.top - canvasBox.top,
      bottom: spotBox.bottom - canvasBox.top,
      side: canvasBox.width ? spotCenter / canvasBox.width - 0.5 : 0,
      close: scene.close ?? false,
    })
  }
}
