/** 런의 진행과 저장: 스킬 고르기, 거래소, 부활, 난이도, 옛 저장 옮기기 */
import { describe, expect, it } from 'vitest'
import { canFold, getCatchPercent, getMaxBurn, listSkillOptions, type Battle } from '../src/core/battle.ts'
import {
  ACTIVE_SKILLS,
  BASE_LEVEL,
  COMMON_SKILLS,
  CONFIG,
  getFoeHp,
  LEVELS,
  MAX_LEVEL,
  RARE_SKILL,
  STAGES,
  type SkillId,
} from '../src/core/config.ts'
import { makeRecords } from '../src/core/records.ts'
import { makeRng, type Rng } from '../src/core/rng.ts'
import {
  canBuy,
  isFull,
  listItemsOnShelf,
  formatLocalDate,
  makeGame,
  makeNoUses,
  getSkillOfItem,
  countRevivesLeftToday,
  step,
  type Game,
  type GameAction,
  type Run,
} from '../src/core/run.ts'
import {
  makeEmptySave,
  isNewer,
  KEPT_KEY,
  loadSave,
  SAVE_KEY,
  setAside,
  parseSave,
  readSave,
  SAVE_VERSION,
  serialize,
  writeSave,
} from '../src/core/save.ts'
import { parseCards } from './helpers.ts'

const TODAY = '2026-05-01'
/** 기준 난이도의 새 런 */
const startNewRun = (seed = 1): Game =>
  step({ ...makeGame(TODAY), cleared: BASE_LEVEL - 1 }, { type: 'newRun', seed, level: BASE_LEVEL }, TODAY)
/** 행동을 차례로 적용한다 */
const play = (game: Game, ...actions: GameAction[]) =>
  actions.reduce((current, action) => step(current, action, TODAY), game)
/** 런의 일부만 바꾼다 */
const patchRun = (game: Game, changes: Partial<Run>): Game => ({ ...game, run: { ...game.run!, ...changes } })
/** 하던 전투의 일부만 바꾼다 */
const patchBattle = (game: Game, changes: Partial<Battle>) =>
  patchRun(game, { battle: { ...game.run!.battle!, ...changes } })
/** 전투를 바로 끝낸다 */
const finishBattle = (game: Game, player: number, ai: number) =>
  play(patchBattle(game, { hp: { player, ai }, result: { kind: 'tie' } }), { type: 'continue' })

/** 원하는 스킬이 후보에 나오게 한다 */
const offerSkills = (game: Game, ...skills: SkillId[]) => patchRun(game, { offer: skills })
/** 스킬 하나로 첫 상대와 싸우는 중 */
const enterBattle = (skill: SkillId = 'addCard') =>
  play(offerSkills(startNewRun(), skill), { type: 'pickSkill', skill }, { type: 'fight' })
/** 두 번째 상대까지 이긴 뒤의 거래소. 스킬은 addCard를 팔고, 희귀 스킬은 없다. */
const enterExchange = (
  hp = 30,
  second: SkillId = 'raiseRank',
  stock: Run['stock'] = { skill: 'addCard', rare: false },
) =>
  patchRun(
    finishBattle(
      play(
        offerSkills(finishBattle(enterBattle('changeSuit'), 1, 0), second),
        { type: 'pickSkill', skill: second },
        { type: 'fight' },
      ),
      1,
      0,
    ),
    { hp, stock },
  )

describe('런', () => {
  it('일반 스킬 3개 중 1개를 고르고, 소개를 본 뒤 체력 20인 상대와 싸운다', () => {
    const fresh = startNewRun()
    expect(new Set(fresh.run!.offer).size).toBe(3)
    const { run } = enterBattle()
    expect(run).toMatchObject({ phase: 'battle', skills: ['addCard'], stage: 0 })
    expect(run!.battle).toMatchObject({ opponent: run!.foes[0], hp: { player: 50, ai: 20 }, energy: 3 })
  })
  it('상대는 단계마다 정해진 무리에서 고루 나오고, 겹치지 않으며, 마지막은 항상 지배자다', () => {
    const met = STAGES.map(() => new Set<string>())
    for (let seed = 0; seed < 300; seed++) {
      const { foes } = startNewRun(seed).run!
      expect(new Set(foes).size).toBe(5)
      foes.forEach((foe, stage) => met[stage]!.add(foe))
    }
    expect(met.map((foes) => [...foes].sort())).toEqual(STAGES.map((stage) => [...stage.pool].sort()))
    expect(STAGES[4]!.pool).toEqual(['ruler'])
  })
  it('제시한 스킬만 고를 수 있고, 가진 스킬과 희귀 스킬은 제시하지 않는다', () => {
    for (let seed = 0; seed < 200; seed++) {
      const game = startNewRun(seed)
      const missing = COMMON_SKILLS.find((skill) => !game.run!.offer.includes(skill))!
      expect(play(game, { type: 'pickSkill', skill: missing })).toBe(game)
      expect(game.run!.offer).not.toContain(RARE_SKILL)
      const picked = play(game, { type: 'pickSkill', skill: game.run!.offer[0]! }, { type: 'fight' })
      expect(finishBattle(picked, 20, 0).run!.offer).not.toContain(game.run!.offer[0])
    }
  })
  it('처음 이기면 30 회복(최대 50)하고 스킬을 고른 뒤 거래소 없이 다음 상대에게 간다', () => {
    const won = finishBattle(enterBattle(), 10, 0)
    expect(won.run).toMatchObject({ phase: 'pickSkill', hp: 40, stage: 1 })
    expect(finishBattle(enterBattle(), 40, 0).run!.hp).toBe(50)
    expect(play(offerSkills(won, 'changeSuit'), { type: 'pickSkill', skill: 'changeSuit' }).run).toMatchObject({
      phase: 'meet',
      skills: ['addCard', 'changeSuit'],
      offer: [],
    })
  })
  it('두 번째로 이기면 30 회복하고 스킬 고르기 없이 거래소로 간다', () => {
    const second = play(
      offerSkills(finishBattle(enterBattle(), 10, 0), 'changeSuit'),
      { type: 'pickSkill', skill: 'changeSuit' },
      { type: 'fight' },
    )
    const shop = finishBattle(second, 10, 0)
    expect(shop.run).toMatchObject({
      phase: 'exchange',
      hp: 40,
      stage: 2,
      skills: ['addCard', 'changeSuit'],
      offer: [],
      bought: [],
    })
    expect(play(shop, { type: 'leaveExchange' }).run!.phase).toBe('meet')
  })
  it('이긴 뒤에는 스킬 대신 쉬어 체력을 15 더 회복할 수 있다(최대 50). 첫 스킬은 꼭 고른다', () => {
    const won = finishBattle(enterBattle(), 3, 0)
    expect(play(won, { type: 'rest' }).run).toMatchObject({ phase: 'meet', hp: 48, skills: ['addCard'], offer: [] })
    expect(play(finishBattle(enterBattle(), 15, 0), { type: 'rest' }).run!.hp).toBe(50)
    const first = startNewRun()
    expect(play(first, { type: 'rest' })).toBe(first)
    const shop = enterExchange()
    expect(play(shop, { type: 'rest' })).toBe(shop)
  })
  it('체력은 이어지고 다음 상대는 체력 31, 마나와 발각 확률은 초기화', () => {
    const { run } = play(enterExchange(33), { type: 'leaveExchange' }, { type: 'fight' })
    expect(run!.battle).toMatchObject({
      opponent: run!.foes[2],
      hp: { player: 33, ai: 31 },
      energy: 3,
      addCardUses: 0,
      round: 1,
    })
  })
  it('홀수 번째 승리는 스킬, 짝수 번째 승리는 거래소로 이어지고, 체력이 점점 많아지는 다섯 명을 모두 이기면 성공', () => {
    let game = enterBattle()
    const met = [20]
    for (let stage = 1; stage < 5; stage++) {
      game = finishBattle(game, 5, 0)
      expect(game.run).toMatchObject({ phase: stage % 2 ? 'pickSkill' : 'exchange', stage, hp: 35 })
      game = play(game, stage % 2 ? { type: 'pickSkill', skill: game.run!.offer[0]! } : { type: 'leaveExchange' })
      expect(game.run!.phase).toBe('meet')
      game = play(game, { type: 'fight' })
      met.push(game.run!.battle!.hp.ai)
    }
    expect(met).toEqual([20, 26, 31, 41, 52])
    expect(game.run!.battle!.opponent).toBe('ruler')
    expect(finishBattle(game, 5, 0).run).toMatchObject({ phase: 'result', won: true })
  })
  it('버티는 스킬은 한 런에 한 번뿐이고 부활해도 돌아오지 않는다', () => {
    const owned = patchRun(offerSkills(startNewRun(), 'addCard'), { skills: ['surviveOnce'] })
    let game = play(owned, { type: 'pickSkill', skill: 'addCard' }, { type: 'fight' })
    expect(game.run!.battle!.canSurvive).toBe(true)
    game = play(patchBattle(game, { hp: { player: 1, ai: 30 }, street: 1 }), { type: 'act', action: { type: 'fold' } })
    // 상대도 함께 물러나면 피해가 없으므로, 발동한 경우로 고정한 시드다.
    expect(game.run).toMatchObject({ survived: true, battle: { hp: { player: 10 }, canSurvive: false } })
    expect(play(finishBattle(game, 0, 5), { type: 'revive' }).run!.battle!.canSurvive).toBe(false)
    expect(finishBattle(game, 20, 0).run!.survived).toBe(true)
  })
  it('지금 할 수 없는 행동은 상태를 바꾸지 않는다', () => {
    const game = enterBattle()
    const actions: GameAction[] = [
      { type: 'continue' },
      { type: 'revive' },
      { type: 'giveUp' },
      { type: 'leaveExchange' },
      { type: 'fight' },
      { type: 'buy', item: 'fullEnergy' },
      { type: 'pickSkill', skill: 'raiseRank' },
    ]
    for (const action of actions) expect(play(game, action)).toBe(game)
    const held = patchBattle(game, { held: 'player' })
    expect(play(held, { type: 'act', action: { type: 'fold' } })).toBe(held)
  })
  it('라운드 수, 스킬 사용, 발각을 기록한다', () => {
    const game = play(patchBattle(enterBattle(), { addCardUses: 9, energy: 5 }), {
      type: 'useSkill',
      use: { skill: 'addCard' },
    })
    expect(game.run!.stats).toEqual({
      rounds: 1,
      uses: { ...makeNoUses(), addCard: 1, raiseRank: 0, changeSuit: 0 },
      caught: 1,
    })
  })
})

describe('난이도', () => {
  const startLevel = (cleared: number, level: number) =>
    step({ ...makeGame(TODAY), cleared }, { type: 'newRun', seed: 1, level }, TODAY)
  /** 마지막 상대를 이기거나 진다 */
  const endRun = (game: Game, hasWon: boolean) => {
    const fighting = play(game, { type: 'pickSkill', skill: game.run!.offer[0]! }, { type: 'fight' })
    return finishBattle(
      patchRun(fighting, { stage: STAGES.length - 1, revivesUsed: 1 }),
      hasWon ? 5 : 0,
      hasWon ? 0 : 5,
    )
  }

  it('이긴 난이도의 다음 단계까지만 고를 수 있다', () => {
    for (let cleared = 0; cleared <= MAX_LEVEL; cleared++) {
      for (let level = 0; level <= MAX_LEVEL + 1; level++) {
        const isOpen = level >= 1 && level <= Math.min(MAX_LEVEL, cleared + 1)
        expect(startLevel(cleared, level).run?.level).toBe(isOpen ? level : undefined)
      }
    }
  })
  it('이기면 다음 난이도가 열리고, 지거나 낮은 난이도를 이기면 그대로다', () => {
    expect(endRun(startLevel(0, 1), true)).toMatchObject({ cleared: 1, run: { phase: 'result', won: true } })
    expect(endRun(startLevel(0, 1), false)).toMatchObject({ cleared: 0, run: { phase: 'result', won: false } })
    expect(endRun(startLevel(3, 2), true).cleared).toBe(3)
    expect(endRun(startLevel(4, 5), true).cleared).toBe(MAX_LEVEL)
  })
  it('난이도가 오르면 상대 체력과 판단력이 오른다', () => {
    LEVELS.forEach((current, index) => {
      const level = index + 1
      const foeHp = getFoeHp(level, 0)
      const game = startLevel(MAX_LEVEL, level)
      const { battle } = play(game, { type: 'pickSkill', skill: game.run!.offer[0]! }, { type: 'fight' }).run!
      expect(battle).toMatchObject({ level, hp: { ai: foeHp }, maxHp: { ai: foeHp } })
      const easier = LEVELS[index - 1]
      if (!easier) return
      expect(current.foeHp).toBeGreaterThan(easier.foeHp)
      expect(current.sense).toBeGreaterThan(easier.sense)
    })
    expect(LEVELS[BASE_LEVEL - 1]).toEqual({ foeHp: 0, sense: 0 })
  })
})

describe('스킬은 3개까지', () => {
  const FULL: SkillId[] = ['addCard', 'raiseRank', 'extraDamage']
  /** 세 번째 상대를 이기고 스킬을 고를 때 */
  const picking = (skills = FULL) =>
    offerSkills(
      patchRun(finishBattle(play(enterExchange(), { type: 'leaveExchange' }, { type: 'fight' }), 30, 0), { skills }),
      'changeSuit',
      'reduceDamage',
    )
  it('꽉 차면 버릴 스킬을 정해야 하고, 새 스킬이 그 자리를 대신한다', () => {
    const game = picking()
    expect(isFull(game.run!)).toBe(true)
    expect(play(game, { type: 'pickSkill', skill: 'changeSuit' })).toBe(game)
    expect(play(game, { type: 'pickSkill', skill: 'changeSuit', drop: 'reduceDamage' })).toBe(game)
    const { run } = play(game, { type: 'pickSkill', skill: 'changeSuit', drop: 'raiseRank' })
    expect(run).toMatchObject({ phase: 'meet', skills: ['addCard', 'changeSuit', 'extraDamage'] })
  })
  it('바꾸지 않고 쉴 수 있다. 자리가 있으면 버릴 수 없다', () => {
    expect(play(picking(), { type: 'rest' }).run).toMatchObject({ phase: 'meet', skills: FULL })
    const room = picking(['addCard', 'raiseRank'])
    expect(play(room, { type: 'pickSkill', skill: 'changeSuit', drop: 'addCard' })).toBe(room)
  })
  it('거래소에서도 버릴 스킬을 정해야 사고, 정하지 않으면 체력을 내지 않는다', () => {
    const game = patchRun(enterExchange(50, 'raiseRank', { skill: 'changeSuit', rare: true }), { skills: FULL })
    expect(play(game, { type: 'buy', item: 'skill' })).toBe(game)
    expect(play(game, { type: 'buy', item: 'skill', drop: 'extraDamage' }).run).toMatchObject({
      hp: 40,
      skills: ['addCard', 'raiseRank', 'changeSuit'],
    })
    expect(play(game, { type: 'buy', item: 'rareSkill', drop: 'addCard' }).run).toMatchObject({
      hp: 30,
      skills: [RARE_SKILL, 'raiseRank', 'extraDamage'],
    })
    expect(play(game, { type: 'buy', item: 'fullEnergy' }).run).toMatchObject({ hp: 45, skills: FULL })
  })
  it('첫 발각 0%를 산 뒤 그 스킬을 버려도 구매함으로 남는다', () => {
    const game = play(
      patchRun(enterExchange(50, 'raiseRank', { skill: 'changeSuit', rare: false }), { skills: FULL }),
      { type: 'buy', item: 'safeFirstAdd' },
      { type: 'buy', item: 'skill', drop: 'addCard' },
    )
    expect(listItemsOnShelf(game.run!)).toContain('safeFirstAdd')
  })
  it('이미 발동한 희귀 스킬은 버린 뒤 다시 나오지 않는다', () => {
    for (let rng = 0; rng < 200; rng++) {
      const last = play(patchRun(picking(), { survived: true }), { type: 'rest' }, { type: 'fight' })
      const { run } = finishBattle(patchBattle(last, { rng: rng * 7919 }), 20, 0)
      expect(run!.phase).toBe('exchange')
      expect(run!.stock.rare).toBe(false)
    }
  })
  it('제한이 없던 때의 런은 4개 이상이어도 이어지고, 새 스킬은 하나씩 바꾼다', () => {
    const game = picking(['addCard', 'raiseRank', 'extraDamage', RARE_SKILL])
    expect(parseSave(serialize({ ...game, settings: makeEmptySave().settings, learned: true })).run).toEqual(game.run)
    expect(play(game, { type: 'pickSkill', skill: 'changeSuit', drop: 'addCard' }).run!.skills).toHaveLength(4)
  })
})

describe('거래소', () => {
  it('거래 뒤 체력이 15보다 적으면 살 수 없다', () => {
    expect(canBuy(enterExchange(25).run!, 'skill')).toBe(true)
    expect(canBuy(enterExchange(24).run!, 'skill')).toBe(false)
    expect(canBuy(enterExchange(20).run!, 'fullEnergy')).toBe(true)
    expect(canBuy(enterExchange(19).run!, 'fullEnergy')).toBe(false)
  })
  it('품목마다 1번만 산다', () => {
    const game = play(enterExchange(50), { type: 'buy', item: 'fullEnergy' })
    expect(game.run!.hp).toBe(45)
    expect(play(game, { type: 'buy', item: 'fullEnergy' })).toBe(game)
  })
  it('첫 발각 0% 품목은 카드 추가 스킬이 있어야 진열된다', () => {
    const game = enterExchange(50)
    expect(listItemsOnShelf(game.run!)).not.toContain('safeFirstAdd')
    expect(play(game, { type: 'buy', item: 'safeFirstAdd' })).toBe(game)
    const bought = play(game, { type: 'buy', item: 'skill' })
    expect(bought.run).toMatchObject({ hp: 40, skills: ['changeSuit', 'raiseRank', 'addCard'] })
    expect(listItemsOnShelf(bought.run!)).toContain('safeFirstAdd')
  })
  it('희귀 스킬은 진열됐을 때만 체력 20에 산다', () => {
    const rare = enterExchange(50, 'raiseRank', { skill: null, rare: true })
    expect(listItemsOnShelf(rare.run!)).toEqual(['rareSkill', 'fullEnergy'])
    expect(play(rare, { type: 'buy', item: 'rareSkill' }).run).toMatchObject({
      hp: 30,
      skills: ['changeSuit', 'raiseRank', RARE_SKILL],
    })
    expect(canBuy(enterExchange(34, 'raiseRank', { skill: null, rare: true }).run!, 'rareSkill')).toBe(false)
    expect(canBuy(enterExchange(50).run!, 'rareSkill')).toBe(false)
  })
  it('희귀 스킬은 정한 확률로 나오고 이미 있으면 나오지 않는다', () => {
    const second = play(
      offerSkills(finishBattle(enterBattle(), 20, 0), 'raiseRank'),
      { type: 'pickSkill', skill: 'raiseRank' },
      { type: 'fight' },
    )
    let shown = 0
    for (let rng = 0; rng < 2000; rng++) {
      const game = patchBattle(second, { rng: rng * 7919 })
      const { stock } = finishBattle(game, 20, 0).run!
      if (stock.rare) shown++
      expect(['addCard', 'raiseRank', RARE_SKILL]).not.toContain(stock.skill)
      const owned = patchRun(game, { skills: ['addCard', RARE_SKILL] })
      expect(finishBattle(owned, 20, 0).run!.stock.rare).toBe(false)
    }
    expect(Math.abs(shown / 20 - CONFIG.exchange.rarePercent)).toBeLessThan(4)
  })
  it('산 품목은 다음 상대에게만 쓰이고, 거래소가 없는 승리 뒤에도 이어지지 않으며, 다음 거래소에서 다시 살 수 있다', () => {
    let game = play(
      enterExchange(50),
      { type: 'buy', item: 'fullEnergy' },
      { type: 'leaveExchange' },
      { type: 'fight' },
    )
    expect(game.run!.battle!.energy).toBe(5)
    game = finishBattle(game, 50, 0)
    expect(play(game, { type: 'rest' }, { type: 'fight' }).run!.battle!.energy).toBe(3)
    game = play(game, { type: 'pickSkill', skill: game.run!.offer[0]! }, { type: 'fight' })
    expect(game.run!.battle!.energy).toBe(3)
    expect(canBuy(finishBattle(game, 50, 0).run!, 'fullEnergy')).toBe(true)
  })
  it('효과: 첫 발각 0% 뒤 20%, 마나 5로 시작', () => {
    const game = play(
      enterExchange(50, 'addCard'),
      { type: 'buy', item: 'safeFirstAdd' },
      { type: 'buy', item: 'fullEnergy' },
      { type: 'leaveExchange' },
      { type: 'fight' },
    )
    expect(game.run!.battle!.energy).toBe(5)
    expect(getCatchPercent(game.run!.battle!)).toBe(0)
    expect(getCatchPercent(play(game, { type: 'useSkill', use: { skill: 'addCard' } }).run!.battle!)).toBe(20)
  })
})

describe('부활', () => {
  it('정해진 체력으로 같은 상대와 처음부터. 스킬과 거래소 효과는 유지한다', () => {
    let game = play(
      enterExchange(50, 'addCard'),
      { type: 'buy', item: 'safeFirstAdd' },
      { type: 'buy', item: 'fullEnergy' },
      { type: 'leaveExchange' },
      { type: 'fight' },
    )
    game = finishBattle(patchBattle(game, { addCardUses: 3, energy: 0, round: 6 }), 0, 12)
    expect(game.run!.phase).toBe('revive')
    game = play(game, { type: 'revive' })
    expect(game.run!.skills).toEqual(['changeSuit', 'addCard'])
    expect(game.run!.battle).toMatchObject({
      opponent: game.run!.foes[2],
      hp: { player: CONFIG.revive.hp, ai: 31 },
      energy: 5,
      addCardUses: 0,
      firstAddSafe: true,
      round: 1,
    })
    expect(game.daily).toEqual({ date: TODAY, used: 1 })
  })
  it('한 런에 1회', () => {
    const game = play(finishBattle(enterBattle(), 0, 5), { type: 'revive' })
    expect(finishBattle(game, 0, 5).run).toMatchObject({ phase: 'result', won: false })
  })
  it('하루 3회, 날짜가 바뀌면 다시 3회', () => {
    const used: Game = { ...enterBattle(), daily: { date: TODAY, used: 3 } }
    expect(finishBattle(used, 0, 5).run!.phase).toBe('result')
    expect(finishBattle({ ...used, daily: { date: TODAY, used: 2 } }, 0, 5).run!.phase).toBe('revive')
    expect(countRevivesLeftToday(used, '2026-05-02')).toBe(3)
    expect(finishBattle({ ...used, daily: { date: '2026-04-30', used: 3 } }, 0, 5).run!.phase).toBe('revive')
  })
  it('설정에서 바꾼 횟수를 따르고, 하던 런에도 바로 적용한다', () => {
    const down = (perRun: number | null, perDay: number | null, revivesUsed: number, used: number) => {
      const game = enterBattle()
      return finishBattle(
        { ...patchRun(game, { revivesUsed }), revives: { perRun, perDay }, daily: { date: TODAY, used } },
        0,
        5,
      ).run!.phase
    }
    expect(down(0, null, 0, 0)).toBe('result')
    expect(down(2, 10, 1, 9)).toBe('revive')
    expect(down(2, 10, 2, 2)).toBe('result')
    expect(down(2, 10, 1, 10)).toBe('result')
    expect(down(null, 10, 50, 9)).toBe('revive')
    expect(down(null, null, 50, 50)).toBe('revive')
  })
  it('쓰러진 뒤에 횟수를 줄이면 부활할 수 없고, 포기할 수는 있다', () => {
    const game = { ...finishBattle(enterBattle(), 0, 5), revives: { perRun: 0, perDay: 3 } }
    expect(play(game, { type: 'revive' })).toBe(game)
    expect(play(game, { type: 'giveUp' }).run!.phase).toBe('result')
  })
  it('새 런을 시작해도 하루 횟수는 남는다', () => {
    const game = play(finishBattle(enterBattle(), 0, 5), { type: 'revive' }, { type: 'newRun', seed: 9, level: 1 })
    expect(countRevivesLeftToday(game, TODAY)).toBe(2)
  })
  it('쓰지 않으면 실패', () => {
    expect(play(finishBattle(enterBattle(), 0, 5), { type: 'giveUp' }).run).toMatchObject({
      phase: 'result',
      won: false,
    })
  })
  it('기기의 현지 날짜를 쓴다', () => expect(formatLocalDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05'))
})

describe('기록', () => {
  it('준 피해와 이긴 족보의 최고를 남긴다', () => {
    const showdown = (player: string, ai: string) =>
      play(
        patchBattle(enterBattle(), {
          street: 3,
          board: parseCards('Td Jr 2h 5x 5d'),
          hands: { player: parseCards(player), ai: parseCards(ai) },
        }),
        { type: 'act', action: { type: 'burn', amount: 3 } },
      )
    const won = showdown('Th Tx', '2d 2x')
    expect(won.run!.battle!.result).toMatchObject({ kind: 'showdown', winner: 'player' })
    expect(won.records.topHand).toBe('fullHouse')
    expect(won.records.topDamage).toBe((won.run!.battle!.result as { damage: number }).damage)
    expect(showdown('2d 2x', 'Th Tx').records).toEqual(makeRecords())
  })
  it('런이 끝날 때 한 번만 세고, 부활하면 따로 센다', () => {
    const last = (over: Partial<Run> = {}) => {
      const game = play(enterExchange(50), { type: 'leaveExchange' }, { type: 'fight' })
      return patchRun(game, { stage: STAGES.length - 1, stats: { ...game.run!.stats, rounds: 12 }, ...over })
    }
    const won = finishBattle(last(), 10, 0)
    expect(won.records.levels[BASE_LEVEL - 1]).toEqual({ runs: 1, wins: 1, pureWins: 1, fewestRounds: 12 })
    expect(play(won, { type: 'continue' })).toBe(won)
    const revived = finishBattle(last({ revivesUsed: 1 }), 10, 0)
    expect(revived.records.levels[BASE_LEVEL - 1]).toMatchObject({ wins: 1, pureWins: 0 })
    const slower = finishBattle(
      { ...last({ stats: { rounds: 20, caught: 0, uses: makeNoUses() } }), records: won.records },
      10,
      0,
    )
    expect(slower.records.levels[BASE_LEVEL - 1]).toMatchObject({ runs: 2, wins: 2, fewestRounds: 12 })
  })
  it('부활하기 전의 패배도 상대 기록에 남고, 포기하면 런으로 센다', () => {
    const down = finishBattle(enterBattle(), 0, 5)
    const foe = down.run!.foes[0]!
    expect(down.records.foes[foe]).toEqual({ won: 0, lost: 1 })
    expect(down.records.levels[BASE_LEVEL - 1]!.runs).toBe(0)
    expect(play(down, { type: 'giveUp' }).records.levels[BASE_LEVEL - 1]).toEqual({
      runs: 1,
      wins: 0,
      pureWins: 0,
      fewestRounds: null,
    })
    expect(finishBattle(play(down, { type: 'revive' }), 9, 0).records.foes[foe]).toEqual({ won: 1, lost: 1 })
  })
  it('새 런을 시작해도 기록은 남고, 끝내지 않은 런은 세지 않는다', () => {
    const game = finishBattle(enterBattle(), 20, 0)
    const again = play(game, { type: 'newRun', seed: 5, level: 1 })
    expect(again.records).toBe(game.records)
    expect(again.records.levels.every(({ runs }) => runs === 0)).toBe(true)
  })
})

describe('저장', () => {
  /** 버전 4까지는 가운데 카드가 나온 뒤가 첫 선택이었다 */
  const turnIntoVersion4 = (old: Record<string, any>) => {
    old.run.battle.street -= 1
    delete old.records
    delete old.settings.sound
    delete old.settings.frameRate
    delete old.revives
  }
  const settings = { lang: 'en', speed: 'fast', sound: false, theme: 'any', frameRate: 30 } as const
  const reload = (game: Game): Game => {
    const data = parseSave(serialize({ ...game, settings, learned: true }))
    expect(data.settings).toEqual(settings)
    return { run: data.run, daily: data.daily!, cleared: data.cleared, records: data.records, revives: data.revives }
  }

  it('행동할 때마다 새로고침해도 끝까지 결과가 같다', () => {
    for (let seed = 1; seed <= 24; seed++) {
      let kept = startNewRun(seed)
      let reloaded = kept
      const rng = makeRng(seed)
      for (let turn = 0; kept.run!.phase !== 'result'; turn++) {
        expect(turn).toBeLessThan(3000)
        const action = chooseRandomAction(kept.run!, rng)
        kept = step(kept, action, TODAY)
        reloaded = step(reload(reloaded), action, TODAY)
        expect(reloaded).toEqual(kept)
      }
    }
  })
  it('같은 행동을 다시 해도 난수가 바뀌지 않는다', () => {
    const game = enterBattle()
    const action: GameAction = { type: 'useSkill', use: { skill: 'addCard' } }
    expect(play(reload(game), action)).toEqual(play(game, action))
  })
  it('읽을 수 없는 데이터면 새로 시작한다', () => {
    const good = JSON.parse(serialize({ ...enterBattle(), settings, learned: true }))
    for (const bad of [null, '', '{', 'null', '[]', '5', JSON.stringify({ ...good, version: SAVE_VERSION + 1 })]) {
      expect(parseSave(bad)).toEqual(makeEmptySave())
    }
  })
  it('난이도가 없던 버전 2의 저장은 하던 런까지 옮긴다', () => {
    const now = patchBattle(enterBattle(), { street: 1 })
    const old = JSON.parse(serialize({ ...now, settings, learned: true }))
    old.version = 2
    turnIntoVersion4(old)
    delete old.settings.theme
    const settingsThen = { ...settings, theme: null, sound: true, frameRate: 60 } as const
    delete old.cleared
    delete old.run.level
    delete old.run.battle.level
    expect(parseSave(JSON.stringify(old))).toEqual({ ...now, learned: true, cleared: 0, settings: settingsThen })
    old.run = { ...old.run, phase: 'result', won: true }
    expect(parseSave(JSON.stringify(old)).cleared).toBe(BASE_LEVEL)
    expect(parseSave(JSON.stringify({ ...old, run: null }))).toEqual({
      run: null,
      learned: true,
      daily: now.daily,
      cleared: 0,
      records: makeRecords(),
      revives: CONFIG.revive.default,
      settings: settingsThen,
    })
    expect(parseSave(JSON.stringify({ ...old, version: 1 }))).toEqual(makeEmptySave())
  })
  it('테마 선택이 없던 버전 3의 저장은 모두 그대로 두고 기본 테마로 옮긴다', () => {
    const now = { ...patchBattle(enterBattle(), { street: 2 }), cleared: 3 }
    const old = JSON.parse(serialize({ ...now, settings, learned: true }))
    old.version = 3
    turnIntoVersion4(old)
    delete old.settings.theme
    expect(parseSave(JSON.stringify(old))).toEqual({
      ...now,
      learned: true,
      settings: { ...settings, theme: null, sound: true, frameRate: 60 },
    })
  })
  it('버전 4의 저장은 공개된 카드와 투지를 그대로 두고 잇는다', () => {
    const now = { ...patchBattle(enterBattle(), { street: 3, heat: { player: 6, ai: 4 } }), cleared: 2 }
    const old = JSON.parse(serialize({ ...now, settings, learned: true }))
    old.version = 4
    turnIntoVersion4(old)
    expect(old.run.battle.street).toBe(2)
    expect(parseSave(JSON.stringify(old))).toEqual({
      ...now,
      learned: true,
      settings: { ...settings, sound: true, frameRate: 60 },
    })
  })
  it('버전 5의 저장은 부활 횟수만 기본값으로 채운다', () => {
    const now = { ...enterBattle(), cleared: 2, settings, learned: true }
    const old = JSON.parse(serialize(now))
    old.version = 5
    delete old.revives
    expect(parseSave(JSON.stringify(old))).toEqual(now)
  })
  it('상대가 3명이던 버전 6의 저장은 지금 상대와 남은 순서를 지키고, 견줄 수 없는 최소 라운드만 비운다', () => {
    const data = { ...enterBattle(), settings, learned: true }
    const levels = makeRecords().levels.map((level) => ({ ...level, runs: 3, wins: 2, fewestRounds: 9 }))
    const loadVersion6 = (run: object) => {
      const raw = JSON.parse(serialize({ ...data, records: { ...makeRecords(), levels } }))
      return parseSave(
        JSON.stringify({ ...raw, version: 6, run: { ...raw.run, foes: ['coward', 'rock', 'ruler'], ...run } }),
      )
    }
    const stats = { ...data.run!.stats, rounds: 6 }
    for (const [stage, opponent, now, rounds] of [
      [0, 'coward', 0, 6],
      [1, 'rock', 2, 10],
      [2, 'ruler', 4, 10],
    ] as const) {
      const battle = { ...data.run!.battle!, opponent }
      const { run, records } = loadVersion6({ stage, stats, battle })
      expect(run).toMatchObject({ phase: 'battle', stage: now, stats: { rounds }, battle })
      expect([0, 2, 4].map((index) => run!.foes[index])).toEqual(['coward', 'rock', 'ruler'])
      expect(new Set(run!.foes).size).toBe(5)
      expect(records.levels[0]).toMatchObject({ runs: 3, wins: 2, fewestRounds: null })
    }
    expect(loadVersion6({ phase: 'result', won: true, stage: 2 })).toMatchObject({
      run: null,
      records: { levels: [{ wins: 2 }, {}, {}, {}, {}] },
    })
    expect(loadVersion6({ foes: ['coward', 'ruler', 'rock'] }).run).toBeNull()
  })
  it('버전 7의 저장은 새 스킬을 쓴 횟수만 0으로 채운다', () => {
    const now = { ...enterBattle(), settings, learned: true }
    const old = JSON.parse(serialize(now))
    old.version = 7
    delete old.run.stats.uses.swapCard
    delete old.run.stats.uses.peekCard
    expect(parseSave(JSON.stringify(old))).toEqual(now)
    expect(parseSave(JSON.stringify({ ...old, run: null })).run).toBeNull()
  })
  it('진 쪽 투지의 절반만 더하던 때 결과 화면에서 저장한 런도 이어진다', () => {
    const now = enterBattle()
    const parts = { power: 4, winnerHeat: 2, loserHeat: 1, suitDamage: 0, extra: 0, blocked: 0 }
    const result = { kind: 'showdown', winner: 'player', damage: 7, suit: null, survived: false, parts } as const
    const save = { ...now, settings, learned: true, run: { ...now.run!, battle: { ...now.run!.battle!, result } } }
    const old = JSON.parse(serialize(save))
    delete old.run.battle.result.parts.loserHeat
    old.run.battle.result.parts.loserHeatHalf = 1
    expect(parseSave(JSON.stringify(old)).run!.battle!.result).toEqual(result)
  })
  it('부활 횟수는 고른 대로 남고, 고를 수 없는 값이면 기본값으로 돌린다', () => {
    const loadWithRevives = (revives: unknown) =>
      parseSave(JSON.stringify({ ...JSON.parse(serialize({ ...enterBattle(), settings, learned: true })), revives }))
    for (const perRun of CONFIG.revive.choices.perRun) {
      for (const perDay of CONFIG.revive.choices.perDay)
        expect(loadWithRevives({ perRun, perDay }).revives).toEqual({ perRun, perDay })
    }
    for (const bad of [null, {}, { perRun: 1 }, { perRun: -1, perDay: 3 }, { perRun: 1, perDay: 4 }]) {
      expect(loadWithRevives(bad)).toMatchObject({ revives: CONFIG.revive.default, run: { phase: 'battle' } })
    }
  })
  it('싸우는 법을 본 표시가 없는 저장은 해 본 흔적이 있을 때만 본 것으로 친다', () => {
    const hasLearned = (changes: object) => {
      const raw = JSON.parse(serialize({ ...makeEmptySave(), ...changes }))
      delete raw.learned
      return parseSave(JSON.stringify(raw)).learned
    }
    expect(hasLearned({})).toBe(false)
    expect(hasLearned(enterBattle())).toBe(true)
    const records = makeEmptySave().records
    expect(
      hasLearned({
        records: { ...records, levels: records.levels.map((level, index) => (index ? level : { ...level, runs: 1 })) },
      }),
    ).toBe(true)
    expect(parseSave(serialize({ ...makeEmptySave(), learned: true })).learned).toBe(true)
  })
  it('다른 파일은 저장으로 읽지 않는다', () => {
    const good = serialize({ ...enterBattle(), settings, learned: true })
    expect(readSave(good)).toEqual({ ...enterBattle(), settings, learned: true })
    for (const bad of ['', 'hello', '{}', '[1]', '{"version":99}']) expect(readSave(bad)).toBeNull()
  })
  it('기록만 망가졌으면 기록만 버린다', () => {
    const good = JSON.parse(serialize({ ...enterBattle(), cleared: 3, settings, learned: true }))
    for (const records of [null, {}, { ...makeRecords(), topDamage: -1 }, { ...makeRecords(), levels: [] }]) {
      expect(parseSave(JSON.stringify({ ...good, records }))).toMatchObject({
        cleared: 3,
        records: makeRecords(),
        run: good.run,
      })
    }
  })
  it('이긴 난이도가 이상한 값이면 0으로 본다', () => {
    for (const cleared of [-1, 6, 1.5, 'x', null]) {
      const data = parseSave(JSON.stringify({ version: SAVE_VERSION, ...makeEmptySave(), cleared }))
      expect(data.cleared).toBe(0)
    }
  })
  it('런만 망가졌으면 런만 버린다', () => {
    const good = JSON.parse(serialize({ ...enterBattle(), settings, learned: true }))
    expect(parseSave(JSON.stringify(good)).run).not.toBeNull()
    const damages: ((run: Record<string, any>) => void)[] = [
      (run) => (run.battle = null),
      (run) => (run.level = 6),
      (run) => delete run.battle.level,
      (run) => (run.battle.hp.player = 'x'),
      (run) => (run.battle.heat.ai = 99),
      (run) => run.battle.board.pop(),
      (run) => (run.battle.hands.player[0].suit = 'spade'),
      (run) => (run.phase = 'shop'),
      (run) => (run.battle.result = { kind: 'toString' }),
      (run) => delete run.stats,
      (run) => (run.foes[0] = 'ruler'),
      (run) => (run.battle.memory.rounds = -1),
      (run) => (run.battle.hp.ai = 0),
    ]
    for (const damage of damages) {
      const copy = structuredClone(good)
      damage(copy.run)
      const data = parseSave(JSON.stringify(copy))
      expect(data.run).toBeNull()
      expect(data.settings).toEqual(settings)
    }
  })
  it('저장소가 막혀 있어도 오류가 나지 않는다', () => {
    const blocked = () => {
      throw new Error('denied')
    }
    expect(loadSave(blocked)).toEqual(makeEmptySave())
    expect(writeSave(blocked, makeEmptySave())).toBe('failed')
    expect(setAside(blocked)).toBe(false)
  })
  it('설정은 없거나 망가진 항목만 기본값으로 채운다', () => {
    const { frameRate, ...before } = settings
    const readSettings = (settings: unknown) =>
      parseSave(JSON.stringify({ version: SAVE_VERSION, ...makeEmptySave(), settings })).settings
    expect(frameRate).toBe(30)
    expect(readSettings(before)).toEqual({ ...before, frameRate: 60 })
    expect(readSettings({ ...settings, frameRate: 7, speed: 'x' })).toEqual({
      ...settings,
      frameRate: 60,
      speed: 'normal',
    })
    expect(readSettings({ ...settings, frameRate: null }).frameRate).toBeNull()
    expect(readSettings('x')).toEqual(makeEmptySave().settings)
  })
  it('더 새 버전의 저장은 덮어쓰지 않고, 읽지 못한 저장은 남긴 뒤 덮어쓴다', () => {
    const kept = new Map<string, string>()
    const openStorage = () => ({
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => void kept.set(key, value),
      removeItem: (key: string) => void kept.delete(key),
    })
    const newer = JSON.stringify({ version: SAVE_VERSION + 1, cleared: 4 })
    kept.set(SAVE_KEY, newer)
    expect(isNewer(newer)).toBe(true)
    expect(writeSave(openStorage, makeEmptySave())).toBe('newer')
    expect(kept.get(SAVE_KEY)).toBe(newer)
    expect(setAside(openStorage)).toBe(true)
    expect(kept.get(KEPT_KEY)).toBe(newer)
    expect(writeSave(openStorage, makeEmptySave())).toBe('saved')
    for (const broken of ['{', JSON.stringify({ version: 1 })]) {
      expect(isNewer(broken)).toBe(false)
      kept.set(SAVE_KEY, broken)
      expect(writeSave(openStorage, makeEmptySave())).toBe('saved')
      expect(kept.get(KEPT_KEY)).toBe(broken)
      expect(kept.get(SAVE_KEY)).toBe(serialize(makeEmptySave()))
    }
    expect(writeSave(openStorage, { ...makeEmptySave(), cleared: 2 })).toBe('saved')
    expect(kept.get(KEPT_KEY)).toBe(JSON.stringify({ version: 1 }))
  })
})

/** 지금 할 수 있는 행동 중 아무거나 */
function chooseRandomAction(run: Run, rng: Rng): GameAction {
  const drop = () => (isFull(run) ? { drop: run.skills[rng.nextInt(run.skills.length)]! } : {})
  switch (run.phase) {
    case 'pickSkill': {
      if (run.stage > 0 && rng.nextInt(4) === 0) return { type: 'rest' }
      return { type: 'pickSkill', skill: run.offer[rng.nextInt(run.offer.length)]!, ...drop() }
    }
    case 'exchange': {
      const items = listItemsOnShelf(run).filter((item) => canBuy(run, item))
      if (!items.length || !rng.nextInt(2)) return { type: 'leaveExchange' }
      const item = items[rng.nextInt(items.length)]!
      return { type: 'buy', item, ...(getSkillOfItem(run, item) ? drop() : {}) }
    }
    case 'meet':
      return { type: 'fight' }
    case 'revive':
      return { type: 'revive' }
    default: {
      const battle = run.battle!
      if (battle.result) return { type: 'continue' }
      const uses = ACTIVE_SKILLS.flatMap((skill) => listSkillOptions(battle, skill))
      if (uses.length && rng.nextInt(2)) return { type: 'useSkill', use: uses[rng.nextInt(uses.length)]! }
      if (canFold(battle, 'player') && rng.nextInt(6) === 0) return { type: 'act', action: { type: 'fold' } }
      return { type: 'act', action: { type: 'burn', amount: rng.nextInt(getMaxBurn(battle, 'player') + 1) } }
    }
  }
}
