/**
 * README의 족보와 스킬 일람표, 문서에 넣는 인물과 문양 그림을 만든다. 저장소 맨 위에서 `node docs/art/source/readme.ts`
 * 이름, 수치, 그림을 모두 게임에서 가져오므로 규칙이나 테마를 바꾸면 다시 실행하기만 하면 된다.
 * 그림은 브라우저로 찍는다. Playwright와 Chromium이 있어야 한다. 카드 모양은 src/ui/style.css의 .card와 같다.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import type { Rank, Suit } from '../../../src/core/cards.ts'
import {
  CONFIG,
  isActive,
  OPPONENTS,
  RARE_SKILL,
  SKILLS,
  type HandCategory,
  type SkillId,
} from '../../../src/core/config.ts'
import { CATEGORIES, scoreHand, findMadeCards, getScoreCategory } from '../../../src/core/hand.ts'
import { THEMES } from '../../../src/themes/index.ts'
import type { FaceRank, Theme } from '../../../src/themes/types.ts'

const ROOT = new URL('../../../', import.meta.url)
const IMAGE_FOLDER = 'docs/art/readme'

const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch()
const sheet = await browser.newPage({ deviceScaleFactor: 2 })

/** 파일을 HTML에 바로 넣을 주소로 바꾼다 */
const embedFile = (url: string | URL, type: string) =>
  `data:${type};base64,${readFileSync(new URL(url)).toString('base64')}`
/** HTML 조각을 바탕이 투명한 PNG로 찍는다. */
async function saveScreenshot(file: string, html: string) {
  await sheet.setContent(`<style>${STYLE}</style>${html}`)
  await sheet.evaluate(
    'Promise.all([document.fonts.load("900 20px Cinzel"), ...[...document.images].map((i) => i.decode())])',
  )
  const image: Buffer = await sheet
    .locator('#art')
    .screenshot(file.endsWith('.jpg') ? { type: 'jpeg', quality: 82 } : { omitBackground: true })
  writeFileSync(new URL(`${IMAGE_FOLDER}/${file}`, ROOT), image)
}

const STYLE = `
  @font-face { font-family: Cinzel; font-weight: 900; src: url(${embedFile(new URL('node_modules/@fontsource/cinzel/files/cinzel-latin-900-normal.woff2', ROOT), 'font/woff2')}); }
  body { margin: 0; }
  .hand { --card-width: 49px; display: flex; justify-content: space-between; box-sizing: border-box; width: 296px; padding: 5px; }
  .card { position: relative; box-sizing: border-box; width: var(--card-width); aspect-ratio: 5 / 7; overflow: hidden; border: calc(var(--card-width) * .045) solid; border-color: #f6d999 #b67d35 #6e4519 #d8a652; border-radius: calc(var(--card-width) * .085); }
  .card img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .card::after { content: ''; position: absolute; inset: auto 0 0; height: 11%; background: var(--suit); border-top: 1px solid #1a0d08; }
  .card b { position: absolute; left: .12em; top: 0; font: 900 calc(var(--card-width) * .5)/1 Cinzel; letter-spacing: -.07em; color: #fff3d6; -webkit-text-stroke: calc(var(--card-width) * .085) #150a08; paint-order: stroke fill; }
  .made { box-shadow: 0 0 0 1px #150a08, 0 0 0 4px var(--mark), 0 0 0 5px #150a08; }
  .rest { opacity: .4; }
  .tile { display: grid; place-items: center; box-sizing: border-box; width: 48px; height: 48px; overflow: hidden; border-bottom: 4px solid; border-radius: 4px 12px; }
  .tile svg { width: 36px; height: 36px; stroke: #150a08; stroke-width: 1.6; stroke-linejoin: round; paint-order: stroke; }
  .sheet { display: grid; grid-template-columns: repeat(5, 150px); gap: 8px; width: max-content; padding: 10px; background: #120a08; }
  .sheet.suits { grid-template-columns: repeat(4, 100px); }
  .sheet figure { position: relative; margin: 0; overflow: hidden; border-radius: 4px 14px; }
  .sheet img { display: block; width: 100%; }
  .sheet figcaption { position: absolute; inset: auto 0 0; padding: 14px 4px 4px; background: linear-gradient(transparent, #000c 45%); color: #fff; font: 700 13px sans-serif; text-align: center; }
`

/** 예시에서 문양을 나타내는 글자 */
const SUIT_LETTERS: Record<string, Suit> = { d: 'damage', r: 'resource', h: 'heal', x: 'disrupt' }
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
/** 예시 다섯 장과, 족보를 만든 카드인지. 적어 둔 예시가 그 족보가 아니면 멈춘다 */
function makeExample(hand: HandCategory) {
  const cards = HANDS[hand]
    .split(' ')
    .map((code) => ({ rank: parseInt(code) as Rank, suit: SUIT_LETTERS[code.at(-1)!]! }))
  const actual = getScoreCategory(scoreHand(cards))
  if (actual !== hand) throw new Error(`${hand}의 예시가 ${actual}입니다`)
  // 하이 카드는 가장 높은 카드를 짚는다
  const madeIndexes = hand === 'highCard' ? [0] : findMadeCards(cards)
  return cards.map((card, index) => ({ ...card, isMade: madeIndexes.includes(index) }))
}

/** 족보 하나의 예시 그림 */
function drawHand(theme: Theme, hand: HandCategory) {
  const cards = makeExample(hand).map(({ rank, suit, isMade }) => {
    const { art, color } = theme.painted.suits[suit]
    const number = rank >= 11 ? theme.text.ko.ranks[rank as FaceRank] : rank
    return `<div class="card ${isMade ? 'made' : 'rest'}" style="--suit:${color}"><img src="${embedFile(art, 'image/webp')}"><b>${number}</b></div>`
  })
  return saveScreenshot(
    `hand-${hand}.png`,
    `<div id="art" class="hand" style="--mark:${theme.colors.accent}">${cards.join('')}</div>`,
  )
}

/** 스킬 하나의 버튼 그림 */
function drawSkill(theme: Theme, skill: SkillId) {
  const { base } = theme.colors.skills[skill]
  const { panel } = theme.colors
  const paths = theme.painted.icons[skill].map(([path, fill]) => `<path d="${path}" fill="${fill ?? base}"/>`)
  return saveScreenshot(
    `skill-${theme.id}-${skill}.png`,
    `<div id="art" class="tile" style="background:linear-gradient(${panel.base},${panel.shade});border-color:${base}"><svg viewBox="0 0 32 32">${paths.join('')}</svg></div>`,
  )
}

/** 이름을 붙인 그림 한 칸 */
const makeFigure = (art: string, name: string) =>
  `<figure><img src="${embedFile(art, 'image/webp')}"><figcaption>${name}</figcaption></figure>`
/** 테마의 상대를 한 장에 모은 그림 */
const drawCast = (theme: Theme) =>
  saveScreenshot(
    `cast-${theme.id}.jpg`,
    `<div id="art" class="sheet">${OPPONENTS.map((who) => makeFigure(theme.painted.portrait(who), theme.text.ko.opponents[who].name)).join('')}</div>`,
  )
/** 네 테마의 문양을 한 장에 모은 그림 */
const drawSuits = () =>
  saveScreenshot(
    'suits.jpg',
    `<div id="art" class="sheet suits">${THEMES.flatMap((theme) => Object.values(SUIT_LETTERS).map((suit) => makeFigure(theme.painted.suits[suit].art, theme.text.ko.suits[suit].name))).join('')}</div>`,
  )

/** README에 넣는 그림 */
const makeImage = (file: string, width: number, alt = '') =>
  `<img src="${IMAGE_FOLDER}/${file}" width="${width}" alt="${alt}">`
/** 좁은 화면에서 칸이 이보다 좁아져 이름이 글자마다 쪼개지지 않게, 머리글에 붙는 빈칸을 단다. */
const widenHead = (head: string, spaces: number) => [...head].join('&NoBreak;') + '&nbsp;'.repeat(spaces)
/** 스킬 그림과 그 아래의 이름 */
const makeSkillCell = (theme: Theme, skill: SkillId, name: string) =>
  `${makeImage(`skill-${theme.id}-${skill}.png`, 48)}<br>${name}`
/** 마크다운 표 */
const makeTable = (head: string[], rows: string[][]) =>
  [head, head.map(() => '---'), ...rows].map((cells) => `| ${cells.join(' | ')} |`).join('\n')

const main = THEMES[0]
const text = main.text.ko

/** 센 족보부터 위력과 예시 */
function makeHandTable() {
  return makeTable(
    ['족보', '위력', '예시'],
    [...CATEGORIES].reverse().map((hand) => {
      const cards = makeExample(hand)
      const alt = cards.map(
        ({ rank, suit }) => `${text.suits[suit].name} ${rank >= 11 ? text.ranks[rank as FaceRank] : rank}`,
      )
      return [
        `**${text.hands[hand]}**`,
        String(CONFIG.handPower[hand]),
        makeImage(`hand-${hand}.png`, 296, alt.join(', ')),
      ]
    }),
  )
}

/** 스킬을 쓰는 비용. 자동 스킬은 비용이 없다 */
function describeCost(skill: SkillId) {
  if (isActive(skill)) return text.pick.cost(CONFIG.skills[skill].cost)
  return skill === RARE_SKILL ? '자동 (희귀)' : '자동'
}

/** 스킬마다의 비용과 효과 */
function makeSkillTable() {
  return makeTable(
    [widenHead('스킬', 10), widenHead('비용', 4), '효과'],
    SKILLS.map((skill) => {
      const { name, description } = text.skills[skill]
      const amount = isActive(skill)
        ? CONFIG.streets[CONFIG.skills[skill].lastStreet]!
        : CONFIG.autoSkills[skill].amount
      return [makeSkillCell(main, skill, `**${name}**`), describeCost(skill), description(amount)]
    }),
  )
}

/** 테마마다 다른 스킬의 이름 */
function makeNameTable() {
  return makeTable(
    THEMES.map((theme) => theme.text.ko.name),
    SKILLS.map((skill) => THEMES.map((theme) => makeSkillCell(theme, skill, theme.text.ko.skills[skill].name))),
  )
}

rmSync(new URL(IMAGE_FOLDER, ROOT), { recursive: true, force: true })
mkdirSync(new URL(IMAGE_FOLDER, ROOT), { recursive: true })
for (const hand of CATEGORIES) await drawHand(main, hand)
for (const theme of THEMES) for (const skill of SKILLS) await drawSkill(theme, skill)
for (const theme of THEMES) await drawCast(theme)
await drawSuits()
await browser.close()

const readmeFile = new URL('README.md', ROOT)
let page = readFileSync(readmeFile, 'utf8')
for (const [name, body] of Object.entries({
  족보: makeHandTable(),
  스킬: makeSkillTable(),
  '테마별 스킬': makeNameTable(),
})) {
  const start = `<!-- ${name} 표: docs/art/source/readme.ts가 만듦 -->`
  const end = `<!-- ${name} 표 끝 -->`
  const from = page.indexOf(start)
  const to = page.indexOf(end)
  if (from < 0 || to < from) throw new Error(`README.md에 '${name} 표' 자리가 없습니다`)
  page = `${page.slice(0, from + start.length)}\n\n${body}\n\n${page.slice(to)}`
}
writeFileSync(readmeFile, page)
