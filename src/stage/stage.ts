/** 3D 무대의 진행을 맡는다: 인물 부르기, 동작과 불꽃 알리기, 매 프레임 그리기. 화면 문구와 규칙은 모른다. */
import * as THREE from 'three'
import { StageCamera, type Shot } from './camera.ts'
import { Fire, type Side } from './flames.ts'
import { createPacer, SlowFrameWatcher } from './frames.ts'
import { createInkMaterial, createPaintMaterial, type PaintUniforms } from './materials.ts'
import { Poser } from './poser.ts'
import { Puppet, type PuppetMaterials } from './puppet.ts'
import { loadTexture, Scenery } from './scenery.ts'
import type { Actor, Cue, Figure } from './types.ts'

export type { Shot }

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

const MAX_PIXEL_RATIO = 2
/** 버거운 기기에서 한 번에 낮추는 해상도 배율 */
const PIXEL_RATIO_STEP = 0.5
/** 탭을 옮겼다 와도 한 번에 이보다 많이 흐르지 않게 한다(초) */
const MAX_STEP_SECONDS = 0.05
const HIT_SHAKE = 0.16
const SLAM_SHAKE = 0.14
const NO_LOOK = { x: 0, y: 0 }

/** 인물의 재질이 함께 쓰는 값을 처음 상태로 만든다 */
function createUniforms(): PaintUniforms {
  return {
    key: { value: new THREE.Color('#fff') },
    fill: { value: new THREE.Color('#445') },
    rim: { value: new THREE.Color('#f80') },
    fire: { value: new THREE.Color('#f80') },
    heat: { value: 0 },
    hit: { value: 0 },
    fade: { value: 0 },
    time: { value: 0 },
  }
}

export class Stage {
  private readonly canvas: HTMLCanvasElement
  private readonly kit: StageKit
  /** 움직임을 줄인 화면인지 */
  private readonly isStill = matchMedia('(prefers-reduced-motion: reduce)').matches
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new StageCamera(this.isStill)
  private readonly uniforms = createUniforms()
  private readonly materials: PuppetMaterials
  private readonly scenery: Scenery
  private readonly fire: Fire
  private readonly poser = new Poser(this.isStill)

  private readonly puppets = new Map<string, Promise<Puppet>>()
  private currentPuppet: { who: string; puppet: Puppet } | null = null
  /** 마지막으로 부른 인물. 빚는 사이 다른 인물을 부르면 달라진다 */
  private wantedWho = ''

  private pixelRatio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO)
  private readonly isFrameDue = createPacer()
  private readonly slowFrames = new SlowFrameWatcher()
  private readonly sizeObserver = new ResizeObserver(() => this.resize())
  private frameRate: number | null = null
  private lastFrameAt = performance.now()
  /** 무대가 흐른 시간(초) */
  private time = 0
  /** 동작의 길이에 곱하는 값. 클수록 느리다 */
  private pace = 1
  private isAwake = true
  private isPageVisible = true
  private isDisposed = false

  constructor(canvas: HTMLCanvasElement, kit: StageKit) {
    this.canvas = canvas
    this.kit = kit
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(this.pixelRatio)
    this.scene.background = new THREE.Color('#0b0f12')

    const paint = createPaintMaterial(this.uniforms)
    const ink = createInkMaterial()
    this.scenery = new Scenery(this.scene, kit.table, kit.edge)
    this.fire = new Fire(this.scene, this.uniforms.time)
    this.materials = { paint, ink, cardBack: loadTexture(kit.cardBack) }

    this.renderer.setAnimationLoop(this.runFrame)
    this.sizeObserver.observe(canvas)
    this.resize()
    addEventListener('pointermove', this.followPointer)
    document.addEventListener('visibilitychange', this.checkVisibility)
  }

  /** 곧 나올 인물을 미리 빚어 둔다. 실패해도 부를 때 다시 해 보므로 알리지 않는다 */
  prepare(who: string) {
    this.preparePuppet(who).catch(() => {})
  }

  /** 인물을 부른다. 다 빚어 화면에 나오면 끝난다. 그사이 다른 인물을 부르면 false */
  async castPuppet(who: string): Promise<boolean> {
    this.wantedWho = who
    if (this.currentPuppet?.who === who) return true
    if (this.currentPuppet) this.currentPuppet.puppet.root.visible = false
    this.currentPuppet = null

    const puppet = await this.preparePuppet(who)
    if (this.wantedWho !== who || this.isDisposed) return false

    this.currentPuppet = { who, puppet }
    puppet.root.visible = true
    this.poser.startActor(puppet.actor)
    this.fire.heat = 0
    this.applyLight(puppet.actor.light)
    this.scenery.showBackdrop(this.kit.backdrop(who))
    this.uniforms.fade.value = 0
    this.uniforms.hit.value = 0
    return true
  }

  /** 인물에게 동작을 시킨다. idle은 새 라운드의 처음 자세로 되돌린다 */
  playCue(name: Cue) {
    if (!this.currentPuppet) return
    if (name === 'idle') {
      this.poser.returnToIdle()
      return
    }
    this.poser.startAct(this.currentPuppet.puppet.actor, name)
    if (name !== 'hit' && name !== 'fall') return
    this.uniforms.hit.value = 1
    this.camera.resetShake(HIT_SHAKE)
  }

  setHeat(heat: number) {
    this.fire.setHeat(heat)
  }

  /** 새로 태운 투지를 보여 준다. 하나면 불꽃 하나, 둘이면 불기둥, 셋이면 무대를 덮는다 */
  burnHeat(by: Side, count: number) {
    if (!count) return
    this.fire.startSurge(by, count)
    if (count > 1) this.camera.startShake(count * 0.06)
  }

  shakeCamera(amount: number) {
    this.camera.startShake(amount)
  }

  setShot(shot: Shot) {
    this.camera.setShot(shot)
  }

  setPace(pace: number) {
    this.pace = pace
  }

  /** 초당 그릴 횟수를 정한다. null이면 화면이 되는 만큼 그린다 */
  setFrameRate(rate: number | null) {
    this.frameRate = rate
    this.slowFrames.reset()
  }

  /** 인물이 나오지 않는 화면에서는 쉰다 */
  setAwake(isAwake: boolean) {
    this.isAwake = isAwake
  }

  /** 점검용: 시간을 직접 흘린다 */
  advanceTime(seconds: number) {
    this.resize()
    this.camera.jumpToShot()
    for (let frame = 0; frame < seconds * 60; frame++) this.step(1 / 60)
    this.draw()
  }

  dispose() {
    this.isDisposed = true
    this.renderer.setAnimationLoop(null)
    this.sizeObserver.disconnect()
    removeEventListener('pointermove', this.followPointer)
    document.removeEventListener('visibilitychange', this.checkVisibility)
    this.renderer.dispose()
    // 그래픽 메모리를 한꺼번에 돌려준다
    this.renderer.forceContextLoss()
  }

  /** 인물을 빚는다. 이미 빚었거나 빚는 중이면 그것을 돌려준다 */
  private preparePuppet(who: string): Promise<Puppet> {
    const prepared = this.puppets.get(who)
    if (prepared) return prepared

    const making = this.kit.sculpt(who).then((figure) => {
      const puppet = new Puppet(this.kit.actors[who]!, figure, this.materials)
      puppet.root.visible = false
      this.scene.add(puppet.root)
      return puppet
    })
    // 실패한 것을 지워 다음에 다시 빚어 본다
    making.catch(() => this.puppets.delete(who))
    this.puppets.set(who, making)
    return making
  }

  private applyLight(light: Actor['light']) {
    this.uniforms.key.value.set(light.key)
    this.uniforms.fill.value.set(light.fill)
    this.uniforms.rim.value.set(light.rim)
    this.uniforms.fire.value.set(light.fire)
    this.fire.setFoeColor(light.fire)
  }

  private resize() {
    const { clientWidth, clientHeight } = this.canvas
    if (!clientWidth || !clientHeight) return
    this.renderer.setSize(clientWidth, clientHeight, false)
    this.camera.setSize(clientWidth, clientHeight)
  }

  private readonly followPointer = (event: PointerEvent) => this.camera.followPointer(event)

  private readonly checkVisibility = () => {
    this.isPageVisible = !document.hidden
  }

  /** 화면이 부를 때마다 한 프레임을 그린다 */
  private readonly runFrame = (now: number) => {
    const canDraw = this.isAwake && this.isPageVisible && this.currentPuppet && this.camera.hasSize
    if (!canDraw) {
      this.lastFrameAt = now
      return
    }
    if (!this.isFrameDue(now, this.frameRate)) return

    const milliseconds = now - this.lastFrameAt
    this.lastFrameAt = now
    if (this.slowFrames.checkFrame(milliseconds, this.frameRate)) this.lowerResolution()

    const seconds = Math.min(MAX_STEP_SECONDS, milliseconds / 1000)
    this.camera.moveCloser(seconds)
    this.step(seconds)
    this.draw()
  }

  /** 버거운 기기에서는 해상도를 낮춘다 */
  private lowerResolution() {
    if (this.pixelRatio <= 1) return
    this.pixelRatio = Math.max(1, this.pixelRatio - PIXEL_RATIO_STEP)
    this.renderer.setPixelRatio(this.pixelRatio)
    this.resize()
  }

  private draw() {
    this.camera.place(this.time)
    this.renderer.render(this.scene, this.camera.view)
  }

  /** 시간을 흘려 자세, 불꽃, 빛을 바꾼다 */
  private step(seconds: number) {
    const { puppet } = this.currentPuppet!
    this.time += seconds
    this.uniforms.time.value = this.isStill ? 1 : this.time

    this.movePuppet(puppet, seconds)
    this.fire.update({
      seconds,
      pace: this.pace,
      palmFire: this.poser.pose.fire,
      hasFallen: this.poser.hasFallen,
    })
    this.scenery.setDimness(this.fire.dimness)
    this.updateLight(seconds)
    this.camera.fadeShake(seconds)
    this.fire.updateEmbers(this.isStill ? 0 : this.time)
  }

  private movePuppet(puppet: Puppet, seconds: number) {
    const hasSlammed = this.poser.advance(puppet.actor, seconds, this.pace)
    if (hasSlammed) {
      this.camera.startShake(SLAM_SHAKE)
      this.fire.kick = 1
    }
    const pose = this.poser.makeLivelyPose(puppet.actor, seconds, this.time)
    const { look } = this.camera
    const palm = puppet.applyPose(pose, { head: this.isStill ? NO_LOOK : look, eyes: look }, this.poser.isLaid)
    this.fire.movePalmFlame(...palm)
  }

  /** 불빛과 번쩍임, 쓰러졌을 때의 어둠을 바꾼다 */
  private updateLight(seconds: number) {
    const { heat, hit, fade } = this.uniforms
    heat.value = this.fire.getGlow(this.poser.pose.fire)
    hit.value *= 0.004 ** seconds
    if (this.poser.hasFallen) fade.value += (0.6 - fade.value) * Math.min(1, seconds * 1.2)
    else fade.value *= 0.05 ** seconds
  }
}
