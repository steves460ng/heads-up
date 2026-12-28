/** 이미 정해진 결과를 장면으로 나눠 차례로 보여 준다. */
import { useEffect, useRef, useState } from 'react'
import type { Battle, SkillUse } from '../core/battle.ts'
import { CONFIG } from '../core/config.ts'
import type { Game, GameAction } from '../core/run.ts'
import type { Settings } from '../core/settings.ts'
import { getEndCue, getMomentCue } from './cues.ts'
import { getShownBattle, listMoments, makeScene, type Moment, type PlayedMoment, type Scene } from './replay.ts'
import { playSound, type Cue } from './sound.ts'

/** 연출이 끝나고 이 시간(ms) 동안은 결과를 넘기지 않는다. 연출을 건너뛰려던 누름이 결과를 닫지 않게 한다. */
const REST_AFTER_END = 350
const SKIPPABLE: readonly PlayedMoment[] = ['skill', 'flip', 'strike']

interface Playing {
  /** 행동하기 전의 게임. 연출이 끝날 때까지 이것을 바탕으로 보여 준다 */
  before: Game
  /** 지금 연출하는 스킬 */
  use: SkillUse | null
  moment: PlayedMoment
}

/** 화면에 보여 줄 전투와 그 장면 */
interface Shown {
  battle: Battle
  moment: Moment
  scene: Scene | null
}

/** 장면의 차례와 시간을 맡고, 지금 보여 줄 전투를 알려 준다 */
export function useReplay(getSettings: () => Settings) {
  const [playing, setPlaying] = useState<Playing | null>(null)
  const timers = useRef<number[]>([])
  /** 연출이 끝날 때 낼 소리 */
  const endCue = useRef<Cue | null>(null)
  /** 연출이 마지막으로 끝난 시각 */
  const endedAt = useRef(-Infinity)
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const say = (cue: Cue | null) => {
    const { sound, speed } = getSettings()
    if (sound && cue) playSound(cue, CONFIG.speeds[speed].pace)
  }
  const clear = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setPlaying(null)
  }
  const end = () => {
    clear()
    endedAt.current = performance.now()
    say(endCue.current)
  }

  /** 장면마다 걸리는 시간에 맞춰 다음 장면을 예약한다 */
  const schedule = (moments: readonly PlayedMoment[], show: (moment: PlayedMoment) => void) => {
    const durations = CONFIG.speeds[getSettings().speed]
    let elapsed = 0
    show(moments[0]!)
    timers.current = moments.map((moment, index) => {
      elapsed += durations[moment]
      const following = moments[index + 1]
      return window.setTimeout(() => (following ? show(following) : end()), elapsed)
    })
  }

  /** 행동의 결과를 연출한다. 보여 줄 장면이 없으면 소리만 낸다 */
  const play = (action: GameAction, before: Game, after: Game) => {
    const run = after.run!
    const battle = run.phase === 'battle' ? run.battle : null
    const moments = listMoments(action, before.run?.battle ?? null, battle)
    const cue = getEndCue(action, run)
    if (!battle || !moments.length) {
      if (action.type === 'act') endedAt.current = performance.now()
      say(cue)
      return
    }

    endCue.current = cue
    const scene = makeScene(battle, null)
    const use = action.type === 'useSkill' ? action.use : null
    schedule(moments, (moment) => {
      setPlaying({ before, use, moment })
      // 부활하고 여는 라운드는 동전 소리 대신 부활 소리로 시작한다.
      const isReviving = action.type === 'revive' && moment === 'toss'
      say(isReviving ? { cue: 'revive' } : getMomentCue(moment, scene, battle))
    })
  }

  /** 지금 화면에 보여 줄 전투. 연출 중이면 아직 나오지 않은 것을 감춘다 */
  const getShown = (battle: Battle): Shown => {
    if (!playing) return { battle, moment: 'choose', scene: null }
    const { before, use, moment } = playing
    return { battle: getShownBattle(before, battle, moment), moment, scene: makeScene(battle, use) }
  }

  return {
    play,
    clear,
    getShown,
    isPlaying: () => timers.current.length > 0,
    hasJustEnded: () => performance.now() - endedAt.current < REST_AFTER_END,
    /** 스킬과 카드 공개만 건너뛴다. 상대의 행동은 놓치지 않게 끝까지 보여 준다 */
    skip: () => {
      if (playing && SKIPPABLE.includes(playing.moment)) end()
    },
  }
}
