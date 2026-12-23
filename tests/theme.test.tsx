import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Battle, RoundResult } from '../src/core/battle.ts'
import { SUITS } from '../src/core/cards.ts'
import { newDaily, step, type Run } from '../src/core/run.ts'
import { LANGS, type Lang } from '../src/core/save.ts'
import { beasts } from '../src/themes/beasts/index.ts'
import type { Theme } from '../src/themes/types.ts'
import { BattleScreen, type Stage } from '../src/ui/BattleScreen.tsx'
import { Exchange, Intro, PickSkill, Result, Revive, SettingsScreen } from '../src/ui/screens.tsx'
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
  colors: placeholder(beasts.colors, 'color'),
  art: beasts.art,
  text: { ko: placeholder(beasts.text.ko, 'ko'), en: placeholder(beasts.text.en, 'en') },
}
for (const lang of LANGS) fake.text[lang].settings.howToLines = () => [`[${lang}.howTo]`]

const noop = () => {}
const base = step({ run: null, daily: newDaily('d') }, { type: 'newRun', seed: 3 }, 'd').run!
const run = (over: Partial<Run> = {}): Run => ({ ...base, ...over })

const results: RoundResult[] = [
  { kind: 'tie' },
  { kind: 'bothFold' },
  { kind: 'caught', damage: 5 },
  { kind: 'fold', loser: 'player', damage: 4 },
  { kind: 'fold', loser: 'ai', damage: 4 },
  ...(['player', 'ai'] as const).flatMap((winner) =>
    [null, ...SUITS].map((suit): RoundResult => ({
      kind: 'showdown', winner, suit, damage: 9,
      parts: { power: 4, winnerHeat: 1, loserHeatHalf: 1, suitDamage: suit === 'damage' ? 3 : 0 },
    })),
  ),
]
const skills = ['addCard', 'raiseRank', 'changeSuit'] as const
const allSuits = { player: cards('Ad Kr'), ai: cards('Qh Jx') }

function allScreens(theme: Theme, lang: Lang): string {
  const fight = (b: Battle, stage: Stage = 'choose') => (
    <BattleScreen battle={b} stage={stage} onSkill={noop} onAct={noop} onContinue={noop} onSettings={noop} />
  )
  const screens = [
    <Intro hasRun revivesLeft={2} onNew={noop} onResume={noop} onSettings={noop} />,
    <PickSkill run={run()} onPick={noop} />,
    <PickSkill run={run({ opponentIndex: 1, skills: ['addCard'] })} onPick={noop} />,
    <Exchange run={run({ phase: 'exchange', opponentIndex: 1, skills: ['addCard', 'raiseRank'] })} onBuy={noop} onLeave={noop} />,
    <Exchange run={run({ phase: 'exchange', opponentIndex: 1, skills: [...skills], bought: ['skill'] })} onBuy={noop} onLeave={noop} />,
    <Revive run={run()} left={1} onYes={noop} onNo={noop} />,
    <Result run={run({ won: true, skills: [...skills] })} onAgain={noop} onHome={noop} />,
    <Result run={run({ won: false })} onAgain={noop} onHome={noop} />,
    <SettingsScreen settings={{ lang, speed: 'normal' }} lang={lang} inRun onChange={noop} onReset={noop} onBack={noop} onHome={noop} />,
    fight(battle({ hands: allSuits }, { skills })),
    fight(battle({ hands: allSuits, held: 'player' }, { skills }), 'think'),
    fight(battle({}, { opponent: 'opponent2' })),
    fight(battle({ street: 1, lastActions: { player: { type: 'burn', amount: 0 }, ai: { type: 'burn', amount: 2 } } }), 'reveal'),
    ...results.map((result) => fight(battle({ street: 2, result, hands: allSuits }))),
  ]
  return screens
    .map((screen) => renderToStaticMarkup(<LookProvider theme={theme} lang={lang}>{screen}</LookProvider>))
    .join('\n')
}

/** 신수 테마에만 있어야 하는 이름 */
function properNames(lang: Lang): string[] {
  const t = beasts.text[lang]
  return [
    t.title,
    t.exchange.title,
    ...Object.values(t.suits).map((s) => s.name),
    ...Object.values(t.resources),
    ...Object.values(t.opponents),
    ...Object.values(t.skills).map((s) => s.name),
    ...Object.values(t.items).map((i) => i.name),
  ]
}

describe('테마', () => {
  it.each(LANGS)('%s: 테마를 바꾸면 신수 테마의 문구와 색이 남지 않는다', (lang) => {
    const names = properNames(lang)
    const original = allScreens(beasts, lang)
    // 검사하는 화면이 이름을 실제로 다 보여 준다.
    expect(names.filter((name) => !original.includes(name))).toEqual([])
    const swapped = allScreens(fake, lang)
    expect(LANGS.flatMap(properNames).filter((name) => swapped.includes(name))).toEqual([])
    // 언어 선택 버튼의 '한국어'를 빼면 한글이 한 글자도 없어야 한다.
    expect(swapped.replaceAll('한국어', '').match(/[가-힣]+/g)).toBeNull()
  })

  it('테마 폴더 밖의 코드에 테마 이름이 없다', () => {
    const files = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.(tsx?|css)$/.test(f) && !f.startsWith(join('themes', 'beasts')))
    expect(files.length).toBeGreaterThan(10)
    const words = /dragon|tiger|phoenix|kraken|드래곤|타이거|피닉스|크라켄|신수|밑장빼기|랭크업|bottom ?deal|misdirection/i
    for (const f of files) expect(readFileSync(join('src', f), 'utf8'), f).not.toMatch(words)
  })

  it('도트 그림은 반듯한 사각형이고 정해진 색만 쓴다', () => {
    const check = (value: unknown, path: string): void => {
      if (!value || typeof value !== 'object') return
      if (!('rows' in value)) return Object.entries(value).forEach(([k, v]) => check(v, `${path}.${k}`))
      const { rows, colors } = value as { rows: string[]; colors: Record<string, string> }
      expect(new Set(rows.map((r) => r.length)).size, path).toBe(1)
      for (const dot of new Set(rows.join(''))) expect(dot === '.' || dot === '#' || dot in colors, `${path} ${dot}`).toBe(true)
    }
    check(beasts.art, 'art')
  })
})
