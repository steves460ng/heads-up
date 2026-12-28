/** 선후공의 연출이 결과를 미리 흘리지 않는지, 저장이 이어지는지 */
import { describe, expect, it } from 'vitest'
import type { Action } from '../src/core/ai.ts'
import type { Battle } from '../src/core/battle.ts'
import { CONFIG } from '../src/core/config.ts'
import { makeGame, step, type Game, type GameAction } from '../src/core/run.ts'
import { parseSave, serialize, makeEmptySave } from '../src/core/save.ts'
import { getFoeAction, getShownBattle, listMoments } from '../src/ui/replay.ts'

/** 행동 하나를 적용한다 */
const play = (game: Game, action: GameAction) => step(game, action, 'd')
/** 첫 상대를 만난 때 */
const meetFirstFoe = (seed: number): Game => {
  const game = play(makeGame('d'), { type: 'newRun', seed, level: 1 })
  return play(game, { type: 'pickSkill', skill: game.run!.offer[0]! })
}
/** 투지를 태우는 행동. 0이면 참기 */
const makeBurn = (amount: number): Action => ({ type: 'burn', amount })
/** 첫 상대와 싸우기 시작한 때 */
const startFight = (seed: number) => play(meetFirstFoe(seed), { type: 'fight' })
/** 하는 중인 전투 */
const getBattle = (game: Game): Battle => game.run!.battle!
const SEEDS = Array.from({ length: 120 }, (_, seed) => seed)
/** 조건에 맞는 첫 전투를 시드를 바꿔 가며 찾는다 */
const findFight = (isWanted: (battle: Battle) => boolean) =>
  startFight(SEEDS.find((seed) => isWanted(getBattle(startFight(seed))))!)

describe('선후공 연출', () => {
  it('첫 라운드의 선공은 반반이고, 선공인 상대는 이미 행동했다', () => {
    const battles = SEEDS.map((seed) => getBattle(startFight(seed)))
    const led = battles.filter((battle) => battle.first === 'ai')
    expect(led.length).toBeGreaterThan(40)
    expect(led.length).toBeLessThan(80)
    expect(led.every((battle) => battle.opened)).toBe(true)
    expect(battles.filter((battle) => battle.first === 'player').every((battle) => !battle.opened)).toBe(true)
  })
  it('내가 선공이면 상대가 고민하고 답하며, 내가 후공이면 답을 고민하는 장면이 없다', () => {
    const lead = findFight((battle) => battle.first === 'player')
    const act: GameAction = { type: 'act', action: makeBurn(0) }
    expect(listMoments(act, getBattle(lead), getBattle(play(lead, act)))).toEqual(['think', 'reveal'])
    const follow = findFight((battle) => battle.first === 'ai' && !battle.result)
    expect(listMoments(act, getBattle(follow), getBattle(play(follow, act)))).toEqual(['mine', 'ponder', 'open'])
  })
  it('상대가 새 라운드를 열면 선공 동전이 앉고 1.5초(보통 속도) 넘게 기다린 뒤 행동한다', () => {
    const game = findFight((battle) => battle.first === 'ai' && !battle.result)
    expect(listMoments({ type: 'fight' }, null, getBattle(game))).toEqual(['toss', 'settle', 'open'])
    expect(CONFIG.speeds.normal.settle).toBeGreaterThanOrEqual(1500)
    const seen = getShownBattle(meetFirstFoe(0), getBattle(game), 'settle')
    expect(seen.opened).toBeNull()
    expect(seen.heat.ai).toBe(0)
  })
  it('내가 선공이면 동전을 기다리지 않고 고를 수 있다', () => {
    expect(listMoments({ type: 'fight' }, null, getBattle(findFight((battle) => battle.first === 'player')))).toEqual(
      [],
    )
  })
  it('내가 물러나면 상대의 행동을 보여 주지 않는다', () => {
    for (const first of ['player', 'ai'] as const) {
      const game = findFight((battle) => battle.first === first && !battle.result)
      const fold: GameAction = { type: 'act', action: { type: 'fold' } }
      expect(listMoments(fold, getBattle(game), getBattle(play(game, fold)))).toEqual([])
    }
  })
  it('상대가 고민하는 동안에는 이미 정해진 행동, 투지, 체력, 결과가 새지 않는다', () => {
    let openings = 0
    let folds = 0
    for (const seed of SEEDS) {
      let game = startFight(seed)
      for (let turn = 0; turn < 12 && game.run!.phase === 'battle'; turn++) {
        const before = game
        const action: GameAction = getBattle(game).result
          ? { type: 'continue' }
          : { type: 'act', action: makeBurn(turn % 2) }
        game = play(game, action)
        if (game.run!.phase !== 'battle') break
        const old = getBattle(before)
        const now = getBattle(game)
        for (const moment of listMoments(action, old, now)) {
          const seen = getShownBattle(before, now, moment)
          const burned = now.opened?.type === 'burn' ? now.opened.amount : 0
          expect(seen.result && seen.result !== old.result).toBeFalsy()
          expect(seen.hp).toEqual(old.hp)
          if (moment === 'mine' || moment === 'think') expect(seen.heat.ai).toBe(old.heat.ai)
          if (moment === 'mine') expect(getFoeAction(seen)).toEqual(old.opened)
          if (moment === 'toss' || moment === 'settle' || moment === 'ponder') {
            expect(seen.opened).toBeNull()
            expect(seen.heat.ai).toBe(seen.street === 0 ? now.heat.ai - burned : old.heat.ai)
          }
          if (moment === 'open') {
            openings++
            if (now.opened!.type === 'fold') folds++
            expect(getFoeAction(seen)).toEqual(now.opened)
          }
        }
      }
    }
    expect(openings).toBeGreaterThan(100)
    expect(folds).toBeGreaterThan(0)
  })
  it('내 답을 본 뒤 상대가 새 카드에서 바로 물러나도 내 행동이 연출에 남는다', () => {
    let folds = 0
    for (const seed of SEEDS) {
      let game = startFight(seed)
      for (let turn = 0; turn < 30 && game.run!.phase === 'battle'; turn++) {
        const old = getBattle(game)
        const action: GameAction = old.result
          ? { type: 'continue' }
          : { type: 'act', action: makeBurn((seed + turn) % 2) }
        const before = game
        game = play(game, action)
        // 방해받아 태울 수 없으면 아무 일도 없다. 참고 넘어간다.
        if (game === before) game = play(game, { type: 'act', action: makeBurn(0) })
        const isStillFighting = game !== before && game.run!.phase === 'battle'
        const wasHeld = getBattle(before).held === 'player'
        if (action.type !== 'act' || !isStillFighting || wasHeld) continue
        const now = getBattle(game)
        if (!listMoments(action, old, now).includes('mine')) continue
        expect(now.lastActions!.player).toEqual(action.action)
        if (now.opened?.type === 'fold') {
          folds++
          expect(getFoeAction(now)).toEqual({ type: 'fold' })
        }
      }
    }
    expect(folds).toBeGreaterThan(10)
  })
  it('상대가 새 라운드를 열자마자 물러나도 라운드 수와 기록에 남는다', () => {
    let opened = 0
    for (const seed of SEEDS) {
      let game = startFight(seed)
      for (let turn = 0; turn < 40 && game.run!.phase === 'battle'; turn++) {
        const before = game
        const previousResult = getBattle(game).result
        game = play(game, previousResult ? { type: 'continue' } : { type: 'act', action: makeBurn(3 * (turn % 2)) })
        const { result } = game.run!.phase === 'battle' ? getBattle(game) : { result: null }
        if (!previousResult || result?.kind !== 'fold') continue
        opened++
        expect(game.run!.stats.rounds).toBe(before.run!.stats.rounds + 1)
        expect(game.records.topDamage).toBe(Math.max(before.records.topDamage, result.damage))
      }
    }
    expect(opened).toBeGreaterThan(0)
  })
})

describe('선후공 저장', () => {
  const makeRawSave = (game: Game) => JSON.parse(serialize({ ...makeEmptySave(), ...game }))
  it('이어 해도 상대가 먼저 한 행동이 그대로다', () => {
    const game = findFight((battle) => battle.first === 'ai' && !battle.result)
    expect(parseSave(JSON.stringify(makeRawSave(game))).run).toEqual(game.run)
  })
  it('동시에 고르던 때의 저장은 내가 선공이 되어 이어진다', () => {
    const raw = makeRawSave(findFight((battle) => battle.first === 'player'))
    delete raw.run.battle.first
    delete raw.run.battle.opened
    expect(parseSave(JSON.stringify(raw)).run!.battle).toMatchObject({ first: 'player', opened: null })
  })
  it('상대가 선공인데 행동이 없는 저장은 버린다', () => {
    const raw = makeRawSave(findFight((battle) => battle.first === 'ai' && !battle.result))
    raw.run.battle.opened = null
    expect(parseSave(JSON.stringify(raw)).run).toBeNull()
  })
})
