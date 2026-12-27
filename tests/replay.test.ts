import { describe, expect, it } from 'vitest'
import type { Action } from '../src/core/ai.ts'
import type { Battle } from '../src/core/battle.ts'
import { CONFIG } from '../src/core/config.ts'
import { newGame, step, type Game, type GameAction } from '../src/core/run.ts'
import { parseSave, serialize, emptySave } from '../src/core/save.ts'
import { foeAction, shownBattle, stagesOf } from '../src/ui/replay.ts'

const go = (g: Game, a: GameAction) => step(g, a, 'd')
const atMeet = (seed: number): Game => {
  const g = go(newGame('d'), { type: 'newRun', seed, level: 1 })
  return go(g, { type: 'pickSkill', skill: g.run!.offer[0]! })
}
const burn = (amount: number): Action => ({ type: 'burn', amount })
const fight = (seed: number) => go(atMeet(seed), { type: 'fight' })
const battleOf = (g: Game): Battle => g.run!.battle!
const seeds = Array.from({ length: 120 }, (_, i) => i)
const find = (ok: (b: Battle) => boolean) => fight(seeds.find((s) => ok(battleOf(fight(s))))!)

describe('선후공 연출', () => {
  it('첫 라운드의 선공은 반반이고, 선공인 상대는 이미 행동했다', () => {
    const battles = seeds.map((s) => battleOf(fight(s)))
    const led = battles.filter((b) => b.first === 'ai')
    expect(led.length).toBeGreaterThan(40)
    expect(led.length).toBeLessThan(80)
    expect(led.every((b) => b.opened)).toBe(true)
    expect(battles.filter((b) => b.first === 'player').every((b) => !b.opened)).toBe(true)
  })
  it('내가 선공이면 상대가 고민하고 답하며, 내가 후공이면 답을 고민하는 장면이 없다', () => {
    const lead = find((b) => b.first === 'player')
    const act: GameAction = { type: 'act', action: burn(0) }
    expect(stagesOf(act, battleOf(lead), battleOf(go(lead, act)))).toEqual(['think', 'reveal'])
    const follow = find((b) => b.first === 'ai' && !b.result)
    expect(stagesOf(act, battleOf(follow), battleOf(go(follow, act)))).toEqual(['mine', 'ponder', 'open'])
  })
  it('상대가 새 라운드를 열면 선공 동전이 앉고 1.5초(보통 속도) 넘게 기다린 뒤 행동한다', () => {
    const g = find((b) => b.first === 'ai' && !b.result)
    expect(stagesOf({ type: 'fight' }, null, battleOf(g))).toEqual(['toss', 'settle', 'open'])
    expect(CONFIG.speeds.normal.settle).toBeGreaterThanOrEqual(1500)
    const seen = shownBattle(atMeet(0), battleOf(g), 'settle')
    expect(seen.opened).toBeNull()
    expect(seen.heat.ai).toBe(0)
  })
  it('내가 선공이면 동전을 기다리지 않고 고를 수 있다', () => {
    expect(stagesOf({ type: 'fight' }, null, battleOf(find((b) => b.first === 'player')))).toEqual([])
  })
  it('내가 물러나면 상대의 행동을 보여 주지 않는다', () => {
    for (const first of ['player', 'ai'] as const) {
      const g = find((b) => b.first === first && !b.result)
      const fold: GameAction = { type: 'act', action: { type: 'fold' } }
      expect(stagesOf(fold, battleOf(g), battleOf(go(g, fold)))).toEqual([])
    }
  })
  it('상대가 고민하는 동안에는 이미 정해진 행동, 투지, 체력, 결과가 새지 않는다', () => {
    let openings = 0
    let folds = 0
    for (const seed of seeds) {
      let g = fight(seed)
      for (let i = 0; i < 12 && g.run!.phase === 'battle'; i++) {
        const before = g
        const action: GameAction = battleOf(g).result ? { type: 'continue' } : { type: 'act', action: burn(i % 2) }
        g = go(g, action)
        if (g.run!.phase !== 'battle') break
        const [old, now] = [battleOf(before), battleOf(g)]
        for (const stage of stagesOf(action, old, now)) {
          const seen = shownBattle(before, now, stage)
          expect(seen.result && seen.result !== old.result).toBeFalsy()
          expect(seen.hp).toEqual(old.hp)
          if (stage === 'mine' || stage === 'think') expect(seen.heat.ai).toBe(old.heat.ai)
          if (stage === 'mine') expect(foeAction(seen)).toEqual(old.opened)
          if (stage === 'toss' || stage === 'settle' || stage === 'ponder') {
            expect(seen.opened).toBeNull()
            expect(seen.heat.ai).toBe(seen.street === 0 ? now.heat.ai - (now.opened!.type === 'burn' ? now.opened!.amount : 0) : old.heat.ai)
          }
          if (stage === 'open') {
            openings++
            if (now.opened!.type === 'fold') folds++
            expect(foeAction(seen)).toEqual(now.opened)
          }
        }
      }
    }
    expect(openings).toBeGreaterThan(100)
    expect(folds).toBeGreaterThan(0)
  })
  it('내 답을 본 뒤 상대가 새 카드에서 바로 물러나도 내 행동이 연출에 남는다', () => {
    let folds = 0
    for (const seed of seeds) {
      let g = fight(seed)
      for (let i = 0; i < 30 && g.run!.phase === 'battle'; i++) {
        const old = battleOf(g)
        const action: GameAction = old.result ? { type: 'continue' } : { type: 'act', action: burn((seed + i) % 2) }
        const before = g
        g = go(g, action)
        // 방해받아 태울 수 없으면 아무 일도 없다. 참고 넘어간다.
        if (g === before) g = go(g, { type: 'act', action: burn(0) })
        if (g === before || action.type !== 'act' || battleOf(before).held === 'player' || g.run!.phase !== 'battle') continue
        const now = battleOf(g)
        if (!stagesOf(action, old, now).includes('mine')) continue
        expect(now.lastActions!.player).toEqual(action.action)
        if (now.opened?.type === 'fold') {
          folds++
          expect(foeAction(now)).toEqual({ type: 'fold' })
        }
      }
    }
    expect(folds).toBeGreaterThan(10)
  })
  it('상대가 새 라운드를 열자마자 물러나도 라운드 수와 기록에 남는다', () => {
    let opened = 0
    for (const seed of seeds) {
      let g = fight(seed)
      for (let i = 0; i < 40 && g.run!.phase === 'battle'; i++) {
        const before = g
        const was = battleOf(g).result
        g = go(g, was ? { type: 'continue' } : { type: 'act', action: burn(3 * (i % 2)) })
        const { result } = g.run!.phase === 'battle' ? battleOf(g) : { result: null }
        if (!was || result?.kind !== 'fold') continue
        opened++
        expect(g.run!.stats.rounds).toBe(before.run!.stats.rounds + 1)
        expect(g.records.topDamage).toBe(Math.max(before.records.topDamage, result.damage))
      }
    }
    expect(opened).toBeGreaterThan(0)
  })
})

describe('선후공 저장', () => {
  const save = (g: Game) => JSON.parse(serialize({ ...emptySave(), ...g }))
  it('이어 해도 상대가 먼저 한 행동이 그대로다', () => {
    const g = find((b) => b.first === 'ai' && !b.result)
    expect(parseSave(JSON.stringify(save(g))).run).toEqual(g.run)
  })
  it('동시에 고르던 때의 저장은 내가 선공이 되어 이어진다', () => {
    const raw = save(find((b) => b.first === 'player'))
    delete raw.run.battle.first
    delete raw.run.battle.opened
    expect(parseSave(JSON.stringify(raw)).run!.battle).toMatchObject({ first: 'player', opened: null })
  })
  it('상대가 선공인데 행동이 없는 저장은 버린다', () => {
    const raw = save(find((b) => b.first === 'ai' && !b.result))
    raw.run.battle.opened = null
    expect(parseSave(JSON.stringify(raw)).run).toBeNull()
  })
})
