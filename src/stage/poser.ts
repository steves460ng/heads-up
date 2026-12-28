/** 인물의 자세를 정한다: 동작의 마디를 따라가고, 용수철처럼 부드럽게 옮기고, 살아 있는 버릇을 더한다. */
import { BASE_POSE, type Actor, type Cue, type Key, type Pose } from './types.ts'

interface Act {
  name: Cue
  /** 시작한 뒤 흐른 시간(초) */
  time: number
  keys: readonly Key[]
  /** 이미 지난 마디의 번호. 같은 마디에서 두 번 내리치지 않게 한다 */
  lastKey: number
}

/** 카드를 엎은 뒤 라운드가 끝날 때까지의 왼손 */
const LAID_POSE: Partial<Pose> = { cardY: -1.24, cardZ: 1.35, cardTurnX: -Math.PI / 2, cardTurnY: Math.PI }
/** 끝난 뒤에도 그 자세로 남는 동작 */
const HELD_CUES: readonly Cue[] = ['think', 'show', 'fold', 'fall']
const CHANNELS = Object.keys(BASE_POSE) as (keyof Pose)[]
/** 뻣뻣한 용수철이 튀어 나가지 않게 한 프레임을 나누는 수 */
const SPRING_STEPS = 4
/** 움직임을 줄인 화면에서는 동작이 이미 끝난 때부터 보여 준다(초) */
const FINISHED_TIME = 9
/** 패를 보여 줄 때 카드가 손을 떠나는 때(초) */
const SHOW_RELEASE_TIME = 0.25
/** 눈을 감고 있는 시간(초) */
const BLINK_TIME = 0.13

export class Poser {
  /** 카드를 식탁에 내려놓았는지 */
  isLaid = false
  hasFallen = false
  pose: Pose = { ...BASE_POSE }
  private speeds: Pose = { ...BASE_POSE }
  private act: Act | null = null
  private timeToBlink = 2
  /** 움직임을 줄인 화면인지 */
  private readonly isStill: boolean

  constructor(isStill: boolean) {
    this.isStill = isStill
  }

  /** 새 인물의 처음 자세로 바꾼다 */
  startActor(actor: Actor) {
    this.returnToIdle()
    this.pose = { ...BASE_POSE, ...actor.idle }
    for (const channel of CHANNELS) this.speeds[channel] = 0
  }

  /** 하던 동작을 멈추고 카드를 다시 든다 */
  returnToIdle() {
    this.act = null
    this.isLaid = false
    this.hasFallen = false
  }

  /** 동작을 시작한다 */
  startAct(actor: Actor, name: Exclude<Cue, 'idle'>) {
    this.act = { name, time: this.isStill ? FINISHED_TIME : 0, keys: actor.acts[name], lastKey: -1 }
    this.hasFallen = name === 'fall'
    if (name === 'fall' || name === 'fold') this.isLaid = true
  }

  /** 시간을 흘린다. 이번에 식탁을 내리쳤으면 true */
  advance(actor: Actor, seconds: number, pace: number): boolean {
    const restPose: Pose = { ...BASE_POSE, ...actor.idle, ...(this.isLaid ? LAID_POSE : null) }
    const { goal, hasSlammed } = this.followAct(restPose, seconds / pace)
    this.moveToward(goal, actor, seconds, pace)
    return hasSlammed
  }

  /** 지난 마디를 차례로 겹쳐 지금 향할 자세를 구한다 */
  private followAct(restPose: Pose, seconds: number): { goal: Pose; hasSlammed: boolean } {
    const { act } = this
    if (!act) return { goal: restPose, hasSlammed: false }

    act.time += seconds
    let goal = { ...restPose }
    let hasSlammed = false
    act.keys.forEach(([at, change, slam], index) => {
      if (act.time < at) return
      // 빈 마디는 원래 자세로 돌아가라는 뜻이다
      const isReturn = Object.keys(change).length === 0
      goal = isReturn ? { ...restPose } : { ...goal, ...change }
      if (index <= act.lastKey) return
      act.lastKey = index
      if (slam && !this.isStill) hasSlammed = true
    })
    this.finishAct(act)
    return { goal, hasSlammed }
  }

  /** 다 끝난 동작을 치운다 */
  private finishAct(act: Act) {
    if (act.name === 'show' && act.time > SHOW_RELEASE_TIME) this.isLaid = true
    const [lastKeyTime] = act.keys.at(-1)!
    if (!HELD_CUES.includes(act.name) && act.time > lastKeyTime + 0.1) this.act = null
  }

  /** 지금 자세를 목표 쪽으로 옮긴다 */
  private moveToward(goal: Pose, actor: Actor, seconds: number, pace: number) {
    const stiffness = actor.spring / pace
    const damping = 2 * Math.sqrt(stiffness) * actor.damping
    for (const channel of CHANNELS) {
      // 손의 모양은 중간이 없다
      if (this.isStill || channel === 'handShape') this.pose[channel] = goal[channel]
      else if (channel === 'fire') this.pose.fire += (goal.fire - this.pose.fire) * Math.min(1, seconds * 14)
      else this.springToward(channel, goal[channel], stiffness, damping, seconds)
    }
  }

  /** 자세의 한 값을 용수철처럼 당긴다 */
  private springToward(channel: keyof Pose, goal: number, stiffness: number, damping: number, seconds: number) {
    const stepSeconds = seconds / SPRING_STEPS
    for (let step = 0; step < SPRING_STEPS; step++) {
      const pull = (goal - this.pose[channel]) * stiffness - this.speeds[channel] * damping
      this.speeds[channel] += pull * stepSeconds
      this.pose[channel] += this.speeds[channel] * stepSeconds
    }
  }

  /** 숨쉬기, 떨림, 눈 깜박임을 더한 자세를 돌려준다. time은 무대가 흐른 시간(초) */
  makeLivelyPose(actor: Actor, seconds: number, time: number): Pose {
    const pose = { ...this.pose }
    if (this.isStill || this.hasFallen) return pose

    const { breath, sway, nod = 0, dart = 0, shiver = 0, chatter = 0, wobble = 0 } = actor.life
    const breathWave = Math.sin(time * breath[0])
    pose.bodyLift += breathWave * breath[1]
    pose.headX -= breathWave * breath[1] * 0.9
    pose.cardY += Math.sin(time * breath[0] + 0.5) * breath[1] * 0.5 + Math.sin(time * 23) * shiver
    pose.headZ += Math.sin(time * sway[0]) * sway[1]
    pose.headY += Math.sin(time * sway[0] * 0.77) * nod + Math.sin(time * 27) * shiver
    pose.eyeX += Math.sin(time * 0.6) > 0 ? Math.sign(Math.sin(time * 1.7)) * dart : 0
    pose.squash += Math.sin(time * 2.3) * wobble
    if (Math.sin(time * 0.8) > 0.75) pose.jaw += Math.max(0, Math.sin(time * 26)) * chatter
    this.blink(pose, seconds)
    return pose
  }

  /** 가끔 눈을 감는다 */
  private blink(pose: Pose, seconds: number) {
    this.timeToBlink -= seconds
    if (this.timeToBlink < BLINK_TIME) pose.lid = Math.max(pose.lid, 1)
    if (this.timeToBlink < 0) this.timeToBlink = 1.6 + Math.random() * 3
  }
}
