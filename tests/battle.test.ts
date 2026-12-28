/** 전투 규칙: 피해, 문양, 스킬, 기억, 상대 AI의 판단, 선후공 */
import { describe, expect, it } from 'vitest'
import { computeBluffPercent, decide, readTell, chooseStyle, applySense, type Memory } from '../src/core/ai.ts'
import { estimate } from '../src/core/estimate.ts'
import {
  act,
  makeAiView,
  canFold,
  canUseSkill,
  getCatchPercent,
  computeDamageIfWin,
  isLegal,
  startNextRound,
  resolve,
  getRevealedBoard,
  getSeenCards,
  listSkillOptions,
  startBattle,
  takeTurns,
  useSkill,
  type Battle,
  type Side,
} from '../src/core/battle.ts'
import { getCardIndex, isSameCard } from '../src/core/cards.ts'
import { CONFIG, LEVELS, MAX_LEVEL, NEVER_RETREAT, OPPONENTS, PERSONALITIES, SKILLS } from '../src/core/config.ts'
import { makeRng } from '../src/core/rng.ts'
import { computeCaughtDamage, makeDamageParts, computeFoldDamage, sumDamage } from '../src/core/rules.ts'
import { makeBattle, makeBurn, parseCards, FOLD } from './helpers.ts'

/** 가운데에 아무 족보도 없어 손의 숫자로 승부가 갈리는 판 */
const BOARD = parseCards('2d 5r 8h Jx Kd')
/** 마지막 선택에서 둘 다 참고 패를 공개한다 */
const playShowdown = (player: string, ai: string, changes: Partial<Battle> = {}) =>
  resolve(
    makeBattle({ street: 3, board: BOARD, hands: { player: parseCards(player), ai: parseCards(ai) }, ...changes }),
    {
      player: makeBurn(0),
      ai: makeBurn(0),
    },
  )

describe('라운드', () => {
  it('각자 2장, 가운데 0·3·4·5장, 겹치는 카드 없음', () => {
    const current = makeBattle({}, { skills: ['addCard'] })
    const all = [...current.hands.player, ...current.hands.ai, ...current.board, current.hidden!]
    expect(new Set(all.map(getCardIndex)).size).toBe(10)
    expect([0, 1, 2, 3].map((street) => getRevealedBoard({ ...current, street }).length)).toEqual([0, 3, 4, 5])
  })

  it('후퇴는 언제나 할 수 있고, 방해받은 첫 선택에서만 못 한다', () => {
    for (const street of [0, 1, 2, 3]) expect(canFold(makeBattle({ street }), 'player')).toBe(true)
    const held = makeBattle({ held: 'player' })
    expect(isLegal(held, 'player', FOLD)).toBe(false)
    expect(isLegal(held, 'ai', FOLD)).toBe(true)
    expect(isLegal({ ...held, street: 1 }, 'player', FOLD)).toBe(true)
  })
  it('가운데 카드가 나오기 전에 물러나면 덜 아프다', () => {
    const getLostHp = (street: number) =>
      50 - resolve(makeBattle({ street, heat: { player: 0, ai: 1 } }), { player: FOLD, ai: makeBurn(3) }).hp.player
    expect([0, 1, 2, 3].map(getLostHp)).toEqual([3, 5, 5, 5])
  })

  it('투지는 0~3만 불태울 수 있고 9를 넘지 않는다', () => {
    for (const amount of [-1, 4, 1.5]) expect(isLegal(makeBattle(), 'player', makeBurn(amount))).toBe(false)
    const current = resolve(makeBattle({ street: 2, heat: { player: 8, ai: 6 } }), {
      player: makeBurn(1),
      ai: makeBurn(3),
    })
    expect(current.heat).toEqual({ player: 9, ai: 9 })
    expect(isLegal(makeBattle({ heat: { player: 8, ai: 6 } }), 'player', makeBurn(2))).toBe(false)
    expect(isLegal(current, 'player', makeBurn(0))).toBe(true)
    expect(isLegal(current, 'player', makeBurn(1))).toBe(false)
  })

  it('투지는 다음 라운드에 0으로 돌아간다', () => {
    const current = startNextRound(playShowdown('Ax Kr', 'Qh 3r', { heat: { player: 5, ai: 4 } }))
    expect(current.heat).toEqual({ player: 0, ai: 0 })
    expect([current.round, current.street, current.result]).toEqual([2, 0, null])
  })

  it('마나는 2로 시작해 라운드마다 1 얻고 5를 넘지 않는다', () => {
    let current = makeBattle()
    const seen = [current.energy]
    for (let round = 0; round < 4; round++) {
      current = startNextRound({ ...current, result: { kind: 'tie' } })
      seen.push(current.energy)
    }
    expect(seen).toEqual([3, 4, 5, 5, 5])
  })
})

describe('피해', () => {
  it('예시: 스트레이트 10 + 투지 5 + 상대 투지 6 + 문양 3 = 24', () => {
    const parts = makeDamageParts(10, parseCards('Kd 7d 9x'), 5, 6)
    expect(parts).toEqual({ power: 10, winnerHeat: 5, loserHeat: 6, suitDamage: 3, extra: 0, blocked: 0 })
    expect(sumDamage(parts)).toBe(24)
  })
  it('진 쪽이 태운 투지도 모두 피해가 된다', () => {
    expect([0, 1, 2, 5, 9].map((heat) => makeDamageParts(2, [], 0, heat).loserHeat)).toEqual([0, 1, 2, 5, 9])
  })
  it('후퇴 피해 = 4 + 올림(상대 투지 / 4)', () => {
    expect([0, 1, 2, 3, 9].map((heat) => computeFoldDamage(heat, 1))).toEqual([4, 5, 5, 5, 7])
  })
  it('후퇴 피해는 이번 선택 전까지 쌓인 투지로 계산한다', () => {
    const current = resolve(makeBattle({ street: 2, heat: { player: 2, ai: 3 } }), { player: FOLD, ai: makeBurn(3) })
    expect(current.result).toEqual({ kind: 'fold', loser: 'player', damage: 5, survived: false })
    expect(current.hp).toEqual({ player: 45, ai: 30 })
  })
  it('둘 다 후퇴하면 피해가 없다', () => {
    const current = resolve(makeBattle({ street: 3, heat: { player: 9, ai: 9 } }), { player: FOLD, ai: FOLD })
    expect(current.result).toEqual({ kind: 'bothFold' })
    expect(current.hp).toEqual({ player: 50, ai: 30 })
  })
  it('패를 공개하면 진 쪽이 다친다', () => {
    const won = playShowdown('Kx 3r', 'Qh 3x', { heat: { player: 2, ai: 3 } })
    expect(won.result).toMatchObject({ kind: 'showdown', winner: 'player', damage: 4 + 2 + 3 })
    expect(won.hp).toEqual({ player: 50, ai: 21 })
    expect(playShowdown('Qh 3x', 'Kx 3r').hp).toEqual({ player: 46, ai: 30 })
  })
  it('마지막 공개에서 불태운 투지도 피해에 들어간다', () => {
    const current = makeBattle({
      street: 3,
      board: BOARD,
      hands: { player: parseCards('Kx 3r'), ai: parseCards('Qh 3x') },
    })
    expect(resolve(current, { player: makeBurn(3), ai: makeBurn(1) }).result).toMatchObject({ damage: 4 + 3 + 1 })
  })
  it('비기면 피해도 문양 효과도 없다', () => {
    const current = playShowdown('Qr 3r', 'Qx 3x', { hp: { player: 20, ai: 20 } })
    expect(current.result).toEqual({ kind: 'tie' })
    expect(current.hp).toEqual({ player: 20, ai: 20 })
    expect([current.energy, current.next]).toEqual([3, { held: null, aiHeat: 0 }])
  })
  it('체력은 0 아래로 내려가지 않는다', () => {
    const current = playShowdown('Kx 3r', 'Qh 3x', { hp: { player: 50, ai: 1 } })
    expect(current.hp.ai).toBe(0)
    expect(startNextRound(current)).toBe(current)
  })
  it('지금 이기면 줄 피해', () => {
    const current = makeBattle({
      board: parseCards('Tr Jx Qh 4r 2h'),
      street: 2,
      heat: { player: 2, ai: 4 },
      hands: { player: parseCards('Kd 7d'), ai: parseCards('3h 3x') },
    })
    expect(computeDamageIfWin(current, 'player')).toBe(11)
  })
})

describe('네 문양', () => {
  it('피해: +3', () => {
    expect(playShowdown('Kd 3d', 'Qh 3x').result).toMatchObject({ damage: 7, suit: 'damage' })
    expect(playShowdown('Qh 3x', 'Kd 3d').hp.player).toBe(43)
  })
  it('자원: 플레이어는 마나 +2(최대 5), AI는 다음 라운드 투지 1', () => {
    expect(playShowdown('Kr 3r', 'Qh 3x', { energy: 1 }).energy).toBe(3)
    expect(playShowdown('Kr 3r', 'Qh 3x', { energy: 4 }).energy).toBe(5)
    const lost = playShowdown('Qh 3x', 'Kr 3r', { energy: 1 })
    expect(lost.energy).toBe(1)
    const next = startNextRound(lost)
    expect(next.heat).toEqual({ player: 0, ai: 1 })
    expect(startNextRound({ ...next, result: { kind: 'tie' } }).heat.ai).toBe(0)
  })
  it('회복: 4, 최대 체력까지', () => {
    expect(playShowdown('Kh 3h', 'Qd 3x', { hp: { player: 20, ai: 30 } }).hp.player).toBe(24)
    expect(playShowdown('Kh 3h', 'Qd 3x', { hp: { player: 48, ai: 30 } }).hp.player).toBe(50)
    expect(playShowdown('Qd 3x', 'Kh 3h', { hp: { player: 50, ai: 10 } }).hp.ai).toBe(14)
  })
  it('방해: 다음 라운드 첫 선택에서 진 쪽은 참기만', () => {
    const next = startNextRound(playShowdown('Kx 3x', 'Qh 3r'))
    expect(makeAiView(next).isHeld).toBe(true)
    expect(isLegal(next, 'ai', makeBurn(1))).toBe(false)
    expect(isLegal(next, 'ai', makeBurn(0))).toBe(true)
    expect(isLegal(next, 'player', makeBurn(3))).toBe(true)
    expect(isLegal({ ...next, street: 1 }, 'ai', makeBurn(3))).toBe(true)
    expect(act(next, makeBurn(0)).lastActions!.ai).toEqual(makeBurn(0))
    expect(isLegal(startNextRound(playShowdown('Qh 3r', 'Kx 3x')), 'player', makeBurn(1))).toBe(false)
  })
  it('손이 3장이어도 두 장이 같으면 발동한다', () => {
    expect(playShowdown('Kd 3d 6x', 'Qh 3x').result).toMatchObject({ suit: 'damage' })
  })
  it('문양이 다르거나 후퇴로 끝나면 발동하지 않는다', () => {
    expect(playShowdown('Kr 3h', 'Qh 3x').result).toMatchObject({ suit: null })
    const current = makeBattle({
      street: 2,
      hp: { player: 20, ai: 30 },
      hands: { player: parseCards('Kh 3h'), ai: parseCards('Qd 3x') },
    })
    expect(resolve(current, { player: makeBurn(0), ai: FOLD }).hp.player).toBe(20)
  })
})

it('카드를 더한 손도 승부와 승률 계산에서 2장까지만 쓴다', () => {
  const hands = { player: parseCards('4d Ar 4h'), ai: parseCards('Kd Kr') }
  const board = parseCards('Ah 4r 5d Kx 9h')
  expect(
    resolve(makeBattle({ street: 3, board, hands }), { player: makeBurn(0), ai: makeBurn(0) }).result,
  ).toMatchObject({
    kind: 'showdown',
    winner: 'ai',
  })
  expect(estimate(hands.player, board, 50, makeRng(1), hands.ai).win).toBe(0)
})

describe('스킬', () => {
  const makeSkillBattle = (changes: Partial<Battle> = {}) =>
    makeBattle(
      {
        street: 1,
        energy: 5,
        board: BOARD,
        hands: { player: parseCards('Qh 3x'), ai: parseCards('9d 9r') },
        hidden: parseCards('7r')[0]!,
        ...changes,
      },
      { skills: ['addCard', 'raiseRank', 'changeSuit'] },
    )

  it('시점: 추가와 문양은 가운데 4장까지, 숫자 올리기는 3장까지', () => {
    const listReady = (street: number) =>
      (['addCard', 'raiseRank', 'changeSuit'] as const).map(
        (skill) => listSkillOptions(makeSkillBattle({ street }), skill).length > 0,
      )
    expect([0, 1, 2, 3].map(listReady)).toEqual([
      [true, true, true],
      [true, true, true],
      [true, false, true],
      [false, false, false],
    ])
  })
  it('마나가 모자라거나 없는 스킬은 쓸 수 없다', () => {
    expect(canUseSkill(makeSkillBattle({ energy: 2 }), { skill: 'addCard' })).toBe(false)
    expect(canUseSkill(makeSkillBattle({ energy: 0 }), { skill: 'raiseRank', index: 0 })).toBe(false)
    expect(canUseSkill(makeSkillBattle({ energy: 0 }), { skill: 'changeSuit', index: 0, suit: 'damage' })).toBe(false)
    expect(canUseSkill(makeSkillBattle({ skills: ['addCard'] }), { skill: 'raiseRank', index: 0 })).toBe(false)
  })
  it('한 라운드에 하나만', () => {
    const current = useSkill(makeSkillBattle(), { skill: 'changeSuit', index: 0, suit: 'damage' })
    expect([current.energy, current.usedSkill]).toEqual([4, 'changeSuit'])
    expect(canUseSkill(current, { skill: 'raiseRank', index: 0 })).toBe(false)
    expect(startNextRound({ ...current, result: { kind: 'tie' } }).usedSkill).toBeNull()
  })
  it('숫자 올리기: K는 A가 되고 A에는 쓸 수 없다', () => {
    const current = makeSkillBattle({ hands: { player: parseCards('Kx Ah'), ai: parseCards('9d 9r') } })
    expect(useSkill(current, { skill: 'raiseRank', index: 0 }).hands.player).toEqual(parseCards('Ax Ah'))
    expect(canUseSkill(current, { skill: 'raiseRank', index: 1 })).toBe(false)
  })
  it('문양 바꾸기: 같은 문양으로는 쓸 수 없다', () => {
    expect(useSkill(makeSkillBattle(), { skill: 'changeSuit', index: 1, suit: 'heal' }).hands.player).toEqual(
      parseCards('Qh 3h'),
    )
    expect(canUseSkill(makeSkillBattle(), { skill: 'changeSuit', index: 1, suit: 'disrupt' })).toBe(false)
  })
  it('내 손, 숨긴 카드, 공개된 가운데 카드와 겹치면 쓸 수 없다', () => {
    const canRaiseFirst = (hand: string) =>
      canUseSkill(makeSkillBattle({ hands: { player: parseCards(hand), ai: parseCards('9d 9r') } }), {
        skill: 'raiseRank',
        index: 0,
      })
    expect(canRaiseFirst('3x 4x')).toBe(false)
    expect(canRaiseFirst('6r 4x')).toBe(false)
    expect(canRaiseFirst('4r 4x')).toBe(false)
  })
  it('상대 패나 아직 공개되지 않은 카드와는 겹칠 수 있다', () => {
    const canRaiseFirst = (hand: string) =>
      canUseSkill(makeSkillBattle({ hands: { player: parseCards(hand), ai: parseCards('9d 9r') } }), {
        skill: 'raiseRank',
        index: 0,
      })
    expect(canRaiseFirst('8d 4x')).toBe(true)
    expect(canRaiseFirst('Tx 4x')).toBe(true) // Jx는 네 번째 카드
  })

  describe('카드 추가', () => {
    it('숨긴 카드는 이 스킬이 있을 때만 받고, 쓰지 않아도 라운드마다 새로 받는다', () => {
      expect(makeBattle().hidden).toBeNull()
      let current = makeBattle({}, { skills: ['addCard'] })
      let kept = 0
      for (let round = 0; round < 50; round++) {
        const before = current.hidden!
        current = startNextRound({ ...current, result: { kind: 'tie' } })
        if (isSameCard(current.hidden!, before)) kept++
        const dealt = [...current.hands.player, ...current.hands.ai, ...current.board]
        expect(dealt.some((card) => isSameCard(card, current.hidden!))).toBe(false)
      }
      expect(kept).toBeLessThan(5)
    })
    it('쓰면 손에 들어오고 다음 라운드에 새로 받는다', () => {
      const current = useSkill(makeSkillBattle({ firstAddSafe: true }), { skill: 'addCard' })
      expect(current.hands.player).toEqual(parseCards('Qh 3x 7r'))
      expect([current.hidden, current.energy, current.result]).toEqual([null, 2, null])
      const next = startNextRound({ ...current, result: { kind: 'tie' } })
      expect(next.hidden).not.toBeNull()
      expect(next.hands.player).toHaveLength(2)
    })
    it('발각 확률: 10%에서 10%p씩, 상한 100%, 새 전투에서 초기화', () => {
      const listChances = (firstAddSafe: boolean) =>
        [0, 1, 2, 9, 30].map((addCardUses) => getCatchPercent({ addCardUses, firstAddSafe }))
      expect(listChances(false)).toEqual([10, 20, 30, 100, 100])
      expect(listChances(true)).toEqual([0, 20, 30, 100, 100])
      const used = useSkill(makeSkillBattle(), { skill: 'addCard' })
      expect(getCatchPercent(used)).toBe(20)
      expect(getCatchPercent(startNextRound({ ...used, result: { kind: 'tie' } }))).toBe(20)
      expect(getCatchPercent(makeBattle({}, { skills: ['addCard'] }))).toBe(10)
    })
    it('들키면 라운드를 바로 지고 5 + 상대 투지의 피해를 받는다', () => {
      const current = useSkill(makeSkillBattle({ addCardUses: 9, street: 2, heat: { player: 3, ai: 4 } }), {
        skill: 'addCard',
      })
      expect(computeCaughtDamage(4)).toBe(9)
      expect(current.result).toEqual({ kind: 'caught', damage: 9, survived: false })
      expect(current.hp).toEqual({ player: 41, ai: 30 })
      expect(act(current, makeBurn(0))).toBe(current)
    })
    it('실제 발각 비율이 표시한 확률과 맞고 다른 스킬은 들키지 않는다', () => {
      let caught = 0
      for (let rng = 0; rng < 4000; rng++) {
        if (useSkill(makeSkillBattle({ rng, addCardUses: 1 }), { skill: 'addCard' }).result) caught++
        expect(useSkill(makeSkillBattle({ rng }), { skill: 'raiseRank', index: 0 }).result).toBeNull()
      }
      expect(caught / 4000).toBeGreaterThan(0.17)
      expect(caught / 4000).toBeLessThan(0.23)
    })
  })
})

describe('자동 스킬', () => {
  it('이기면 피해를 더하고, 져도 상대에게는 더하지 않는다', () => {
    expect(playShowdown('Kx 3r', 'Qh 3x', { skills: ['extraDamage'] }).result).toMatchObject({
      damage: 4 + 4,
      parts: { extra: 4 },
    })
    expect(playShowdown('Qh 3x', 'Kx 3r', { skills: ['extraDamage'] }).result).toMatchObject({
      damage: 4,
      parts: { extra: 0 },
    })
    const now = makeBattle({
      skills: ['extraDamage'],
      street: 3,
      board: BOARD,
      hands: { player: parseCards('Kx 3r'), ai: parseCards('Qh 3x') },
    })
    expect(computeDamageIfWin(now, 'player')).toBe(8)
  })
  it('지면 피해가 1/3 줄고(버림), 쓰러질 공격에도 발동한다', () => {
    const loseWithHp = (player: number) =>
      playShowdown('Qh 3x', 'Kx 3r', { skills: ['reduceDamage'], hp: { player, ai: 30 } })
    expect(loseWithHp(5)).toMatchObject({ hp: { player: 2 }, result: { damage: 3, parts: { blocked: 1 } } })
    expect(loseWithHp(4)).toMatchObject({ hp: { player: 1 }, result: { damage: 3 } })
    expect(loseWithHp(3)).toMatchObject({ hp: { player: 0 }, result: { damage: 3 } })
    const heavy = playShowdown('Qh 3x', 'Kx 3r', { skills: ['reduceDamage'], heat: { player: 6, ai: 9 } })
    expect(heavy.result).toMatchObject({ damage: 13, parts: { blocked: 6 } })
    expect(playShowdown('Kx 3r', 'Qh 3x', { skills: ['reduceDamage'] }).result).toMatchObject({
      damage: 4,
      parts: { blocked: 0 },
    })
  })
  it('상대가 후퇴하면 피해를 더하고, 내가 후퇴하거나 둘 다 후퇴하면 더하지 않는다', () => {
    const current = makeBattle({ street: 2, heat: { player: 4, ai: 0 }, skills: ['foldBonus'] })
    const withoutSkill = resolve({ ...current, skills: [] }, { player: makeBurn(0), ai: FOLD })
    expect(resolve(current, { player: makeBurn(0), ai: FOLD }).hp.ai).toBe(withoutSkill.hp.ai - 3)
    expect(resolve(current, { player: FOLD, ai: makeBurn(0) }).hp).toEqual(
      resolve({ ...current, skills: [] }, { player: FOLD, ai: makeBurn(0) }).hp,
    )
    expect(resolve(current, { player: FOLD, ai: FOLD }).result).toEqual({ kind: 'bothFold' })
  })
  it('패를 공개해 이기면 준 피해의 1/3(올림)을 회복하고, 문양 회복과 겹치며, 최대 체력을 넘지 않는다', () => {
    const changes = { skills: ['healOnWin' as const], hp: { player: 20, ai: 30 } }
    expect(playShowdown('Kx 3r', 'Qh 3x', changes).hp.player).toBe(22)
    expect(playShowdown('Kx 3r', 'Qh 3x', { ...changes, heat: { player: 5, ai: 0 } }).hp.player).toBe(23)
    expect(playShowdown('Kh 3h', 'Qd 3x', changes).hp.player).toBe(26)
    expect(playShowdown('Kx 3r', 'Qh 3x', { ...changes, hp: { player: 49, ai: 30 } }).hp.player).toBe(50)
    const lost = playShowdown('Qh 3x', 'Kx 3r', changes)
    expect(lost.hp).toEqual(playShowdown('Qh 3x', 'Kx 3r', { ...changes, skills: [] }).hp)
  })
  it('쓰러질 피해면 한 번만 10으로 버틴다. 후퇴와 발각에도 발동한다', () => {
    const low = { canSurvive: true, hp: { player: 3, ai: 30 } }
    const current = playShowdown('Qh 3x', 'Kx 3r', low)
    expect(current).toMatchObject({ canSurvive: false, hp: { player: 10 }, result: { survived: true } })
    expect(playShowdown('Qh 3x', 'Kx 3r', { ...low, canSurvive: false }).hp.player).toBe(0)
    expect(resolve(makeBattle({ ...low, street: 2 }), { player: FOLD, ai: makeBurn(0) }).hp.player).toBe(10)
    const caught = useSkill(
      makeBattle({ ...low, addCardUses: 9, energy: 5, skills: ['addCard'], hidden: parseCards('7r')[0]! }),
      { skill: 'addCard' },
    )
    expect(caught).toMatchObject({ hp: { player: 10 }, result: { kind: 'caught', survived: true } })
    expect(playShowdown('Kx 3r', 'Qh 3x', { canSurvive: true, hp: { player: 3, ai: 1 } })).toMatchObject({
      canSurvive: true,
      hp: { ai: 0 },
    })
  })
})

describe('새로 뽑기와 엿보기', () => {
  const makeOneSkillBattle = (skill: 'swapCard' | 'peekCard', seed = 1, changes: Partial<Battle> = {}) =>
    makeBattle({ street: 1, energy: 5, ...changes }, { seed, skills: [skill] })
  it('버린 카드만 바뀌고, 이미 나온 카드나 버린 카드는 다시 뽑지 않는다', () => {
    const drawn = new Set<number>()
    for (let seed = 0; seed < 300; seed++) {
      const current = makeOneSkillBattle('swapCard', seed)
      const after = useSkill(current, { skill: 'swapCard', index: 0 })
      const [card, kept] = after.hands.player
      expect(kept).toEqual(current.hands.player[1])
      const dealt = [...current.hands.player, ...current.hands.ai, ...current.board]
      expect(dealt.some((other) => isSameCard(other, card!))).toBe(false)
      expect(after).toMatchObject({ energy: 3, usedSkill: 'swapCard', board: current.board, aiSeed: current.aiSeed })
      drawn.add(getCardIndex(card!))
    }
    expect(drawn.size).toBeGreaterThan(45)
    expect(
      [0, 1, 2, 3].map((street) => listSkillOptions(makeOneSkillBattle('swapCard', 1, { street }), 'swapCard').length),
    ).toEqual([2, 2, 2, 0])
    expect(canUseSkill(makeOneSkillBattle('swapCard'), { skill: 'swapCard', index: 2 })).toBe(false)
  })
  it('상대 카드 한 장을 이번 라운드에만 보고, 상대는 모른다', () => {
    const current = makeOneSkillBattle('peekCard')
    expect(getSeenCards(current)).toEqual([])
    const after = useSkill(current, { skill: 'peekCard' })
    expect(getSeenCards(after)).toEqual([current.hands.ai[0]])
    expect(after.energy).toBe(3)
    expect(makeAiView(after)).toEqual(makeAiView(current))
    expect(act(after, makeBurn(0)).lastActions).toEqual(act(current, makeBurn(0)).lastActions)
    expect(getSeenCards(startNextRound({ ...after, result: { kind: 'tie' } }))).toEqual([])
  })
  it('본 카드를 넣으면 승률 추정이 실제에 가까워진다', () => {
    const estimateWin = (seen: string) =>
      estimate(parseCards('Kx 3r'), BOARD, 400, makeRng(1), seen ? parseCards(seen) : []).win
    expect(estimateWin('Ad')).toBeLessThan(estimateWin('') + 60)
    expect(estimateWin('Kr')).toBeLessThan(estimateWin('4x'))
    expect(estimate(parseCards('Kx 3r'), BOARD, 50, makeRng(1), parseCards('Kr Kh')).win).toBe(0)
  })
})

describe('기억', () => {
  it('공개된 것만 다음 라운드로 넘긴다', () => {
    const first = makeBattle()
    expect(first.memory).toEqual({ lostLast: false, foeLastHeat: null, foeFolds: 0, rounds: 0 })
    const won = startNextRound(playShowdown('Kx 3r', 'Qh 3x', { heat: { player: 5, ai: 2 } }))
    expect(won.memory).toEqual({ lostLast: true, foeLastHeat: 5, foeFolds: 0, rounds: 1 })
    const folded = startNextRound(
      resolve({ ...won, street: 2, heat: { player: 2, ai: 0 } }, { player: FOLD, ai: makeBurn(0) }),
    )
    expect(folded.memory).toEqual({ lostLast: false, foeLastHeat: 2, foeFolds: 1, rounds: 2 })
  })
})

describe('성격', () => {
  const TRIALS = 150
  /** 같은 상황을 여러 번 겪게 해 불태운 양의 평균과 후퇴 비율을 본다. 후퇴는 0으로 센다. */
  const measureHabits = (
    who: keyof typeof PERSONALITIES,
    hand: string,
    board: string,
    changes: Partial<ReturnType<typeof makeAiView>> = {},
  ) => {
    let heat = 0
    let folds = 0
    for (let trial = 0; trial < TRIALS; trial++) {
      const view = {
        ...makeAiView(makeBattle()),
        hand: parseCards(hand),
        board: parseCards(board),
        canFold: true,
        myHp: 40,
        foeHp: 40,
        ...changes,
      }
      const action = decide(view, PERSONALITIES[who], trial, trial * 101)
      if (action.type === 'fold') folds++
      else heat += action.amount
    }
    return { heat: heat / TRIALS, folds: folds / TRIALS }
  }
  const makeMemory = (changes: Partial<Memory> = {}): Memory => ({
    lostLast: false,
    foeLastHeat: 3,
    foeFolds: 0,
    rounds: 4,
    ...changes,
  })
  const WEAK = ['3r 7h', 'Kd Jx 9r 5d'] as const
  const STRONG = ['Kr Kh', 'Kd Jx 9r 5d'] as const

  it('겁쟁이는 투지에 밀려 물러나고, 바위형은 절대 물러나지 않는다', () => {
    expect(measureHabits('coward', ...WEAK, { foeHeat: 6 }).folds).toBeGreaterThan(0.9)
    expect(measureHabits('charger', ...WEAK, { foeHeat: 6 }).folds).toBeLessThan(0.3)
    expect(measureHabits('rock', ...WEAK, { foeHeat: 9 }).folds).toBe(0)
  })
  it('허풍쟁이는 약한 패로도 불태우고, 정직형은 그러지 않는다', () => {
    expect(measureHabits('bluffer', ...WEAK, { canFold: false }).heat).toBeGreaterThan(1.2)
    expect(measureHabits('honest', ...WEAK, { canFold: false }).heat).toBeLessThan(0.3)
    expect(measureHabits('honest', ...STRONG).heat).toBeGreaterThan(2.5)
  })
  it('매복형은 강한 패로 참다가 마지막에 크게 불태운다', () => {
    expect(measureHabits('ambusher', ...STRONG).heat).toBe(0)
    expect(measureHabits('ambusher', STRONG[0], `${STRONG[1]} 2h`).heat).toBe(3)
  })
  it('변덕형은 라운드마다 성격이 바뀌고 라운드 안에서는 그대로다', () => {
    const getStyle = (mood: number) => chooseStyle(PERSONALITIES.fickle, makeMemory(), mood)
    expect(new Set(Array.from({ length: 100 }, (_, index) => getStyle(index * 7919))).size).toBe(
      CONFIG.ai.traits.fickle.length,
    )
    expect(getStyle(5)).toBe(getStyle(5))
  })
  it('복수형은 진 다음 라운드에 더 불태운다', () => {
    const calm = measureHabits('avenger', ...WEAK, { memory: makeMemory() })
    const angry = measureHabits('avenger', ...WEAK, { memory: makeMemory({ lostLast: true }) })
    expect(angry.heat).toBeGreaterThan(calm.heat + 0.8)
  })
  it('흉내형은 지난 라운드에 플레이어가 불태운 만큼 채운다', () => {
    for (const target of [0, 4, 9]) {
      let heat = 0
      for (const [board, street] of [
        ['', 0],
        ['Kd Jx 9r', 1],
        ['Kd Jx 9r 5d', 2],
        ['Kd Jx 9r 5d 2h', 3],
      ] as const) {
        const view = {
          ...makeAiView(makeBattle()),
          hand: parseCards('Kr Kh'),
          board: board ? parseCards(board) : [],
          myHeat: heat,
          memory: makeMemory({ foeLastHeat: target }),
        }
        const action = decide(view, PERSONALITIES.mimic, street, 1)
        heat += action.type === 'burn' ? action.amount : NaN
      }
      expect(heat).toBe(target)
    }
  })
  it('지배자는 플레이어가 자주 물러나면 블러프를 늘리고, 안 물러나면 줄인다', () => {
    const getBluff = (foeFolds: number) =>
      chooseStyle(PERSONALITIES.ruler, makeMemory({ foeFolds, rounds: 8 }), 0).bluff
    expect(getBluff(0)).toBeLessThan(PERSONALITIES.ruler.bluff)
    expect(getBluff(6)).toBeGreaterThan(PERSONALITIES.ruler.bluff + 20)
    expect(chooseStyle(PERSONALITIES.ruler, makeMemory({ rounds: 0 }), 0).bluff).toBe(PERSONALITIES.ruler.bluff)
  })
})

describe('AI', () => {
  it('플레이어만 아는 정보가 바뀌어도 선택이 같다', () => {
    for (let seed = 0; seed < 100; seed++) {
      const current = makeBattle(
        { street: seed % 4 },
        { seed, skills: ['addCard', 'changeSuit'], opponent: OPPONENTS[seed % 10]! },
      )
      const other: Battle = {
        ...current,
        hidden: null,
        energy: 0,
        skills: [],
        canSurvive: true,
        usedSkill: seed % 2 ? 'addCard' : 'peekCard',
        addCardUses: 4,
        hands: { ...current.hands, player: parseCards('2h 2x 2r') },
        rng: current.rng + 1,
        board: [
          ...getRevealedBoard(current),
          ...current.board.slice(getRevealedBoard(current).length).map(() => parseCards('Ah')[0]!),
        ],
      }
      expect(makeAiView(other)).toEqual(makeAiView(current))
      expect(act(current, makeBurn(0)).lastActions!.ai).toEqual(act(other, makeBurn(3)).lastActions!.ai)
    }
  })
  it('넘기는 정보의 목록이 고정되어 있다', () => {
    expect(Object.keys(makeBattle().memory).sort()).toEqual(['foeFolds', 'foeLastHeat', 'lostLast', 'rounds'])
    expect(Object.keys(makeAiView(makeBattle())).sort()).toEqual([
      'board',
      'canFold',
      'foeChoices',
      'foeHeat',
      'foeHp',
      'hand',
      'isFoeLeading',
      'isHeld',
      'memory',
      'myHeat',
      'myHp',
    ])
  })
  it('같은 상황에서도 선택이 달라진다', () => {
    const view = makeAiView(makeBattle({ street: 2 }))
    const seen = new Set(
      Array.from({ length: 80 }, (_, seed) => JSON.stringify(decide(view, PERSONALITIES.charger, seed, seed * 7))),
    )
    expect(seen.size).toBeGreaterThan(1)
  })
  it('후퇴하면 쓰러지는 때에는 후퇴하지 않는다', () => {
    for (let seed = 0; seed < 200; seed++) {
      const view = { ...makeAiView(makeBattle({ street: 1 }, { seed })), foeHeat: 9, myHp: 7 }
      expect(decide(view, PERSONALITIES[OPPONENTS[seed % 10]!], seed, seed).type).toBe('burn')
    }
  })
})

describe('무작위 전투', () => {
  const BATTLES = 10_000
  const MAX_STEPS = 5000
  /** AI 판단까지 도는 것은 이만큼에 하나만. 전체를 돌리는 것은 npm run sim이 한다. */
  const AI_BATTLE_EVERY = 53
  const rng = makeRng(2026)

  /** 조건을 무작위로 정한 전투 */
  const startRandomBattle = (index: number) => {
    const maxHp = { player: 50, ai: 30 + (index % 3) * 10 }
    return startBattle({
      opponent: OPPONENTS[index % 10]!,
      level: 1 + (index % MAX_LEVEL),
      skills: SKILLS.filter(() => rng.rollPercent(60)),
      hp: maxHp,
      maxHp,
      energy: rng.rollPercent(50) ? 2 : 5,
      firstAddSafe: rng.rollPercent(50),
      canSurvive: rng.rollPercent(50),
      seed: rng.nextSeed(),
    })
  }
  const chooseRandomAction = (current: Battle, side: Side) => {
    if (canFold(current, side) && rng.rollPercent(15)) return FOLD
    return makeBurn(isLegal(current, side, makeBurn(1)) ? rng.nextInt(4) : 0)
  }
  /** 스킬을 쓰거나 행동한다 */
  const playRandomly = (current: Battle, hasAi: boolean) => {
    const uses = current.skills.flatMap((skill) => listSkillOptions(current, skill))
    if (uses.length && rng.rollPercent(40)) return useSkill(current, uses[rng.nextInt(uses.length)]!)
    if (hasAi) return act(current, chooseRandomAction(current, 'player'))
    return resolve(current, {
      player: chooseRandomAction(current, 'player'),
      ai: chooseRandomAction(current, 'ai'),
    })
  }
  const isInRange = ({ hp, maxHp, energy, heat }: Battle) => {
    const isWithin = (value: number, max: number) => Number.isInteger(value) && value >= 0 && value <= max
    const isSideInRange = (side: Side) => isWithin(hp[side], maxHp[side]) && isWithin(heat[side], CONFIG.heat.max)
    return isSideInRange('player') && isSideInRange('ai') && isWithin(energy, CONFIG.energy.max)
  }

  it('무작위 행동으로 1만 번 싸워도 끝나고 값이 범위를 지킨다', () => {
    for (let index = 0; index < BATTLES; index++) {
      let current = startRandomBattle(index)
      for (let steps = 1; ; steps++) {
        if (steps > MAX_STEPS) throw new Error(`전투 ${index}이 끝나지 않는다`)
        if (!isInRange(current)) throw new Error(`범위를 벗어남: ${JSON.stringify(current)}`)
        const next = current.result ? startNextRound(current) : playRandomly(current, index % AI_BATTLE_EVERY === 0)
        // 전투가 끝났으면 다음 라운드가 열리지 않는다.
        if (current.result && next === current) break
        current = next
      }
      expect(Math.min(current.hp.player, current.hp.ai)).toBe(0)
    }
  }, 120_000)
})

describe('난이도와 판단력', () => {
  it('판단력 0이면 성격 그대로, 오를수록 노련한 쪽으로, 내릴수록 서툰 쪽으로 간다', () => {
    const { bluffer } = PERSONALITIES
    expect(applySense(bluffer, 0)).toEqual(bluffer)
    expect(applySense(bluffer, 100)).toEqual({ bluff: bluffer.bluff, ...CONFIG.ai.seasoned })
    expect(applySense(bluffer, -100)).toEqual({ bluff: bluffer.bluff, ...CONFIG.ai.clumsy })
  })
  it('가장 높은 난이도에서도 바위형은 물러나지 않고, 겁쟁이는 돌격형보다 잘 물러난다', () => {
    const getTopStyle = (who: keyof typeof PERSONALITIES) =>
      applySense(PERSONALITIES[who], LEVELS[MAX_LEVEL - 1]!.sense)
    expect(getTopStyle('rock').retreatAt).toBe(NEVER_RETREAT)
    expect(getTopStyle('coward').retreatAt).toBeLessThan(getTopStyle('charger').retreatAt)
    expect(getTopStyle('coward').fear).toBeGreaterThan(getTopStyle('charger').fear + 10)
  })
  it('난이도가 달라도 AI가 보는 정보는 같다', () => {
    const views = LEVELS.map((_, index) => makeAiView(makeBattle({}, { level: index + 1 })))
    for (const view of views) expect(view).toEqual(views[0])
  })
})

describe('선후공', () => {
  const startTurns = (first: 'player' | 'ai', changes: Partial<Battle> = {}, seed = 1, foe = PERSONALITIES.rock) => ({
    ...takeTurns(makeBattle({}, { seed }), first, foe),
    ...changes,
  })

  /** 상대가 볼 수 없는 내 패와 스킬만 바꾼 같은 전투 */
  const hideMyChanges = (current: Battle): Battle => ({
    ...current,
    hands: { ...current.hands, player: parseCards('Ax Ar') },
    usedSkill: 'peekCard',
    energy: 0,
  })

  it('선공을 정하지 않으면 아무도 먼저 행동하지 않는다', () => {
    const current = makeBattle()
    expect([current.first, current.opened]).toEqual([undefined, undefined])
  })
  it('상대가 선공이면 내가 고르기 전에 행동이 공개되고, 라운드마다 선공이 바뀐다', () => {
    const current = startTurns('ai')
    expect(current.opened).toMatchObject({ type: 'burn', amount: current.heat.ai })
    const next = startNextRound({ ...current, result: { kind: 'tie' } })
    expect(next).toMatchObject({ first: 'player', opened: null, round: 2 })
    expect(next.heat.ai).toBe(0)
  })
  it('선공이 후퇴하면 후공은 행동하지 않고 라운드가 끝난다', () => {
    const current = act(startTurns('player', { heat: { player: 0, ai: 4 } }), FOLD)
    expect(current.result).toMatchObject({ kind: 'fold', loser: 'player', damage: computeFoldDamage(4, 0) })
    expect(current.heat.ai).toBe(4)
    // 직전 선택의 행동이 남아 이번 것처럼 보이지 않게 한다.
    const later = act(
      { ...startTurns('player'), street: 1, lastActions: { player: makeBurn(3), ai: makeBurn(2) } },
      FOLD,
    )
    expect(later.lastActions).toBeNull()
  })
  it('후공의 후퇴 피해에는 방금 공개된 투지도 들어간다', () => {
    const current = startTurns('ai', { heat: { player: 0, ai: 3 }, opened: makeBurn(3) })
    expect(act(current, FOLD).result).toMatchObject({ kind: 'fold', loser: 'player', damage: computeFoldDamage(3, 0) })
  })
  it('선공인 상대의 행동은 내 패와 스킬이 달라도 같다', () => {
    for (let seed = 0; seed < 60; seed++) {
      const current = startTurns('ai', {}, seed, PERSONALITIES.ambusher)
      if (current.result) continue
      const [after, otherAfter] = [current, hideMyChanges(current)].map((each) =>
        act(each, makeBurn(0), PERSONALITIES.ambusher),
      )
      expect(after!.opened).toEqual(otherAfter!.opened)
    }
  })
  it('후공인 상대는 공개된 투지에는 반응하지만 내 패와 스킬은 모른다', () => {
    const replies = [0, 3].map((amount) => {
      let folds = 0
      for (let seed = 0; seed < 200; seed++) {
        const current = startTurns('player', { street: 1 }, seed)
        const [after, otherAfter] = [current, hideMyChanges(current)].map((each) =>
          act(each, makeBurn(amount), PERSONALITIES.honest),
        )
        expect([after!.heat.ai, after!.result]).toEqual([otherAfter!.heat.ai, otherAfter!.result])
        if (after!.result) folds++
      }
      return folds
    })
    expect(replies[1]).toBeGreaterThan(replies[0]!)
  })
  it('끝까지 가면 후공이 행동한 뒤 패를 공개한다', () => {
    let current = startTurns('player')
    for (let street = 0; street < 4; street++) current = act(current, makeBurn(1), PERSONALITIES.rock)
    expect(current.street).toBe(3)
    expect(['showdown', 'tie']).toContain(current.result?.kind)
  })
})

describe('선후공의 판단', () => {
  const TRIALS = 150
  const makeHabit = (choices: number, heat: number): Memory => ({
    lostLast: false,
    foeLastHeat: 3,
    foeFolds: 0,
    rounds: 4,
    habit: { lead: { choices, heat }, follow: { choices: 0, heat: 0 } },
  })
  /** 바닥 3장이 나온 뒤, 선공인 플레이어가 투지를 태운 상황 */
  const makeView = (hand: string, board: string, foeHeat: number, memory = makeHabit(0, 0)) => ({
    ...makeAiView(takeTurns(makeBattle(), 'player')),
    hand: parseCards(hand),
    board: parseCards(board),
    canFold: true,
    myHp: 40,
    foeHp: 40,
    foeChoices: 2,
    foeHeat,
    memory,
  })
  /** 성격만 남기고 버릇(trait)은 뺀 상대가 물러나는 비율 */
  const measureFolds = (view: ReturnType<typeof makeView>, who: keyof typeof PERSONALITIES = 'fickle') => {
    const personality = { ...PERSONALITIES[who], trait: undefined }
    const actions = Array.from({ length: TRIALS }, (_, trial) => decide(view, personality, trial, trial * 101))
    return actions.filter((action) => action.type === 'fold').length / TRIALS
  }
  const estimateWin = (view: ReturnType<typeof makeView>) =>
    estimate(view.hand, view.board, 3000, makeRng(5), [], readTell(view, 18)).win

  it('같은 압박이라도 강한 패로는 버티고 약한 패로는 물러난다', () => {
    expect(measureFolds(makeView('Kr Kh', 'Kd 7x 2r', 6))).toBe(0)
    expect(measureFolds(makeView('3r 4h', 'Kd Qx 9r', 6))).toBeGreaterThan(0.5)
  })
  it('같은 손패라도 공통 카드에 따라 판단이 달라진다', () => {
    expect(measureFolds(makeView('8r 7h', '8d 7x 2r', 6))).toBeLessThan(0.05)
    expect(measureFolds(makeView('8r 7h', 'Ad Kd Qd', 6))).toBeGreaterThan(0.5)
  })
  it('투지를 보고 깎는 승률은 강한 패일수록 작다', () => {
    const getDrop = (hand: string, board: string) =>
      estimateWin(makeView(hand, board, 2)) - estimateWin(makeView(hand, board, 6))
    expect(getDrop('Kr Kh', 'Kd 7x 2r')).toBeLessThan(getDrop('9r 9h', 'Kd 7x 2r'))
    expect(getDrop('9r 9h', 'Kd 7x 2r')).toBeGreaterThan(0)
  })
  it('늘 세게 태우던 상대의 압박은 덜 무서워하고, 참던 상대의 압박은 더 무서워한다', () => {
    const getTell = (memory: Memory) => readTell(makeView('9r 9h', 'Kd 7x 2r', 6, memory), 18)
    expect(getTell(makeHabit(12, 34))).toBeLessThan(getTell(makeHabit(0, 0)))
    expect(getTell(makeHabit(12, 0))).toBeGreaterThan(getTell(makeHabit(0, 0)))
  })
  it('같은 패와 상황에서도 성격에 따라 물러나는 정도가 다르다', () => {
    const view = makeView('5r 4h', 'Kd Tx 2r', 6)
    expect(measureFolds(view, 'coward')).toBeGreaterThan(measureFolds(view, 'charger') + 0.2)
    expect(measureFolds(view, 'rock')).toBe(0)
  })
  it('뒤집을 가망이 있는 패로 더 자주 허세를 부린다', () => {
    const { bluffer } = PERSONALITIES
    const getBluffChance = (hand: string, board: string) =>
      computeBluffPercent(bluffer, estimate(parseCards(hand), parseCards(board), 3000, makeRng(5)))
    expect(getBluffChance('9d 8d', 'Kd 7x 2d')).toBeGreaterThan(bluffer.bluff)
    expect(getBluffChance('2h 3r', 'Kd Qx 9d 8r 7x')).toBeLessThan(bluffer.bluff)
  })
  it('동시에 고르는 지금 게임에서는 새 판단을 쓰지 않는다', () => {
    const current = makeBattle({ street: 2, heat: { player: 9, ai: 0 } })
    expect(makeAiView(current).foeChoices).toBeNull()
    expect(readTell(makeAiView(current), 70)).toBe(0)
    expect(startNextRound({ ...current, result: { kind: 'tie' } }).memory.habit).toBeUndefined()
  })
  it('방해받아 참을 수밖에 없던 선택은 낌새로도 버릇으로도 세지 않는다', () => {
    for (const first of ['player', 'ai'] as const) {
      const free = { ...takeTurns(makeBattle(), first), heat: { player: 0, ai: 0 }, result: null }
      const held = { ...free, held: 'player' as const }
      expect(readTell({ ...makeAiView(held) }, 70)).toBe(0)
      const later = { street: 2, heat: { player: 3, ai: 0 } }
      expect(makeAiView({ ...held, ...later }).foeChoices).toBe(makeAiView({ ...free, ...later }).foeChoices! - 1)
      const seat = first === 'player' ? 'lead' : 'follow'
      const tied = { street: 3, heat: { player: 6, ai: 0 }, result: { kind: 'tie' as const } }
      expect(startNextRound({ ...held, ...tied }).memory.habit![seat]).toEqual({ choices: 3, heat: 6 })
      expect(startNextRound({ ...free, ...tied }).memory.habit![seat]).toEqual({ choices: 4, heat: 6 })
    }
  })
  it('플레이어가 공개한 투지만 자리별로 기억한다', () => {
    const current = { ...takeTurns(makeBattle(), 'player'), street: 2, heat: { player: 5, ai: 0 } }
    const next = startNextRound({ ...current, result: { kind: 'fold', loser: 'ai', damage: 1, survived: false } })
    expect(next.memory.habit).toEqual({ lead: { choices: 3, heat: 5 }, follow: { choices: 0, heat: 0 } })
    expect(
      startNextRound({
        ...next,
        street: 1,
        heat: { player: 1, ai: 0 },
        result: { kind: 'caught', damage: 1, survived: false },
      }).memory.habit,
    ).toEqual({ lead: { choices: 3, heat: 5 }, follow: { choices: 1, heat: 1 } })
  })
})
