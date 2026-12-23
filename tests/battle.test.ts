import { describe, expect, it } from 'vitest'
import { decide } from '../src/core/ai.ts'
import {
  act, aiView, canFold, canUseSkill, catchPercent, damageIfWin, isLegal, nextRound, resolve, revealedBoard,
  skillOptions, startBattle, useSkill, type Battle,
} from '../src/core/battle.ts'
import { cardIndex, sameCard } from '../src/core/cards.ts'
import { CONFIG, OPPONENTS } from '../src/core/config.ts'
import { makeRng } from '../src/core/rng.ts'
import { caughtDamage, damageParts, foldDamage, totalDamage } from '../src/core/rules.ts'
import { battle, burn, cards, FOLD } from './helpers.ts'

/** 가운데에 아무 족보도 없어 손의 숫자로 승부가 갈리는 판 */
const BOARD = cards('2d 5r 8h Jx Kd')
const showdown = (player: string, ai: string, over: Partial<Battle> = {}) =>
  resolve(battle({ street: 2, board: BOARD, hands: { player: cards(player), ai: cards(ai) }, ...over }), {
    player: burn(0), ai: burn(0),
  })

describe('라운드', () => {
  it('각자 2장, 가운데 3·4·5장, 겹치는 카드 없음', () => {
    const b = battle({}, { skills: ['addCard'] })
    const all = [...b.hands.player, ...b.hands.ai, ...b.board, b.hidden!]
    expect(new Set(all.map(cardIndex)).size).toBe(10)
    expect([0, 1, 2].map((street) => revealedBoard({ ...b, street }).length)).toEqual([3, 4, 5])
  })

  it('후퇴는 두 번째 공개부터', () => {
    expect(canFold(battle())).toBe(false)
    expect(isLegal(battle(), 'player', FOLD)).toBe(false)
    expect(isLegal(battle({ street: 1 }), 'player', FOLD)).toBe(true)
  })

  it('투지는 0~3만 불태울 수 있고 9를 넘지 않는다', () => {
    for (const n of [-1, 4, 1.5]) expect(isLegal(battle(), 'player', burn(n))).toBe(false)
    const b = resolve(battle({ street: 1, heat: { player: 8, ai: 7 } }), { player: burn(3), ai: burn(3) })
    expect(b.heat).toEqual({ player: 9, ai: 9 })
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
  it('예시: 스트레이트 10 + 투지 5 + 상대 투지 6의 절반 3 + 문양 3 = 21', () => {
    const parts = damageParts(10, cards('Kd 7d 9x'), 5, 6)
    expect(parts).toEqual({ power: 10, winnerHeat: 5, loserHeatHalf: 3, suitDamage: 3 })
    expect(totalDamage(parts)).toBe(21)
  })
  it('진 쪽 투지의 절반은 올림', () => {
    expect([0, 1, 2, 5, 9].map((h) => damageParts(2, [], 0, h).loserHeatHalf)).toEqual([0, 1, 1, 3, 5])
  })
  it('후퇴 피해 = 4 + 올림(상대 투지 / 2)', () => {
    expect([0, 1, 2, 3, 9].map(foldDamage)).toEqual([4, 5, 5, 6, 9])
  })
  it('후퇴 피해는 이번 선택 전까지 쌓인 투지로 계산한다', () => {
    const b = resolve(battle({ street: 1, heat: { player: 2, ai: 3 } }), { player: FOLD, ai: burn(3) })
    expect(b.result).toEqual({ kind: 'fold', loser: 'player', damage: 6 })
    expect(b.hp).toEqual({ player: 44, ai: 30 })
  })
  it('둘 다 후퇴하면 피해가 없다', () => {
    const b = resolve(battle({ street: 2, heat: { player: 9, ai: 9 } }), { player: FOLD, ai: FOLD })
    expect(b.result).toEqual({ kind: 'bothFold' })
    expect(b.hp).toEqual({ player: 50, ai: 30 })
  })
  it('패를 공개하면 진 쪽이 다친다', () => {
    const won = showdown('Kx 3r', 'Qh 3x', { heat: { player: 2, ai: 3 } })
    expect(won.result).toMatchObject({ kind: 'showdown', winner: 'player', damage: 4 + 2 + 2 })
    expect(won.hp).toEqual({ player: 50, ai: 22 })
    expect(showdown('Qh 3x', 'Kx 3r').hp).toEqual({ player: 46, ai: 30 })
  })
  it('마지막 공개에서 불태운 투지도 피해에 들어간다', () => {
    const b = battle({ street: 2, board: BOARD, hands: { player: cards('Kx 3r'), ai: cards('Qh 3x') } })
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
    const b = battle({ board: cards('Tr Jx Qh 4r 2h'), street: 1, heat: { player: 2, ai: 4 },
      hands: { player: cards('Kd 7d'), ai: cards('3h 3x') } })
    expect(damageIfWin(b, 'player')).toBe(9)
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
  it('방해: 다음 라운드 첫 공개에서 진 쪽은 참기만', () => {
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
    const b = battle({ street: 1, hp: { player: 20, ai: 30 }, hands: { player: cards('Kh 3h'), ai: cards('Qd 3x') } })
    expect(resolve(b, { player: burn(0), ai: FOLD }).hp.player).toBe(20)
  })
})

describe('스킬', () => {
  const withSkills = (over: Partial<Battle> = {}) =>
    battle({ energy: 5, board: BOARD, hands: { player: cards('Qh 3x'), ai: cards('9d 9r') }, hidden: cards('7r')[0]!, ...over },
      { skills: ['addCard', 'raiseRank', 'changeSuit'] })

  it('시점: 추가와 숫자 올리기는 두 번째 공개까지, 문양은 모두', () => {
    const ready = (street: number) =>
      (['addCard', 'raiseRank', 'changeSuit'] as const).map((s) => skillOptions(withSkills({ street }), s).length > 0)
    expect([ready(0), ready(1), ready(2)]).toEqual([[true, true, true], [true, true, true], [false, false, true]])
  })
  it('마나가 모자라거나 없는 스킬은 쓸 수 없다', () => {
    expect(canUseSkill(withSkills({ energy: 1 }), { skill: 'addCard' })).toBe(false)
    expect(canUseSkill(withSkills({ energy: 2 }), { skill: 'raiseRank', index: 0 })).toBe(false)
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
    it('숨긴 카드는 이 스킬이 있을 때만 받고, 쓰지 않으면 이어진다', () => {
      expect(battle().hidden).toBeNull()
      let b = battle({}, { skills: ['addCard'] })
      const { hidden } = b
      for (let i = 0; i < 50; i++) {
        b = nextRound({ ...b, result: { kind: 'tie' } })
        expect(b.hidden).toEqual(hidden)
        expect([...b.hands.player, ...b.hands.ai, ...b.board].some((c) => sameCard(c, hidden!))).toBe(false)
      }
    })
    it('쓰면 손에 들어오고 다음 라운드에 새로 받는다', () => {
      const b = useSkill(withSkills({ firstAddSafe: true }), { skill: 'addCard' })
      expect(b.hands.player).toEqual(cards('Qh 3x 7r'))
      expect([b.hidden, b.energy, b.result]).toEqual([null, 3, null])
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
      const b = useSkill(withSkills({ addCardUses: 9, street: 1, heat: { player: 3, ai: 4 } }), { skill: 'addCard' })
      expect(caughtDamage(4)).toBe(9)
      expect(b.result).toEqual({ kind: 'caught', damage: 9 })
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

describe('AI', () => {
  it('플레이어만 아는 정보가 바뀌어도 선택이 같다', () => {
    for (let seed = 0; seed < 60; seed++) {
      const b = battle({ street: seed % 3 }, { seed, skills: ['addCard', 'changeSuit'], opponent: 'opponent2' })
      const other: Battle = {
        ...b, hidden: null, energy: 0, usedSkill: 'addCard', addCardUses: 4,
        hands: { ...b.hands, player: cards('2h 2x 2r') }, rng: b.rng + 1,
        board: [...revealedBoard(b), ...b.board.slice(3 + b.street).map(() => cards('Ah')[0]!)],
      }
      expect(aiView(other)).toEqual(aiView(b))
      expect(act(b, burn(0)).lastActions!.ai).toEqual(act(other, burn(3)).lastActions!.ai)
    }
  })
  it('넘기는 정보의 목록이 고정되어 있다', () => {
    expect(Object.keys(aiView(battle())).sort()).toEqual(
      ['board', 'canFold', 'foeHeat', 'foeHp', 'hand', 'mustHold', 'myHeat', 'myHp'])
  })
  it('같은 상황에서도 선택이 달라진다', () => {
    const view = aiView(battle({ street: 1 }))
    const seen = new Set(Array.from({ length: 80 }, (_, i) => JSON.stringify(decide(view, CONFIG.opponents.opponent2.personality, i, i * 7))))
    expect(seen.size).toBeGreaterThan(1)
  })
  it('후퇴하면 쓰러지는 때에는 후퇴하지 않는다', () => {
    for (let i = 0; i < 200; i++) {
      const view = { ...aiView(battle({}, { seed: i })), canFold: true, foeHeat: 9, myHp: 9 }
      expect(decide(view, CONFIG.opponents.opponent1.personality, i, i).type).toBe('burn')
    }
  })
})

it('무작위 행동으로 1만 번 싸워도 끝나고 값이 범위를 지킨다', () => {
  const rng = makeRng(2026)
  const allSkills = ['addCard', 'raiseRank', 'changeSuit'] as const
  for (let n = 0; n < 10_000; n++) {
    const opponent = OPPONENTS[n % 2]!
    const max = { player: 50, ai: CONFIG.opponents[opponent].hp }
    let b = startBattle({
      opponent, skills: allSkills.filter(() => rng.chance(60)), hp: max, maxHp: max,
      energy: rng.chance(50) ? 2 : 5, firstAddSafe: rng.chance(50), seed: rng.seed(),
    })
    let steps = 0
    const random = (side: 'player' | 'ai') =>
      canFold(b) && rng.chance(15) ? FOLD : burn(isLegal(b, side, burn(1)) ? rng.int(4) : 0)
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
      else b = n % 50 === 0 ? act(b, random('player')) : resolve(b, { player: random('player'), ai: random('ai') })
    }
    expect(Math.min(b.hp.player, b.hp.ai)).toBe(0)
  }
}, 120_000)
