import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Battle, RoundResult } from '../src/core/battle.ts'
import { SUITS } from '../src/core/cards.ts'
import { OPPONENTS, SKILLS } from '../src/core/config.ts'
import { newGame, step, type Run } from '../src/core/run.ts'
import { LANGS, type Lang } from '../src/core/save.ts'
import { apocalypseCards } from '../src/themes/apocalypse/cards.ts'
import { fantasy } from '../src/themes/fantasy/index.ts'
import { sfCards } from '../src/themes/sf/cards.ts'
import type { CardPack, Theme } from '../src/themes/types.ts'
import { BattleScreen, type Stage } from '../src/ui/BattleScreen.tsx'
import { Exchange, Intro, Meet, PickLevel, PickSkill, Result, Revive, SettingsScreen } from '../src/ui/screens.tsx'
import { LookProvider } from '../src/ui/theme.tsx'
import { battle, cards } from './helpers.ts'

/** 모든 문구를 '[경로]' 꼴의 임시 이름으로 바꾼다. 색도 전부 바꾼다. */
function placeholder<T>(value: T, path: string): T {
  if (typeof value === 'string') return (path.includes('color') ? '#123456' : `[${path}]`) as T
  if (typeof value === 'function') return ((...args: unknown[]) => `[${path}:${args.join(',')}]`) as T
  if (Array.isArray(value)) return value.map((v, i) => placeholder(v, `${path}.${i}`)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, placeholder(v, `${path}.${k}`)])) as T
  }
  return value
}
const fake: Theme = {
  id: 'placeholder',
  colors: placeholder(fantasy.colors, 'color'),
  art: fantasy.art,
  text: { ko: placeholder(fantasy.text.ko, 'ko'), en: placeholder(fantasy.text.en, 'en') },
}
for (const lang of LANGS) fake.text[lang].settings.howToLines = () => [`[${lang}.howTo]`]

const noop = () => {}
const base = step(newGame('d'), { type: 'newRun', seed: 3, level: 1 }, 'd').run!
const run = (over: Partial<Run> = {}): Run => ({ ...base, ...over })

const results: RoundResult[] = [
  { kind: 'tie' },
  { kind: 'bothFold' },
  { kind: 'caught', damage: 5, survived: false },
  { kind: 'fold', loser: 'player', damage: 4, survived: true },
  { kind: 'fold', loser: 'ai', damage: 4, survived: false },
  ...(['player', 'ai'] as const).flatMap((winner) =>
    [null, ...SUITS].map((suit): RoundResult => ({
      kind: 'showdown', winner, suit, damage: 9, survived: false,
      parts: { power: 4, winnerHeat: 1, loserHeatHalf: 1, suitDamage: suit === 'damage' ? 3 : 0, extra: 4, blocked: 3 },
    })),
  ),
]
const skills = SKILLS
const allSuits = { player: cards('Ad Kr'), ai: cards('Qh Jx') }

function allScreens(theme: Theme, lang: Lang): string {
  const fight = (b: Battle, stage: Stage = 'choose') => (
    <BattleScreen battle={b} foeIndex={0} stage={stage} onSkill={noop} onAct={noop} onContinue={noop} onSettings={noop} />
  )
  const screens = [
    <Intro hasRun revivesLeft={2} onNew={noop} onResume={noop} onSettings={noop} />,
    <PickLevel cleared={0} hasRun onPick={noop} onBack={noop} />,
    <PickLevel cleared={5} hasRun={false} onPick={noop} onBack={noop} />,
    <PickSkill run={run()} onPick={noop} />,
    <PickSkill run={run({ stage: 1, skills: ['addCard'], offer: ['extraDamage', 'reduceDamage', 'raiseRank'] })} onPick={noop} />,
    ...OPPONENTS.map((who) => <Meet run={run({ phase: 'meet', foes: [who, who, who] })} onFight={noop} />),
    <Exchange run={run({ phase: 'exchange', stage: 1, skills: ['addCard', 'raiseRank'], stock: { skill: 'changeSuit', rare: true } })} onBuy={noop} onLeave={noop} />,
    <Exchange run={run({ phase: 'exchange', stage: 1, skills: [...skills], bought: ['skill'], stock: { skill: 'changeSuit', rare: false } })} onBuy={noop} onLeave={noop} />,
    <Revive run={run()} left={1} onYes={noop} onNo={noop} />,
    <Result run={run({ won: true, skills: [...skills] })} onNext={noop} onAgain={noop} onHome={noop} />,
    <Result run={run({ won: true, level: 5 })} onNext={noop} onAgain={noop} onHome={noop} />,
    <SettingsScreen settings={{ lang, speed: 'normal' }} lang={lang} inRun onChange={noop} onReset={noop} onBack={noop} onHome={noop} />,
    fight(battle({ hands: allSuits }, { skills })),
    fight(battle({ hands: allSuits, held: 'player' }, { skills }), 'think'),
    fight(battle({}, { opponent: 'ruler' })),
    fight(battle({ street: 1, lastActions: { player: { type: 'burn', amount: 0 }, ai: { type: 'burn', amount: 2 } } }), 'reveal'),
    ...results.map((result) => fight(battle({ street: 2, result, hands: allSuits }))),
    fight(battle({ street: 2, result: results[3]!, hands: allSuits, hp: { player: 9, ai: 0 } })),
  ]
  return screens
    .map((screen) => renderToStaticMarkup(<LookProvider theme={theme} lang={lang}>{screen}</LookProvider>))
    .join('\n')
}

/** 판타지 테마에만 있어야 하는 이름 */
function properNames(lang: Lang): string[] {
  const t = fantasy.text[lang]
  return [
    t.title,
    t.exchange.title,
    ...Object.values(t.suits).map((s) => s.name),
    ...Object.values(t.resources),
    ...Object.values(t.opponents).flatMap((o) => [o.name, o.title, o.intro, o.greet]),
    ...Object.values(t.skills).map((s) => s.name),
    ...Object.values(t.items).map((i) => i.name),
    ...t.level.names,
  ]
}

const packs: [string, CardPack][] = [['sf', sfCards], ['apocalypse', apocalypseCards]]
const suitNames = (text: CardPack['text'][Lang]) => SUITS.map((suit) => text.suits[suit].name)

/** 임시 테마에 카드만 끼운다. */
function withCards(pack: CardPack): Theme {
  const text = (lang: Lang) => {
    const { suits, round } = pack.text[lang]
    return { ...fake.text[lang], suits, round: { ...fake.text[lang].round, ...round } }
  }
  return {
    ...fake,
    colors: { ...fake.colors, ...pack.colors },
    art: { ...fake.art, suits: pack.suits },
    text: { ko: text('ko'), en: text('en') },
  }
}

/** 그림이 반듯한 사각형이고 정해진 색만 쓰는지 본다. */
function checkPix(value: unknown, path: string): void {
  if (!value || typeof value !== 'object') return
  if (!('rows' in value)) return Object.entries(value).forEach(([k, v]) => checkPix(v, `${path}.${k}`))
  const { rows, colors } = value as { rows: string[]; colors: Record<string, string> }
  expect(new Set(rows.map((r) => r.length)).size, path).toBe(1)
  for (const dot of new Set(rows.join(''))) expect(dot === '.' || dot === '#' || dot in colors, `${path} ${dot}`).toBe(true)
}

describe('테마', () => {
  it.each(LANGS)('%s: 테마를 바꾸면 판타지 테마의 문구와 색이 남지 않는다', (lang) => {
    const names = properNames(lang)
    const original = allScreens(fantasy, lang)
    // 검사하는 화면이 이름을 실제로 다 보여 준다.
    expect(names.filter((name) => !original.includes(name))).toEqual([])
    const swapped = allScreens(fake, lang)
    expect(LANGS.flatMap(properNames).filter((name) => swapped.includes(name))).toEqual([])
    // 언어 선택 버튼의 '한국어'를 빼면 한글이 한 글자도 없어야 한다.
    expect(swapped.replaceAll('한국어', '').match(/[가-힣]+/g)).toBeNull()
  })

  it('테마 폴더 밖의 코드에 테마 이름이 없다', () => {
    const files = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.(tsx?|css)$/.test(f) && !/^themes[\\/].+[\\/]/.test(f))
    expect(files.length).toBeGreaterThan(10)
    const words = /dragon|tiger|phoenix|kraken|드래곤|타이거|피닉스|크라켄|신수|밑장빼기|랭크업|기사회생|고블린|가고일|흡혈귀|goblin|gargoyle|vampire|bottom ?deal|misdirection/i
    const suits = packs.flatMap(([, pack]) => LANGS.flatMap((lang) => suitNames(pack.text[lang])))
    const symbols = new RegExp(suits.map((name) => (/[a-z]/i.test(name) ? `\\b${name}\\b` : name)).join('|'), 'i')
    for (const f of files) {
      const code = readFileSync(join('src', f), 'utf8')
      expect(code, f).not.toMatch(words)
      expect(code, f).not.toMatch(symbols)
    }
  })

  it('상대마다 표정 네 가지가 모두 다르고 폭이 배치에 맞는다', () => {
    const seen = new Set<string>()
    for (const who of OPPONENTS) {
      for (const pix of Object.values(fantasy.art.opponents[who])) {
        seen.add(pix.rows.join(''))
        expect([pix.rows[0]!.length, pix.rows.length]).toEqual([48, 49])
      }
    }
    expect(seen.size).toBe(OPPONENTS.length * 4)
  })

  it('도트 그림은 반듯한 사각형이고 정해진 색만 쓴다', () => {
    checkPix(fantasy.art, 'art')
  })
})

describe.each(packs)('%s 카드', (_, pack) => {
  it('심볼 네 개는 크기가 같고 모양과 이름이 모두 다르다', () => {
    checkPix(pack.suits, 'suits')
    const pixes = SUITS.map((suit) => pack.suits[suit])
    // 화면에서 색을 따로 넘기지 않으므로 '#'의 색도 있어야 한다.
    for (const { rows, colors } of pixes) {
      expect([rows[0]!.length, rows.length]).toEqual([18, 16])
      expect(colors).toHaveProperty('#')
    }
    expect(new Set(pixes.map((p) => p.rows.join('').replace(/[^.]/g, '#'))).size).toBe(4)
    expect(new Set(pixes.map((p) => p.colors['#'])).size).toBe(4)
    for (const lang of LANGS) expect(new Set(suitNames(pack.text[lang])).size).toBe(4)
  })

  it('숫자 색은 판타지와 같고 카드 바탕색은 다르다', () => {
    expect(pack.colors.rank).toEqual(fantasy.colors.rank)
    expect(pack.colors.card.base).not.toBe(fantasy.colors.card.base)
  })

  it.each(LANGS)('%s: 카드만 바꿔 끼우면 화면에 새 이름이 나오고 판타지 문양 이름은 남지 않는다', (lang) => {
    const mine = pack.text[lang]
    const html = allScreens(withCards(pack), lang)
    expect(suitNames(mine).filter((name) => !html.includes(name))).toEqual([])
    expect(suitNames(fantasy.text[lang]).filter((name) => html.includes(name))).toEqual([])
    for (const suit of ['resource', 'heal', 'disrupt'] as const) {
      expect(mine.round.suitForYou[suit](2)).toContain(mine.suits[suit].name)
      expect(mine.round.suitForFoe[suit](2)).toContain(mine.suits[suit].name)
    }
  })
})
