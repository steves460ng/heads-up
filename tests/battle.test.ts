import { describe, expect, it } from 'vitest'
import { bluffChance, decide, estimate, readTell, styleOf, withSense, type Memory } from '../src/core/ai.ts'
import {
  act, aiView, canFold, canUseSkill, catchPercent, damageIfWin, isLegal, nextRound, resolve, revealedBoard, seenCards,
  skillOptions, startBattle, takeTurns, useSkill, type Battle,
} from '../src/core/battle.ts'
import { cardIndex, sameCard } from '../src/core/cards.ts'
import { CONFIG, LEVELS, MAX_LEVEL, NEVER_RETREAT, OPPONENTS, PERSONALITIES, SKILLS } from '../src/core/config.ts'
import { makeRng } from '../src/core/rng.ts'
import { caughtDamage, damageParts, foldDamage, totalDamage } from '../src/core/rules.ts'
import { battle, burn, cards, FOLD } from './helpers.ts'

/** 가운데에 아무 족보도 없어 손의 숫자로 승부가 갈리는 판 */
const BOARD = cards('2d 5r 8h Jx Kd')
const showdown = (player: string, ai: string, over: Partial<Battle> = {}) =>
  resolve(battle({ street: 3, board: BOARD, hands: { player: cards(player), ai: cards(ai) }, ...over }), {
    player: burn(0), ai: burn(0),
  })

describe('라운드', () => {
  it('각자 2장, 가운데 0·3·4·5장, 겹치는 카드 없음', () => {
    const b = battle({}, { skills: ['addCard'] })
    const all = [...b.hands.player, ...b.hands.ai, ...b.board, b.hidden!]
    expect(new Set(all.map(cardIndex)).size).toBe(10)
    expect([0, 1, 2, 3].map((street) => revealedBoard({ ...b, street }).length)).toEqual([0, 3, 4, 5])
  })

  it('후퇴는 언제나 할 수 있고, 방해받은 첫 선택에서만 못 한다', () => {
    for (const street of [0, 1, 2, 3]) expect(canFold(battle({ street }), 'player')).toBe(true)
    const held = battle({ held: 'player' })
    expect(isLegal(held, 'player', FOLD)).toBe(false)
    expect(isLegal(held, 'ai', FOLD)).toBe(true)
    expect(isLegal({ ...held, street: 1 }, 'player', FOLD)).toBe(true)
  })
  it('가운데 카드가 나오기 전에 물러나면 덜 아프다', () => {
    const lost = (street: number) => 50 - resolve(battle({ street, heat: { player: 0, ai: 1 } }), { player: FOLD, ai: burn(3) }).hp.player
    expect([0, 1, 2, 3].map(lost)).toEqual([3, 5, 5, 5])
  })

  it('투지는 0~3만 불태울 수 있고 9를 넘지 않는다', () => {
    for (const n of [-1, 4, 1.5]) expect(isLegal(battle(), 'player', burn(n))).toBe(false)
    const b = resolve(battle({ street: 2, heat: { player: 8, ai: 6 } }), { player: burn(1), ai: burn(3) })
    expect(b.heat).toEqual({ player: 9, ai: 9 })
    expect(isLegal(battle({ heat: { player: 8, ai: 6 } }), 'player', burn(2))).toBe(false)
    expect(isLegal(b, 'player', burn(0))).toBe(true)
    expect(isLegal(b, 'player', burn(1))).toBe(false)
  })

  it('투지는 다음 라운드에 0으로 돌아간다', () => {
    const b = nextRound(showdown('Ax Kr', 'Qh 3r', { heat: { player: 5, ai: 4 } }))
    expect(b.heat).toEqual({ player: 0, ai: 0 })
    expect([b.round, b.street, b.result]).toEqual([2, 0, null])
  })

  it('마나는 2로 시작해 라운드마다 1 얻고 5를 넘지 않는다', () => {
    let b = battle()
    const seen = [b.energy]
    for (let i = 0; i < 4; i++) seen.push((b = nextRound({ ...b, result: { kind: 'tie' } })).energy)
    expect(seen).toEqual([3, 4, 5, 5, 5])
  })
})

describe('피해', () => {
  it('예시: 스트레이트 10 + 투지 5 + 상대 투지 6 + 문양 3 = 24', () => {
    const parts = damageParts(10, cards('Kd 7d 9x'), 5, 6)
    expect(parts).toEqual({ power: 10, winnerHeat: 5, loserHeat: 6, suitDamage: 3, extra: 0, blocked: 0 })
    expect(totalDamage(parts)).toBe(24)
  })
  it('진 쪽이 태운 투지도 모두 피해가 된다', () => {
    expect([0, 1, 2, 5, 9].map((h) => damageParts(2, [], 0, h).loserHeat)).toEqual([0, 1, 2, 5, 9])
  })
  it('후퇴 피해 = 4 + 올림(상대 투지 / 4)', () => {
    expect([0, 1, 2, 3, 9].map((heat) => foldDamage(heat, 1))).toEqual([4, 5, 5, 5, 7])
  })
  it('후퇴 피해는 이번 선택 전까지 쌓인 투지로 계산한다', () => {
    const b = resolve(battle({ street: 2, heat: { player: 2, ai: 3 } }), { player: FOLD, ai: burn(3) })
    expect(b.result).toEqual({ kind: 'fold', loser: 'player', damage: 5, survived: false })
    expect(b.hp).toEqual({ player: 45, ai: 30 })
  })
  it('둘 다 후퇴하면 피해가 없다', () => {
    const b = resolve(battle({ street: 3, heat: { player: 9, ai: 9 } }), { player: FOLD, ai: FOLD })
    expect(b.result).toEqual({ kind: 'bothFold' })
    expect(b.hp).toEqual({ player: 50, ai: 30 })
  })
  it('패를 공개하면 진 쪽이 다친다', () => {
    const won = showdown('Kx 3r', 'Qh 3x', { heat: { player: 2, ai: 3 } })
    expect(won.result).toMatchObject({ kind: 'showdown', winner: 'player', damage: 4 + 2 + 3 })
    expect(won.hp).toEqual({ player: 50, ai: 21 })
    expect(showdown('Qh 3x', 'Kx 3r').hp).toEqual({ player: 46, ai: 30 })
  })
  it('마지막 공개에서 불태운 투지도 피해에 들어간다', () => {
    const b = battle({ street: 3, board: BOARD, hands: { player: cards('Kx 3r'), ai: cards('Qh 3x') } })
    expect(resolve(b, { player: burn(3), ai: burn(1) }).result).toMatchObject({ damage: 4 + 3 + 1 })
  })
  it('비기면 피해도 문양 효과도 없다', () => {
    const b = showdown('Qr 3r', 'Qx 3x', { hp: { player: 20, ai: 20 } })
    expect(b.result).toEqual({ kind: 'tie' })
    expect(b.hp).toEqual({ player: 20, ai: 20 })
    expect([b.energy, b.next]).toEqual([3, { held: null, aiHeat: 0 }])
  })
  it('체력은 0 아래로 내려가지 않는다', () => {
    const b = showdown('Kx 3r', 'Qh 3x', { hp: { player: 50, ai: 1 } })
    expect(b.hp.ai).toBe(0)
    expect(nextRound(b)).toBe(b)
  })
  it('지금 이기면 줄 피해', () => {
    const b = battle({ board: cards('Tr Jx Qh 4r 2h'), street: 2, heat: { player: 2, ai: 4 },
      hands: { player: cards('Kd 7d'), ai: cards('3h 3x') } })
    expect(damageIfWin(b, 'player')).toBe(11)
  })
})

describe('네 문양', () => {
  it('피해: +3', () => {
    expect(showdown('Kd 3d', 'Qh 3x').result).toMatchObject({ damage: 7, suit: 'damage' })
    expect(showdown('Qh 3x', 'Kd 3d').hp.player).toBe(43)
  })
  it('자원: 플레이어는 마나 +2(최대 5), AI는 다음 라운드 투지 1', () => {
    expect(showdown('Kr 3r', 'Qh 3x', { energy: 1 }).energy).toBe(3)
    expect(showdown('Kr 3r', 'Qh 3x', { energy: 4 }).energy).toBe(5)
    const lost = showdown('Qh 3x', 'Kr 3r', { energy: 1 })
    expect(lost.energy).toBe(1)
    const next = nextRound(lost)
    expect(next.heat).toEqual({ player: 0, ai: 1 })
    expect(nextRound({ ...next, result: { kind: 'tie' } }).heat.ai).toBe(0)
  })
  it('회복: 4, 최대 체력까지', () => {
    expect(showdown('Kh 3h', 'Qd 3x', { hp: { player: 20, ai: 30 } }).hp.player).toBe(24)
    expect(showdown('Kh 3h', 'Qd 3x', { hp: { player: 48, ai: 30 } }).hp.player).toBe(50)
    expect(showdown('Qd 3x', 'Kh 3h', { hp: { player: 50, ai: 10 } }).hp.ai).toBe(14)
  })
  it('방해: 다음 라운드 첫 선택에서 진 쪽은 참기만', () => {
    const next = nextRound(showdown('Kx 3x', 'Qh 3r'))
    expect(aiView(next).mustHold).toBe(true)
    expect(isLegal(next, 'ai', burn(1))).toBe(false)
    expect(isLegal(next, 'ai', burn(0))).toBe(true)
    expect(isLegal(next, 'player', burn(3))).toBe(true)
    expect(isLegal({ ...next, street: 1 }, 'ai', burn(3))).toBe(true)
    expect(act(next, burn(0)).lastActions!.ai).toEqual(burn(0))
    expect(isLegal(nextRound(showdown('Qh 3r', 'Kx 3x')), 'player', burn(1))).toBe(false)
  })
  it('손이 3장이어도 두 장이 같으면 발동한다', () => {
    expect(showdown('Kd 3d 6x', 'Qh 3x').result).toMatchObject({ suit: 'damage' })
  })
  it('문양이 다르거나 후퇴로 끝나면 발동하지 않는다', () => {
    expect(showdown('Kr 3h', 'Qh 3x').result).toMatchObject({ suit: null })
    const b = battle({ street: 2, hp: { player: 20, ai: 30 }, hands: { player: cards('Kh 3h'), ai: cards('Qd 3x') } })
    expect(resolve(b, { player: burn(0), ai: FOLD }).hp.player).toBe(20)
  })
})

it('카드를 더한 손도 승부와 승률 계산에서 2장까지만 쓴다', () => {
  const hands = { player: cards('4d Ar 4h'), ai: cards('Kd Kr') }
  const board = cards('Ah 4r 5d Kx 9h')
  expect(resolve(battle({ street: 3, board, hands }), { player: burn(0), ai: burn(0) }).result).toMatchObject({ kind: 'showdown', winner: 'ai' })
  expect(estimate(hands.player, board, 50, makeRng(1), hands.ai).win).toBe(0)
})

describe('스킬', () => {
  const withSkills = (over: Partial<Battle> = {}) =>
    battle({ street: 1, energy: 5, board: BOARD, hands: { player: cards('Qh 3x'), ai: cards('9d 9r') }, hidden: cards('7r')[0]!, ...over },
      { skills: ['addCard', 'raiseRank', 'changeSuit'] })

  it('시점: 추가와 문양은 가운데 4장까지, 숫자 올리기는 3장까지', () => {
    const ready = (street: number) =>
      (['addCard', 'raiseRank', 'changeSuit'] as const).map((s) => skillOptions(withSkills({ street }), s).length > 0)
    expect([0, 1, 2, 3].map(ready)).toEqual([[true, true, true], [true, true, true], [true, false, true], [false, false, false]])
  })
  it('마나가 모자라거나 없는 스킬은 쓸 수 없다', () => {
    expect(canUseSkill(withSkills({ energy: 2 }), { skill: 'addCard' })).toBe(false)
    expect(canUseSkill(withSkills({ energy: 0 }), { skill: 'raiseRank', index: 0 })).toBe(false)
    expect(canUseSkill(withSkills({ energy: 0 }), { skill: 'changeSuit', index: 0, suit: 'damage' })).toBe(false)
    expect(canUseSkill(withSkills({ skills: ['addCard'] }), { skill: 'raiseRank', index: 0 })).toBe(false)
  })
  it('한 라운드에 하나만', () => {
    const b = useSkill(withSkills(), { skill: 'changeSuit', index: 0, suit: 'damage' })
    expect([b.energy, b.usedSkill]).toEqual([4, 'changeSuit'])
    expect(canUseSkill(b, { skill: 'raiseRank', index: 0 })).toBe(false)
    expect(nextRound({ ...b, result: { kind: 'tie' } }).usedSkill).toBeNull()
  })
  it('숫자 올리기: K는 A가 되고 A에는 쓸 수 없다', () => {
    const b = withSkills({ hands: { player: cards('Kx Ah'), ai: cards('9d 9r') } })
    expect(useSkill(b, { skill: 'raiseRank', index: 0 }).hands.player).toEqual(cards('Ax Ah'))
    expect(canUseSkill(b, { skill: 'raiseRank', index: 1 })).toBe(false)
  })
  it('문양 바꾸기: 같은 문양으로는 쓸 수 없다', () => {
    expect(useSkill(withSkills(), { skill: 'changeSuit', index: 1, suit: 'heal' }).hands.player).toEqual(cards('Qh 3h'))
    expect(canUseSkill(withSkills(), { skill: 'changeSuit', index: 1, suit: 'disrupt' })).toBe(false)
  })
  it('내 손, 숨긴 카드, 공개된 가운데 카드와 겹치면 쓸 수 없다', () => {
    const can = (hand: string, over: Partial<Battle> = {}) =>
      canUseSkill(withSkills({ hands: { player: cards(hand), ai: cards('9d 9r') }, ...over }), { skill: 'raiseRank', index: 0 })
    expect(can('3x 4x')).toBe(false)
    expect(can('6r 4x')).toBe(false)
    expect(can('4r 4x')).toBe(false)
  })
  it('상대 패나 아직 공개되지 않은 카드와는 겹칠 수 있다', () => {
    const can = (hand: string) =>
      canUseSkill(withSkills({ hands: { player: cards(hand), ai: cards('9d 9r') } }), { skill: 'raiseRank', index: 0 })
    expect(can('8d 4x')).toBe(true)
    expect(can('Tx 4x')).toBe(true) // Jx는 네 번째 카드
  })

  describe('카드 추가', () => {
    it('숨긴 카드는 이 스킬이 있을 때만 받고, 쓰지 않아도 라운드마다 새로 받는다', () => {
      expect(battle().hidden).toBeNull()
      let b = battle({}, { skills: ['addCard'] })
      let kept = 0
      for (let i = 0; i < 50; i++) {
        const before = b.hidden!
        b = nextRound({ ...b, result: { kind: 'tie' } })
        if (sameCard(b.hidden!, before)) kept++
        expect([...b.hands.player, ...b.hands.ai, ...b.board].some((c) => sameCard(c, b.hidden!))).toBe(false)
      }
      expect(kept).toBeLessThan(5)
    })
    it('쓰면 손에 들어오고 다음 라운드에 새로 받는다', () => {
      const b = useSkill(withSkills({ firstAddSafe: true }), { skill: 'addCard' })
      expect(b.hands.player).toEqual(cards('Qh 3x 7r'))
      expect([b.hidden, b.energy, b.result]).toEqual([null, 2, null])
      const next = nextRound({ ...b, result: { kind: 'tie' } })
      expect(next.hidden).not.toBeNull()
      expect(next.hands.player).toHaveLength(2)
    })
    it('발각 확률: 10%에서 10%p씩, 상한 100%, 새 전투에서 초기화', () => {
      const chances = (firstAddSafe: boolean) =>
        [0, 1, 2, 9, 30].map((addCardUses) => catchPercent({ addCardUses, firstAddSafe }))
      expect(chances(false)).toEqual([10, 20, 30, 100, 100])
      expect(chances(true)).toEqual([0, 20, 30, 100, 100])
      const used = useSkill(withSkills(), { skill: 'addCard' })
      expect(catchPercent(used)).toBe(20)
      expect(catchPercent(nextRound({ ...used, result: { kind: 'tie' } }))).toBe(20)
      expect(catchPercent(battle({}, { skills: ['addCard'] }))).toBe(10)
    })
    it('들키면 라운드를 바로 지고 5 + 상대 투지의 피해를 받는다', () => {
      const b = useSkill(withSkills({ addCardUses: 9, street: 2, heat: { player: 3, ai: 4 } }), { skill: 'addCard' })
      expect(caughtDamage(4)).toBe(9)
      expect(b.result).toEqual({ kind: 'caught', damage: 9, survived: false })
      expect(b.hp).toEqual({ player: 41, ai: 30 })
      expect(act(b, burn(0))).toBe(b)
    })
    it('실제 발각 비율이 표시한 확률과 맞고 다른 스킬은 들키지 않는다', () => {
      let caught = 0
      for (let rng = 0; rng < 4000; rng++) {
        if (useSkill(withSkills({ rng, addCardUses: 1 }), { skill: 'addCard' }).result) caught++
        expect(useSkill(withSkills({ rng }), { skill: 'raiseRank', index: 0 }).result).toBeNull()
      }
      expect(caught / 4000).toBeGreaterThan(0.17)
      expect(caught / 4000).toBeLessThan(0.23)
    })
  })
})

describe('자동 스킬', () => {
  it('이기면 피해를 더하고, 져도 상대에게는 더하지 않는다', () => {
    const b = { skills: ['extraDamage'] as const }
    expect(showdown('Kx 3r', 'Qh 3x', { skills: [...b.skills] }).result).toMatchObject({ damage: 4 + 4, parts: { extra: 4 } })
    expect(showdown('Qh 3x', 'Kx 3r', { skills: [...b.skills] }).result).toMatchObject({ damage: 4, parts: { extra: 0 } })
    const now = battle({ skills: ['extraDamage'], street: 3, board: BOARD, hands: { player: cards('Kx 3r'), ai: cards('Qh 3x') } })
    expect(damageIfWin(now, 'player')).toBe(8)
  })
  it('지면 피해가 1/3 줄고(버림), 쓰러질 공격에도 발동한다', () => {
    const lose = (player: number) =>
      showdown('Qh 3x', 'Kx 3r', { skills: ['reduceDamage'], hp: { player, ai: 30 } })
    expect(lose(5)).toMatchObject({ hp: { player: 2 }, result: { damage: 3, parts: { blocked: 1 } } })
    expect(lose(4)).toMatchObject({ hp: { player: 1 }, result: { damage: 3 } })
    expect(lose(3)).toMatchObject({ hp: { player: 0 }, result: { damage: 3 } })
    const heavy = showdown('Qh 3x', 'Kx 3r', { skills: ['reduceDamage'], heat: { player: 6, ai: 9 } })
    expect(heavy.result).toMatchObject({ damage: 13, parts: { blocked: 6 } })
    expect(showdown('Kx 3r', 'Qh 3x', { skills: ['reduceDamage'] }).result).toMatchObject({ damage: 4, parts: { blocked: 0 } })
  })
  it('상대가 후퇴하면 피해를 더하고, 내가 후퇴하거나 둘 다 후퇴하면 더하지 않는다', () => {
    const b = battle({ street: 2, heat: { player: 4, ai: 0 }, skills: ['foldBonus'] })
    const without = resolve({ ...b, skills: [] }, { player: burn(0), ai: FOLD })
    expect(resolve(b, { player: burn(0), ai: FOLD }).hp.ai).toBe(without.hp.ai - 3)
    expect(resolve(b, { player: FOLD, ai: burn(0) }).hp).toEqual(resolve({ ...b, skills: [] }, { player: FOLD, ai: burn(0) }).hp)
    expect(resolve(b, { player: FOLD, ai: FOLD }).result).toEqual({ kind: 'bothFold' })
  })
  it('패를 공개해 이기면 준 피해의 1/3(올림)을 회복하고, 문양 회복과 겹치며, 최대 체력을 넘지 않는다', () => {
    const over = { skills: ['healOnWin' as const], hp: { player: 20, ai: 30 } }
    expect(showdown('Kx 3r', 'Qh 3x', over).hp.player).toBe(22)
    expect(showdown('Kx 3r', 'Qh 3x', { ...over, heat: { player: 5, ai: 0 } }).hp.player).toBe(23)
    expect(showdown('Kh 3h', 'Qd 3x', over).hp.player).toBe(26)
    expect(showdown('Kx 3r', 'Qh 3x', { ...over, hp: { player: 49, ai: 30 } }).hp.player).toBe(50)
    const lost = showdown('Qh 3x', 'Kx 3r', over)
    expect(lost.hp).toEqual(showdown('Qh 3x', 'Kx 3r', { ...over, skills: [] }).hp)
  })
  it('쓰러질 피해면 한 번만 10으로 버틴다. 후퇴와 발각에도 발동한다', () => {
    const low = { canSurvive: true, hp: { player: 3, ai: 30 } }
    const b = showdown('Qh 3x', 'Kx 3r', low)
    expect(b).toMatchObject({ canSurvive: false, hp: { player: 10 }, result: { survived: true } })
    expect(showdown('Qh 3x', 'Kx 3r', { ...low, canSurvive: false }).hp.player).toBe(0)
    expect(resolve(battle({ ...low, street: 2 }), { player: FOLD, ai: burn(0) }).hp.player).toBe(10)
    const caught = useSkill(battle({ ...low, addCardUses: 9, energy: 5, skills: ['addCard'], hidden: cards('7r')[0]! }), { skill: 'addCard' })
    expect(caught).toMatchObject({ hp: { player: 10 }, result: { kind: 'caught', survived: true } })
    expect(showdown('Kx 3r', 'Qh 3x', { canSurvive: true, hp: { player: 3, ai: 1 } })).toMatchObject({ canSurvive: true, hp: { ai: 0 } })
  })
})

describe('새로 뽑기와 엿보기', () => {
  const mine = (skill: 'swapCard' | 'peekCard', seed = 1, over: Partial<Battle> = {}) =>
    battle({ street: 1, energy: 5, ...over }, { seed, skills: [skill] })
  it('버린 카드만 바뀌고, 이미 나온 카드나 버린 카드는 다시 뽑지 않는다', () => {
    const drawn = new Set<number>()
    for (let seed = 0; seed < 300; seed++) {
      const b = mine('swapCard', seed)
      const after = useSkill(b, { skill: 'swapCard', index: 0 })
      const [card, kept] = after.hands.player
      expect(kept).toEqual(b.hands.player[1])
      expect([...b.hands.player, ...b.hands.ai, ...b.board].some((c) => sameCard(c, card!))).toBe(false)
      expect(after).toMatchObject({ energy: 3, usedSkill: 'swapCard', board: b.board, aiSeed: b.aiSeed })
      drawn.add(cardIndex(card!))
    }
    expect(drawn.size).toBeGreaterThan(45)
    expect([0, 1, 2, 3].map((street) => skillOptions(mine('swapCard', 1, { street }), 'swapCard').length)).toEqual([2, 2, 2, 0])
    expect(canUseSkill(mine('swapCard'), { skill: 'swapCard', index: 2 })).toBe(false)
  })
  it('상대 카드 한 장을 이번 라운드에만 보고, 상대는 모른다', () => {
    const b = mine('peekCard')
    expect(seenCards(b)).toEqual([])
    const after = useSkill(b, { skill: 'peekCard' })
    expect(seenCards(after)).toEqual([b.hands.ai[0]])
    expect(after.energy).toBe(3)
    expect(aiView(after)).toEqual(aiView(b))
    expect(act(after, burn(0)).lastActions).toEqual(act(b, burn(0)).lastActions)
    expect(seenCards(nextRound({ ...after, result: { kind: 'tie' } }))).toEqual([])
  })
  it('본 카드를 넣으면 승률 추정이 실제에 가까워진다', () => {
    const win = (seen: string) => estimate(cards('Kx 3r'), BOARD, 400, makeRng(1), seen ? cards(seen) : []).win
    expect(win('Ad')).toBeLessThan(win('') + 60)
    expect(win('Kr')).toBeLessThan(win('4x'))
    expect(estimate(cards('Kx 3r'), BOARD, 50, makeRng(1), cards('Kr Kh')).win).toBe(0)
  })
})

describe('기억', () => {
  it('공개된 것만 다음 라운드로 넘긴다', () => {
    const first = battle()
    expect(first.memory).toEqual({ lostLast: false, foeLastHeat: null, foeFolds: 0, rounds: 0 })
    const won = nextRound(showdown('Kx 3r', 'Qh 3x', { heat: { player: 5, ai: 2 } }))
    expect(won.memory).toEqual({ lostLast: true, foeLastHeat: 5, foeFolds: 0, rounds: 1 })
    const folded = nextRound(resolve({ ...won, street: 2, heat: { player: 2, ai: 0 } }, { player: FOLD, ai: burn(0) }))
    expect(folded.memory).toEqual({ lostLast: false, foeLastHeat: 2, foeFolds: 1, rounds: 2 })
  })
})

describe('성격', () => {
  const N = 150
  /** 같은 상황을 여러 번 겪게 해 불태운 양의 평균과 후퇴 비율을 본다. 후퇴는 0으로 센다. */
  const habits = (
    who: keyof typeof PERSONALITIES,
    hand: string,
    board: string,
    over: Partial<ReturnType<typeof aiView>> = {},
  ) => {
    let heat = 0
    let folds = 0
    for (let i = 0; i < N; i++) {
      const view = { ...aiView(battle()), hand: cards(hand), board: cards(board), canFold: true, myHp: 40, foeHp: 40, ...over }
      const a = decide(view, PERSONALITIES[who], i, i * 101)
      if (a.type === 'fold') folds++
      else heat += a.amount
    }
    return { heat: heat / N, folds: folds / N }
  }
  const memory = (over: Partial<Memory> = {}): Memory => ({ lostLast: false, foeLastHeat: 3, foeFolds: 0, rounds: 4, ...over })
  const WEAK = ['3r 7h', 'Kd Jx 9r 5d'] as const
  const STRONG = ['Kr Kh', 'Kd Jx 9r 5d'] as const

  it('겁쟁이는 투지에 밀려 물러나고, 바위형은 절대 물러나지 않는다', () => {
    expect(habits('coward', ...WEAK, { foeHeat: 6 }).folds).toBeGreaterThan(0.9)
    expect(habits('charger', ...WEAK, { foeHeat: 6 }).folds).toBeLessThan(0.3)
    expect(habits('rock', ...WEAK, { foeHeat: 9 }).folds).toBe(0)
  })
  it('허풍쟁이는 약한 패로도 불태우고, 정직형은 그러지 않는다', () => {
    expect(habits('bluffer', ...WEAK, { canFold: false }).heat).toBeGreaterThan(1.2)
    expect(habits('honest', ...WEAK, { canFold: false }).heat).toBeLessThan(0.3)
    expect(habits('honest', ...STRONG).heat).toBeGreaterThan(2.5)
  })
  it('매복형은 강한 패로 참다가 마지막에 크게 불태운다', () => {
    expect(habits('ambusher', ...STRONG).heat).toBe(0)
    expect(habits('ambusher', STRONG[0], `${STRONG[1]} 2h`).heat).toBe(3)
  })
  it('변덕형은 라운드마다 성격이 바뀌고 라운드 안에서는 그대로다', () => {
    const style = (mood: number) => styleOf(PERSONALITIES.fickle, memory(), mood)
    expect(new Set(Array.from({ length: 100 }, (_, i) => style(i * 7919))).size).toBe(CONFIG.ai.traits.fickle.length)
    expect(style(5)).toBe(style(5))
  })
  it('복수형은 진 다음 라운드에 더 불태운다', () => {
    const calm = habits('avenger', ...WEAK, { memory: memory() })
    const angry = habits('avenger', ...WEAK, { memory: memory({ lostLast: true }) })
    expect(angry.heat).toBeGreaterThan(calm.heat + 0.8)
  })
  it('흉내형은 지난 라운드에 플레이어가 불태운 만큼 채운다', () => {
    for (const target of [0, 4, 9]) {
      let heat = 0
      for (const [board, street] of [['', 0], ['Kd Jx 9r', 1], ['Kd Jx 9r 5d', 2], ['Kd Jx 9r 5d 2h', 3]] as const) {
        const view = { ...aiView(battle()), hand: cards('Kr Kh'), board: board ? cards(board) : [], myHeat: heat, memory: memory({ foeLastHeat: target }) }
        const a = decide(view, PERSONALITIES.mimic, street, 1)
        heat += a.type === 'burn' ? a.amount : NaN
      }
      expect(heat).toBe(target)
    }
  })
  it('지배자는 플레이어가 자주 물러나면 블러프를 늘리고, 안 물러나면 줄인다', () => {
    const bluff = (foeFolds: number) => styleOf(PERSONALITIES.ruler, memory({ foeFolds, rounds: 8 }), 0).bluff
    expect(bluff(0)).toBeLessThan(PERSONALITIES.ruler.bluff)
    expect(bluff(6)).toBeGreaterThan(PERSONALITIES.ruler.bluff + 20)
    expect(styleOf(PERSONALITIES.ruler, memory({ rounds: 0 }), 0).bluff).toBe(PERSONALITIES.ruler.bluff)
  })
})

describe('AI', () => {
  it('플레이어만 아는 정보가 바뀌어도 선택이 같다', () => {
    for (let seed = 0; seed < 100; seed++) {
      const b = battle({ street: seed % 4 }, { seed, skills: ['addCard', 'changeSuit'], opponent: OPPONENTS[seed % 10]! })
      const other: Battle = {
        ...b, hidden: null, energy: 0, skills: [], canSurvive: true, usedSkill: seed % 2 ? 'addCard' : 'peekCard', addCardUses: 4,
        hands: { ...b.hands, player: cards('2h 2x 2r') }, rng: b.rng + 1,
        board: [...revealedBoard(b), ...b.board.slice(revealedBoard(b).length).map(() => cards('Ah')[0]!)],
      }
      expect(aiView(other)).toEqual(aiView(b))
      expect(act(b, burn(0)).lastActions!.ai).toEqual(act(other, burn(3)).lastActions!.ai)
    }
  })
  it('넘기는 정보의 목록이 고정되어 있다', () => {
    expect(Object.keys(battle().memory).sort()).toEqual(['foeFolds', 'foeLastHeat', 'lostLast', 'rounds'])
    expect(Object.keys(aiView(battle())).sort()).toEqual(
      ['board', 'canFold', 'foeChoices', 'foeHeat', 'foeHp', 'foeLeads', 'hand', 'memory', 'mustHold', 'myHeat', 'myHp'])
  })
  it('같은 상황에서도 선택이 달라진다', () => {
    const view = aiView(battle({ street: 2 }))
    const seen = new Set(Array.from({ length: 80 }, (_, i) => JSON.stringify(decide(view, PERSONALITIES.charger, i, i * 7))))
    expect(seen.size).toBeGreaterThan(1)
  })
  it('후퇴하면 쓰러지는 때에는 후퇴하지 않는다', () => {
    for (let i = 0; i < 200; i++) {
      const view = { ...aiView(battle({ street: 1 }, { seed: i })), foeHeat: 9, myHp: 7 }
      expect(decide(view, PERSONALITIES[OPPONENTS[i % 10]!], i, i).type).toBe('burn')
    }
  })
})

it('무작위 행동으로 1만 번 싸워도 끝나고 값이 범위를 지킨다', () => {
  const rng = makeRng(2026)
  for (let n = 0; n < 10_000; n++) {
    const opponent = OPPONENTS[n % 10]!
    const max = { player: 50, ai: 30 + (n % 3) * 10 }
    let b = startBattle({
      opponent, level: 1 + (n % MAX_LEVEL), skills: SKILLS.filter(() => rng.chance(60)), hp: max, maxHp: max,
      energy: rng.chance(50) ? 2 : 5, firstAddSafe: rng.chance(50), canSurvive: rng.chance(50), seed: rng.seed(),
    })
    let steps = 0
    const random = (side: 'player' | 'ai') =>
      canFold(b, side) && rng.chance(15) ? FOLD : burn(isLegal(b, side, burn(1)) ? rng.int(4) : 0)
    for (;;) {
      if (++steps > 5000) throw new Error(`전투 ${n}이 끝나지 않는다`)
      const ok =
        b.hp.player >= 0 && b.hp.player <= max.player && b.hp.ai >= 0 && b.hp.ai <= max.ai &&
        b.energy >= 0 && b.energy <= 5 &&
        [b.heat.player, b.heat.ai].every((h) => h >= 0 && h <= 9) &&
        [b.hp.player, b.hp.ai, b.energy, b.heat.player, b.heat.ai].every(Number.isInteger)
      if (!ok) throw new Error(`범위를 벗어남: ${JSON.stringify(b)}`)
      if (b.result) {
        const next = nextRound(b)
        if (next === b) break
        b = next
        continue
      }
      const uses = b.skills.flatMap((s) => skillOptions(b, s))
      if (uses.length && rng.chance(40)) b = useSkill(b, uses[rng.int(uses.length)]!)
      // AI 판단까지 도는 것은 일부만. 전체를 돌리는 것은 npm run sim이 한다.
      else b = n % 53 === 0 ? act(b, random('player')) : resolve(b, { player: random('player'), ai: random('ai') })
    }
    expect(Math.min(b.hp.player, b.hp.ai)).toBe(0)
  }
}, 120_000)

describe('난이도와 판단력', () => {
  it('판단력 0이면 성격 그대로, 오를수록 노련한 쪽으로, 내릴수록 서툰 쪽으로 간다', () => {
    const { bluffer } = PERSONALITIES
    expect(withSense(bluffer, 0)).toEqual(bluffer)
    expect(withSense(bluffer, 100)).toEqual({ bluff: bluffer.bluff, ...CONFIG.ai.seasoned })
    expect(withSense(bluffer, -100)).toEqual({ bluff: bluffer.bluff, ...CONFIG.ai.clumsy })
  })
  it('가장 높은 난이도에서도 바위형은 물러나지 않고, 겁쟁이는 돌격형보다 잘 물러난다', () => {
    const at = (who: keyof typeof PERSONALITIES) => withSense(PERSONALITIES[who], LEVELS[MAX_LEVEL - 1]!.sense)
    expect(at('rock').retreatAt).toBe(NEVER_RETREAT)
    expect(at('coward').retreatAt).toBeLessThan(at('charger').retreatAt)
    expect(at('coward').fear).toBeGreaterThan(at('charger').fear + 10)
  })
  it('난이도가 달라도 AI가 보는 정보는 같다', () => {
    const views = LEVELS.map((_, i) => aiView(battle({}, { level: i + 1 })))
    for (const view of views) expect(view).toEqual(views[0])
  })
})

describe('선후공', () => {
  const turns = (first: 'player' | 'ai', over: Partial<Battle> = {}, seed = 1, who = PERSONALITIES.rock) =>
    ({ ...takeTurns(battle({}, { seed }), first, who), ...over })

  it('선공을 정하지 않으면 아무도 먼저 행동하지 않는다', () => {
    const b = battle()
    expect([b.first, b.opened]).toEqual([undefined, undefined])
  })
  it('상대가 선공이면 내가 고르기 전에 행동이 공개되고, 라운드마다 선공이 바뀐다', () => {
    const b = turns('ai')
    expect(b.opened).toMatchObject({ type: 'burn', amount: b.heat.ai })
    const next = nextRound({ ...b, result: { kind: 'tie' } })
    expect(next).toMatchObject({ first: 'player', opened: null, round: 2 })
    expect(next.heat.ai).toBe(0)
  })
  it('선공이 후퇴하면 후공은 행동하지 않고 라운드가 끝난다', () => {
    const b = act(turns('player', { heat: { player: 0, ai: 4 } }), FOLD)
    expect(b.result).toMatchObject({ kind: 'fold', loser: 'player', damage: foldDamage(4, 0) })
    expect(b.heat.ai).toBe(4)
    // 직전 선택의 행동이 남아 이번 것처럼 보이지 않게 한다.
    const later = act({ ...turns('player'), street: 1, lastActions: { player: burn(3), ai: burn(2) } }, FOLD)
    expect(later.lastActions).toBeNull()
  })
  it('후공의 후퇴 피해에는 방금 공개된 투지도 들어간다', () => {
    const b = turns('ai', { heat: { player: 0, ai: 3 }, opened: burn(3) })
    expect(act(b, FOLD).result).toMatchObject({ kind: 'fold', loser: 'player', damage: foldDamage(3, 0) })
  })
  it('선공인 상대의 행동은 내 패와 스킬이 달라도 같다', () => {
    for (let seed = 0; seed < 60; seed++) {
      const b = turns('ai', {}, seed, PERSONALITIES.ambusher)
      if (b.result) continue
      const other = { ...b, hands: { ...b.hands, player: cards('Ax Ar') }, usedSkill: 'peekCard' as const, energy: 0 }
      const [x, y] = [b, other].map((v) => act(v, burn(0), PERSONALITIES.ambusher))
      expect(x!.opened).toEqual(y!.opened)
    }
  })
  it('후공인 상대는 공개된 투지에는 반응하지만 내 패와 스킬은 모른다', () => {
    const replies = [0, 3].map((amount) => {
      let folds = 0
      for (let seed = 0; seed < 200; seed++) {
        const b = turns('player', { street: 1 }, seed)
        const other = { ...b, hands: { ...b.hands, player: cards('Ax Ar') }, usedSkill: 'peekCard' as const, energy: 0 }
        const [x, y] = [b, other].map((v) => act(v, burn(amount), PERSONALITIES.honest))
        expect([x!.heat.ai, x!.result]).toEqual([y!.heat.ai, y!.result])
        if (x!.result) folds++
      }
      return folds
    })
    expect(replies[1]).toBeGreaterThan(replies[0]!)
  })
  it('끝까지 가면 후공이 행동한 뒤 패를 공개한다', () => {
    let b = turns('player')
    for (let i = 0; i < 4; i++) b = act(b, burn(1), PERSONALITIES.rock)
    expect(b.street).toBe(3)
    expect(['showdown', 'tie']).toContain(b.result?.kind)
  })
})

describe('선후공의 판단', () => {
  const N = 150
  const habit = (choices: number, heat: number): Memory => ({
    lostLast: false, foeLastHeat: 3, foeFolds: 0, rounds: 4, habit: { lead: { choices, heat }, follow: { choices: 0, heat: 0 } },
  })
  /** 바닥 3장이 나온 뒤, 선공인 플레이어가 투지를 태운 상황 */
  const view = (hand: string, board: string, foeHeat: number, memory = habit(0, 0)) => ({
    ...aiView(takeTurns(battle(), 'player')), hand: cards(hand), board: cards(board), canFold: true, myHp: 40, foeHp: 40,
    foeChoices: 2, foeHeat, memory,
  })
  const folds = (v: ReturnType<typeof view>, who: keyof typeof PERSONALITIES = 'fickle') =>
    Array.from({ length: N }, (_, i) => decide(v, { ...PERSONALITIES[who], trait: undefined }, i, i * 101)).filter((a) => a.type === 'fold').length / N
  const win = (v: ReturnType<typeof view>) => estimate(v.hand, v.board, 3000, makeRng(5), [], readTell(v, 18)).win

  it('같은 압박이라도 강한 패로는 버티고 약한 패로는 물러난다', () => {
    expect(folds(view('Kr Kh', 'Kd 7x 2r', 6))).toBe(0)
    expect(folds(view('3r 4h', 'Kd Qx 9r', 6))).toBeGreaterThan(0.5)
  })
  it('같은 손패라도 공통 카드에 따라 판단이 달라진다', () => {
    expect(folds(view('8r 7h', '8d 7x 2r', 6))).toBeLessThan(0.05)
    expect(folds(view('8r 7h', 'Ad Kd Qd', 6))).toBeGreaterThan(0.5)
  })
  it('투지를 보고 깎는 승률은 강한 패일수록 작다', () => {
    const drop = (hand: string, board: string) => win(view(hand, board, 2)) - win(view(hand, board, 6))
    expect(drop('Kr Kh', 'Kd 7x 2r')).toBeLessThan(drop('9r 9h', 'Kd 7x 2r'))
    expect(drop('9r 9h', 'Kd 7x 2r')).toBeGreaterThan(0)
  })
  it('늘 세게 태우던 상대의 압박은 덜 무서워하고, 참던 상대의 압박은 더 무서워한다', () => {
    const tell = (memory: Memory) => readTell(view('9r 9h', 'Kd 7x 2r', 6, memory), 18)
    expect(tell(habit(12, 34))).toBeLessThan(tell(habit(0, 0)))
    expect(tell(habit(12, 0))).toBeGreaterThan(tell(habit(0, 0)))
  })
  it('같은 패와 상황에서도 성격에 따라 물러나는 정도가 다르다', () => {
    const v = view('5r 4h', 'Kd Tx 2r', 6)
    expect(folds(v, 'coward')).toBeGreaterThan(folds(v, 'charger') + 0.2)
    expect(folds(v, 'rock')).toBe(0)
  })
  it('뒤집을 가망이 있는 패로 더 자주 허세를 부린다', () => {
    const { bluffer } = PERSONALITIES
    const chance = (hand: string, board: string) => bluffChance(bluffer, estimate(cards(hand), cards(board), 3000, makeRng(5)))
    expect(chance('9d 8d', 'Kd 7x 2d')).toBeGreaterThan(bluffer.bluff)
    expect(chance('2h 3r', 'Kd Qx 9d 8r 7x')).toBeLessThan(bluffer.bluff)
  })
  it('동시에 고르는 지금 게임에서는 새 판단을 쓰지 않는다', () => {
    const b = battle({ street: 2, heat: { player: 9, ai: 0 } })
    expect(aiView(b).foeChoices).toBeNull()
    expect(readTell(aiView(b), 70)).toBe(0)
    expect(nextRound({ ...b, result: { kind: 'tie' } }).memory.habit).toBeUndefined()
  })
  it('방해받아 참을 수밖에 없던 선택은 낌새로도 버릇으로도 세지 않는다', () => {
    for (const first of ['player', 'ai'] as const) {
      const b = { ...takeTurns(battle(), first), heat: { player: 0, ai: 0 }, result: null }
      const held = { ...b, held: 'player' as const }
      expect(readTell({ ...aiView(held) }, 70)).toBe(0)
      const later = { street: 2, heat: { player: 3, ai: 0 } }
      expect(aiView({ ...held, ...later }).foeChoices).toBe(aiView({ ...b, ...later }).foeChoices! - 1)
      const seat = first === 'player' ? 'lead' : 'follow'
      const tied = { street: 3, heat: { player: 6, ai: 0 }, result: { kind: 'tie' as const } }
      expect(nextRound({ ...held, ...tied }).memory.habit![seat]).toEqual({ choices: 3, heat: 6 })
      expect(nextRound({ ...b, ...tied }).memory.habit![seat]).toEqual({ choices: 4, heat: 6 })
    }
  })
  it('플레이어가 공개한 투지만 자리별로 기억한다', () => {
    const b = { ...takeTurns(battle(), 'player'), street: 2, heat: { player: 5, ai: 0 } }
    const next = nextRound({ ...b, result: { kind: 'fold', loser: 'ai', damage: 1, survived: false } })
    expect(next.memory.habit).toEqual({ lead: { choices: 3, heat: 5 }, follow: { choices: 0, heat: 0 } })
    expect(nextRound({ ...next, street: 1, heat: { player: 1, ai: 0 }, result: { kind: 'caught', damage: 1, survived: false } }).memory.habit)
      .toEqual({ lead: { choices: 3, heat: 5 }, follow: { choices: 1, heat: 1 } })
  })
})
