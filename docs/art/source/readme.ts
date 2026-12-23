/**
 * README의 족보와 스킬 일람표를 만든다. 저장소 맨 위에서 `node docs/art/source/readme.ts`
 * 이름, 수치, 그림을 모두 게임에서 가져오므로 규칙이나 테마를 바꾸면 다시 실행하기만 하면 된다.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'
import type { Rank, Suit } from '../../../src/core/cards.ts'
import { CONFIG, isActive, RARE_SKILL, SKILLS, type HandCategory, type SkillId } from '../../../src/core/config.ts'
import { CATEGORIES, handScore, madeCards, scoreCategory } from '../../../src/core/hand.ts'
import { THEMES } from '../../../src/themes/index.ts'
import type { FaceRank, Pix, Theme } from '../../../src/themes/types.ts'
import { DIGITS } from '../../../src/ui/digits.ts'

const ROOT = new URL('../../../', import.meta.url)
const DIR = 'docs/art/readme'

/** 도트 판. 빈칸은 투명하다. */
class Canvas {
  readonly dots: (string | undefined)[]
  readonly width: number
  readonly height: number
  constructor(width: number, height: number) {
    this.width = width
    this.height = height
    this.dots = Array(width * height)
  }
  rect(x: number, y: number, w: number, h: number, color: string | undefined) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.dots[j * this.width + i] = color
  }
  pix(x: number, y: number, { rows, colors }: Pix, color = '#ffffff') {
    rows.forEach((row, j) =>
      [...row].forEach((dot, i) => dot !== '.' && this.rect(x + i, y + j, 1, 1, colors[dot] ?? color)),
    )
  }
  /** 네 귀퉁이를 한 도트씩 깎는다. */
  notch(x: number, y: number, w: number, h: number) {
    for (const i of [x, x + w - 1]) for (const j of [y, y + h - 1]) this.rect(i, j, 1, 1, undefined)
  }
  save(file: string, scale: number) {
    const w = this.width * scale
    const raw = Buffer.alloc((w * 4 + 1) * this.height * scale)
    for (let y = 0, at = 0; y < this.height * scale; y++) {
      at++
      for (let x = 0; x < w; x++, at += 4) {
        const color = this.dots[Math.floor(y / scale) * this.width + Math.floor(x / scale)]
        if (color) raw.writeUInt32BE(parseInt(`${color.slice(1)}ff`, 16), at)
      }
    }
    const head = Buffer.alloc(13)
    head.writeUInt32BE(w, 0)
    head.writeUInt32BE(this.height * scale, 4)
    head.set([8, 6], 8)
    const chunk = (type: string, data: Buffer) => {
      const body = Buffer.concat([Buffer.from(type), data])
      const size = Buffer.alloc(4)
      const crc = Buffer.alloc(4)
      size.writeUInt32BE(data.length)
      crc.writeUInt32BE(crc32(body))
      return Buffer.concat([size, body, crc])
    }
    const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    writeFileSync(
      new URL(`${DIR}/${file}`, ROOT),
      Buffer.concat([signature, chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]),
    )
  }
}

const SUIT: Record<string, Suit> = { d: 'damage', r: 'resource', h: 'heal', x: 'disrupt' }
/** 예시 다섯 장 */
const HANDS: Record<HandCategory, string> = {
  highCard: '14d 11r 8h 5x 3d',
  onePair: '12d 12h 9r 6x 2d',
  twoPair: '13r 13x 7d 7h 4r',
  threeOfAKind: '9d 9r 9x 13h 5r',
  straight: '6r 7d 8x 9h 10r',
  flush: '2h 5h 8h 11h 13h',
  fullHouse: '11d 11h 11x 4r 4d',
  fourOfAKind: '8d 8r 8h 8x 13d',
  straightFlush: '10d 11d 12d 13d 14d',
}
function example(hand: HandCategory) {
  const cards = HANDS[hand].split(' ').map((code) => ({ rank: parseInt(code) as Rank, suit: SUIT[code.at(-1)!]! }))
  const got = scoreCategory(handScore(cards))
  if (got !== hand) throw new Error(`${hand}의 예시가 ${got}입니다`)
  // 하이 카드는 가장 높은 카드를 짚는다
  const made = hand === 'highCard' ? [0] : madeCards(cards)
  return cards.map((card, i) => ({ ...card, made: made.includes(i) }))
}

const CARD = { w: 28, h: 38, gap: 2 }
function drawHand(theme: Theme, hand: HandCategory) {
  const { card, rank: ink } = theme.colors
  const art = new Canvas(CARD.w * 5 + CARD.gap * 4, CARD.h)
  example(hand).forEach(({ rank, suit, made }, i) => {
    const x = i * (CARD.w + CARD.gap)
    if (made) {
      art.rect(x, 0, CARD.w, CARD.h, theme.colors.accent)
      art.rect(x + 2, 2, CARD.w - 4, CARD.h - 4, theme.colors.background)
      art.rect(x + 3, 3, CARD.w - 6, CARD.h - 6, card.base)
    } else {
      art.rect(x, 0, CARD.w, CARD.h, card.base)
      art.rect(x, CARD.h - 1, CARD.w, 1, card.edge)
    }
    const number = rank >= 11 ? theme.art.ranks[rank as FaceRank] : DIGITS[rank as Exclude<Rank, FaceRank>]
    const symbol = theme.art.suits[suit]
    art.pix(x + Math.floor((CARD.w - number.rows[0]!.length) / 2), 4, number, ink[suit])
    art.pix(x + (CARD.w - symbol.rows[0]!.length) / 2, 19, symbol)
    // 족보와 상관없는 카드는 바둑판으로 비워 흐리게 보인다
    if (!made) for (let y = 0; y < CARD.h; y++) for (let k = y % 2; k < CARD.w; k += 2) art.rect(x + k, y, 1, 1, undefined)
    art.notch(x, 0, CARD.w, CARD.h)
  })
  art.save(`hand-${hand}.png`, 4)
}

const TILE = { w: 24, h: 22 }
function drawSkill(theme: Theme, skill: SkillId) {
  const icon = theme.art.skills[skill]
  const art = new Canvas(TILE.w, TILE.h)
  art.rect(0, 0, TILE.w, TILE.h, theme.colors.panel.base)
  art.rect(0, TILE.h - 2, TILE.w, 2, theme.colors.skills[skill].base)
  art.pix((TILE.w - icon.rows[0]!.length) / 2, Math.floor((TILE.h - 2 - icon.rows.length) / 2), icon)
  art.notch(0, 0, TILE.w, TILE.h)
  art.save(`skill-${theme.id}-${skill}.png`, 4)
}

const image = (file: string, width: number, alt = '') => `<img src="${DIR}/${file}" width="${width}" alt="${alt}">`
/** 좁은 화면에서 칸이 이보다 좁아져 이름이 글자마다 쪼개지지 않게, 머리글에 붙는 빈칸을 단다. */
const wide = (head: string, spaces: number) => [...head].join('&NoBreak;') + '&nbsp;'.repeat(spaces)
const labeled = (theme: Theme, skill: SkillId, name: string) =>
  `${image(`skill-${theme.id}-${skill}.png`, 48)}<br>${name}`
const table = (head: string[], rows: string[][]) =>
  [head, head.map(() => '---'), ...rows].map((cells) => `| ${cells.join(' | ')} |`).join('\n')

const main = THEMES[0]
const text = main.text.ko

function handTable() {
  return table(
    ['족보', '위력', '예시'],
    [...CATEGORIES].reverse().map((hand) => {
      const cards = example(hand)
      const alt = cards.map((c) => `${text.suits[c.suit].name} ${c.rank >= 11 ? text.ranks[c.rank as FaceRank] : c.rank}`)
      return [`**${text.hands[hand]}**`, String(CONFIG.handPower[hand]), image(`hand-${hand}.png`, 296, alt.join(', '))]
    }),
  )
}

function skillTable() {
  return table(
    [wide('스킬', 10), wide('비용', 4), '효과'],
    SKILLS.map((skill) => {
      const active = isActive(skill)
      const n = active ? CONFIG.streets[CONFIG.skills[skill].lastStreet]! : CONFIG.autoSkills[skill].amount
      const { name, description } = text.skills[skill]
      const cost = active ? text.pick.cost(CONFIG.skills[skill].cost) : skill === RARE_SKILL ? '자동 (희귀)' : '자동'
      return [labeled(main, skill, `**${name}**`), cost, description(n)]
    }),
  )
}

function nameTable() {
  return table(
    THEMES.map((theme) => theme.text.ko.name),
    SKILLS.map((skill) =>
      THEMES.map((theme) => labeled(theme, skill, theme.text.ko.skills[skill].name)),
    ),
  )
}

rmSync(new URL(DIR, ROOT), { recursive: true, force: true })
mkdirSync(new URL(DIR, ROOT), { recursive: true })
for (const hand of CATEGORIES) drawHand(main, hand)
for (const theme of THEMES) for (const skill of SKILLS) drawSkill(theme, skill)

const readme = new URL('README.md', ROOT)
let page = readFileSync(readme, 'utf8')
for (const [name, body] of Object.entries({ 족보: handTable(), 스킬: skillTable(), '테마별 스킬': nameTable() })) {
  const [start, end] = [`<!-- ${name} 표: docs/art/source/readme.ts가 만듦 -->`, `<!-- ${name} 표 끝 -->`]
  const from = page.indexOf(start)
  const to = page.indexOf(end)
  if (from < 0 || to < from) throw new Error(`README.md에 '${name} 표' 자리가 없습니다`)
  page = `${page.slice(0, from + start.length)}\n\n${body}\n\n${page.slice(to)}`
}
writeFileSync(readme, page)
