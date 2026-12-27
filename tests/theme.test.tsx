import type { Action } from '../src/core/ai.ts'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Battle, RoundResult } from '../src/core/battle.ts'
import { SUITS } from '../src/core/cards.ts'
import { CONFIG, OPPONENTS, SKILLS, type SkillId } from '../src/core/config.ts'
import { newGame, step, type Run } from '../src/core/run.ts'
import { newRecords, type Records } from '../src/core/records.ts'
import { LANGS, type Lang } from '../src/core/save.ts'
import { fantasy } from '../src/themes/fantasy/index.ts'
import { THEMES } from '../src/themes/index.ts'
import type { Theme } from '../src/themes/types.ts'
import { BattleScreen, receiptOf, type Scene } from '../src/ui/BattleScreen.tsx'
import type { Stage } from '../src/ui/replay.ts'
import { Exchange, FirstGuide, Intro, Meet, NewRun, PickSkill, RecordsScreen, Result, Revive, SettingsScreen, SwapSkill } from '../src/ui/screens.tsx'
import { Crash, InstallOffer, NewerSave, SaveFailed, UpdateReady } from '../src/ui/system.tsx'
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
  painted: placeholder(fantasy.painted, 'color'),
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
      parts: { power: 4, winnerHeat: 1, loserHeat: 1, suitDamage: suit === 'damage' ? 3 : 0, extra: 4, blocked: 3 },
    })),
  ),
]
const skills = SKILLS
/** 모든 칸이 채워진 기록 */
const played: Records = {
  levels: newRecords().levels.map(() => ({ runs: 5, wins: 3, pureWins: 2, fewestRounds: 12 })),
  foes: Object.fromEntries(OPPONENTS.map((who) => [who, { won: 2, lost: 1 }])) as Records['foes'],
  topDamage: 31,
  topHand: 'fullHouse',
}
const allSuits = { player: cards('Ad Kr'), ai: cards('Qh Jx') }

function allScreens(theme: Theme, lang: Lang): string {
  const fight = (b: Battle, stage: Stage = 'choose', scene: Scene | null = null) => (
    <BattleScreen battle={b} foeIndex={0} stage={stage} scene={scene} onSkill={noop} onAct={noop} onContinue={noop} onSettings={noop} />
  )
  const screens = [
    ...[{ perRun: 1, perDay: 3 }, { perRun: 0, perDay: 3 }, { perRun: 2, perDay: null }].map((revives) => (
      <Intro hasRun revives={revives} revivesLeft={revives.perDay} onNew={noop} onRecords={noop} onResume={noop} onSettings={noop} />
    )),
    <NewRun themes={[theme]} onTheme={noop} cleared={0} hasRun onPick={noop} onBack={noop} />,
    <NewRun themes={[theme]} onTheme={noop} cleared={5} hasRun={false} onPick={noop} onBack={noop} />,
    <PickSkill run={run()} onPick={noop} onRest={noop} />,
    <PickSkill run={run({ stage: 2, skills: ['addCard', 'raiseRank', 'extraDamage'], offer: ['changeSuit', 'reduceDamage'] })} onPick={noop} onRest={noop} />,
    <SwapSkill run={run({ stage: 2, skills: ['addCard', 'raiseRank', 'surviveOnce'], survived: true })} incoming="changeSuit" price={10} onDrop={noop} onBack={noop} />,
    <PickSkill run={run({ stage: 1, skills: ['addCard'], offer: ['extraDamage', 'reduceDamage', 'raiseRank'] })} onPick={noop} onRest={noop} />,
    <PickSkill run={run({ stage: 1, hp: 50, offer: ['swapCard', 'peekCard', 'foldBonus'] })} onPick={noop} onRest={noop} />,
    <PickSkill run={run({ stage: 1, skills: ['addCard'], offer: ['healOnWin', 'changeSuit'] })} onPick={noop} onRest={noop} />,
    <FirstGuide onFight={noop} />,
    ...OPPONENTS.map((who) => <Meet run={run({ phase: 'meet', foes: OPPONENTS.slice(0, 5).map(() => who) })} onFight={noop} />),
    <Exchange run={run({ phase: 'exchange', stage: 2, skills: ['addCard', 'raiseRank'], stock: { skill: 'changeSuit', rare: true } })} onBuy={noop} onLeave={noop} />,
    <Exchange run={run({ phase: 'exchange', stage: 2, skills: [...skills], bought: ['skill'], stock: { skill: 'changeSuit', rare: false } })} onBuy={noop} onLeave={noop} />,
    <Revive run={run()} leftInRun={1} leftToday={2} allowed onYes={noop} onNo={noop} />,
    <Revive run={run()} leftInRun={null} leftToday={null} allowed onYes={noop} onNo={noop} />,
    <Result records={played} run={run({ won: true, skills: [...skills] })} onNext={noop} onAgain={noop} onHome={noop} />,
    <RecordsScreen records={newRecords()} onBack={noop} />,
    <RecordsScreen records={played} onBack={noop} />,
    <Result records={newRecords()} run={run({ won: true, level: 5 })} onNext={noop} onAgain={noop} onHome={noop} />,
    <SettingsScreen settings={{ lang, speed: 'normal', sound: true, theme: null, frameRate: 60 }} lang={lang} inRun onChange={noop} revives={{ perRun: 1, perDay: null }} onRevives={noop} onReset={noop} onExport={noop} onImport={noop} onBack={noop} onHome={noop} />,
    <UpdateReady onUpdate={noop} />,
    <SaveFailed onClose={noop} />,
    <InstallOffer onInstall={noop} onClose={noop} />,
    <InstallOffer onInstall={null} onClose={noop} />,
    <NewerSave onUpdate={noop} onExport={noop} onStartOver={noop} />,
    <Crash onReopen={noop} onExport={noop} />,
    fight(battle({ hands: allSuits }, { skills })),
    fight(battle({ hands: allSuits, held: 'player' }, { skills }), 'think'),
    fight(battle({}, { opponent: 'ruler' })),
    fight(battle({ street: 3, hands: allSuits }, { skills }), 'skill', { use: { skill: 'addCard' }, myBurn: 0, winner: null }),
    fight(battle({ street: 3, hands: allSuits }), 'flip', { use: null, myBurn: 0, winner: null }),
    fight(battle({ street: 3, hands: allSuits }), 'strike', { use: null, myBurn: 0, winner: 'ai' }),
    fight(battle({ street: 2, lastActions: { player: { type: 'burn', amount: 0 }, ai: { type: 'burn', amount: 2 } } }), 'reveal'),
    ...results.map((result) => fight(battle({ street: 3, result, hands: allSuits }))),
    fight(battle({ street: 3, result: results[3]!, hands: allSuits, hp: { player: 9, ai: 0 } })),
  ]
  return screens
    .map((screen) => renderToStaticMarkup(<LookProvider theme={theme} lang={lang}>{screen}</LookProvider>))
    .join('\n')
}

/** 테마가 정하는 이름. 다른 테마의 화면에 나오면 안 된다. 체력처럼 두 테마가 같이 쓰는 말은 뺄 수 있다. */
function properNames(theme: Theme, lang: Lang): string[] {
  const t = theme.text[lang]
  return [
    t.name,
    t.exchange.title,
    t.intro.story,
    ...Object.values(t.suits).map((s) => s.name),
    ...Object.values(t.resources),
    ...Object.values(t.opponents).flatMap((o) => [o.name, o.title, o.intro, o.greet]),
    ...Object.values(t.skills).map((s) => s.name),
    ...Object.values(t.items).map((i) => i.name),
  ]
}
const others = THEMES.filter((theme) => theme !== fantasy).map((theme) => [theme.id, theme] as const)
const suitNames = (theme: Theme, lang: Lang) => SUITS.map((suit) => theme.text[lang].suits[suit].name)
const tone = (color: string) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i]!, 0)
const contrast = (a: string, b: string) => {
  const [dark, light] = [tone(a), tone(b)].sort((x, y) => x - y)
  return (light! + 0.05) / (dark! + 0.05)
}

describe('스킬 칸', () => {
  /** 칸마다 스킬 이름이나 빈칸 */
  const slots = (owned: readonly SkillId[]) => {
    const html = renderToStaticMarkup(
      <LookProvider theme={fake} lang="en">
        <BattleScreen battle={battle({}, { skills: [...owned] })} foeIndex={0} stage="choose" onSkill={noop} onAct={noop} onContinue={noop} onSettings={noop} />
      </LookProvider>,
    )
    const row = html.slice(html.indexOf('class="skills"'), html.indexOf('class="burns"'))
    return row.match(/en\.skills\.\w+\.name|en\.common\.emptySlot/g)!.map((name) => name.split('.')[2])
  }
  it('늘 세 칸이고, 가진 순서대로 놓인다. 자동 스킬도 칸을 차지한다', () => {
    expect(slots([])).toEqual(['emptySlot', 'emptySlot', 'emptySlot'])
    expect(slots(['changeSuit'])).toEqual(['changeSuit', 'emptySlot', 'emptySlot'])
    expect(slots(['peekCard', 'extraDamage', 'addCard'])).toEqual(['peekCard', 'extraDamage', 'addCard'])
  })
  it('3개보다 많은 예전 런에서는 직접 쓰는 스킬이 먼저 보인다', () => {
    expect(slots(['extraDamage', 'addCard', 'reduceDamage', 'raiseRank', 'changeSuit'])).toEqual(['addCard', 'raiseRank', 'changeSuit'])
  })
})

describe('테마', () => {
  it.each(LANGS)('%s: 테마를 바꾸면 판타지 테마의 문구와 색이 남지 않는다', (lang) => {
    const names = [...properNames(fantasy, lang), fantasy.text[lang].title, ...fantasy.text[lang].level.names]
    const original = allScreens(fantasy, lang)
    // 검사하는 화면이 이름을 실제로 다 보여 준다.
    expect(names.filter((name) => !original.includes(name))).toEqual([])
    const swapped = allScreens(fake, lang)
    expect(LANGS.flatMap((l) => properNames(fantasy, l)).filter((name) => swapped.includes(name))).toEqual([])
    // 언어 선택 버튼의 '한국어'를 빼면 한글이 한 글자도 없어야 한다.
    expect(swapped.replaceAll('한국어', '').match(/[가-힣]+/g)).toBeNull()
  })

  it('테마 폴더 밖의 코드에 테마 이름이 없다', () => {
    const files = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.(tsx?|css)$/.test(f) && !/^themes[\\/](.+[\\/]|index)/.test(f))
    expect(files.length).toBeGreaterThan(10)
    const words = /dragon|tiger|phoenix|kraken|드래곤|타이거|피닉스|크라켄|신수|그림자손|밑장빼기|랭크업|기사회생|고블린|가고일|흡혈귀|goblin|gargoyle|vampire|shadow ?hand|bottom ?deal|misdirection/i
    const ids = new RegExp(`\\b(${THEMES.map((theme) => theme.id).join('|')})\\b`, 'i')
    const suits = others.flatMap(([, theme]) => LANGS.flatMap((lang) => suitNames(theme, lang)))
    const symbols = new RegExp(suits.map((name) => (/[a-z]/i.test(name) ? `\\b${name}\\b` : name)).join('|'), 'i')
    for (const f of files) {
      const code = readFileSync(join('src', f), 'utf8')
      expect(code, f).not.toMatch(words)
      expect(code, f).not.toMatch(symbols)
      expect(code, f).not.toMatch(ids)
    }
  })

  it('id와 이름이 서로 다르고 제목은 같다', () => {
    expect(new Set(THEMES.map((theme) => theme.id)).size).toBe(THEMES.length)
    for (const lang of LANGS) {
      expect(new Set(THEMES.map((theme) => theme.text[lang].name)).size).toBe(THEMES.length)
      expect(new Set(THEMES.map((theme) => theme.text[lang].title)).size).toBe(1)
    }
  })
})

describe.each(THEMES.map((theme) => [theme.id, theme] as const))('%s 테마', (_, theme) => {
  it('버튼의 글자가 바탕과 충분히 구분된다', () => {
    const { panel, primary, fold, price, disabled, skills, burn } = theme.colors
    for (const s of [panel, primary, fold, price, disabled, ...Object.values(skills), ...burn]) {
      expect(contrast(s.base, s.text), s.base).toBeGreaterThanOrEqual(4.5)
    }
    for (const color of [theme.colors.accent, theme.colors.heat, theme.colors.muted]) {
      expect(contrast(color, theme.colors.background), color).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('숨긴 카드는 쓰기 전까지 다른 바탕으로 그리고, 더하면 보통 카드가 된다', () => {
    const { card, disabled } = theme.colors
    expect(disabled.base).not.toBe(card.base)
    const draw = (b: Battle) => renderToStaticMarkup(
      <LookProvider theme={theme} lang="ko">
        <BattleScreen battle={b} foeIndex={0} stage="choose" onSkill={noop} onAct={noop} onContinue={noop} onSettings={noop} />
      </LookProvider>,
    )
    const [first, second, hidden] = cards('4d Jr 5x')
    const third = (html: string) => html.slice(html.indexOf('class="third"')).match(/class="card[^>]*background:([^;"]+)/)![1]
    const held = battle({ hands: { player: [first!, second!], ai: cards('2d 3r') }, hidden: hidden! })
    expect(third(draw(held))).toBe(disabled.base)
    expect(third(draw({ ...held, hidden: null, hands: { ...held.hands, player: [first!, second!, hidden!] } }))).toBe(card.base)
  })

  it('문양 네 개의 이름이 모두 다르다', () => {
    for (const lang of LANGS) expect(new Set(suitNames(theme, lang)).size).toBe(4)
  })

  it.each(LANGS)('%s: 문양의 힘을 알리는 문구에 그 문양의 이름이 나온다', (lang) => {
    const { suits, round } = theme.text[lang]
    for (const suit of ['resource', 'heal', 'disrupt'] as const) {
      expect(round.suitForYou[suit](2)).toContain(suits[suit].name)
      expect(round.suitForFoe[suit](2)).toContain(suits[suit].name)
    }
  })

  it.each(LANGS)('%s: 화면에 이 테마의 이름이 다 나오고 다른 테마의 이름은 나오지 않는다', (lang) => {
    const html = allScreens(theme, lang)
    const mine = properNames(theme, lang)
    const plain = (name: string) => name.replaceAll("'", '&#x27;')
    expect(mine.filter((name) => !html.includes(plain(name)))).toEqual([])
    const words = html.replace(/<[^>]*>/g, ' ')
    const foreign = THEMES.filter((it) => it !== theme).flatMap((it) => properNames(it, lang)).filter((name) => !mine.includes(name))
    const found = (name: string) => {
      const escaped = plain(name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return new RegExp(`(?<![A-Za-z가-힣])${escaped}(?![A-Za-z])`).test(words)
    }
    expect(foreign.filter(found)).toEqual([])
  })
})

describe.each(others)('%s 카드', (_, theme) => {
  it('카드 바탕색이 판타지와 다르다', () => {
    expect(theme.colors.card.base).not.toBe(fantasy.colors.card.base)
  })
})

describe('후퇴 피해 내역', () => {
  it('예전 규칙으로 저장한 결과도 내역을 더하면 합계가 된다', () => {
    const sum = (lines: [string, string][]) => lines.reduce((n, [, value]) => n + Number(value), 0)
    for (const damage of [7, 9]) {
      const b = battle({ street: 2, heat: { player: 0, ai: 9 }, result: { kind: 'fold', loser: 'player', damage, survived: false } })
      expect(sum(receiptOf(b, fantasy.text.ko).lines)).toBe(damage)
    }
    const b = battle({ street: 2, heat: { player: 5, ai: 0 }, result: { kind: 'fold', loser: 'ai', damage: 6 + CONFIG.autoSkills.foldBonus.amount, survived: false } }, { skills: ['foldBonus'] })
    const { lines, total } = receiptOf(b, fantasy.text.ko)
    expect(lines).toHaveLength(3)
    expect(sum(lines)).toBe(total!.damage)
  })
})

describe('참기 연출', () => {
  const draw = (stage: Stage, player: Action, ai: Action) => renderToStaticMarkup(
    <LookProvider theme={fantasy} lang="ko">
      <BattleScreen
        battle={battle({ street: 2, lastActions: stage === 'think' ? null : { player, ai } })}
        foeIndex={0} stage={stage} scene={{ use: null, myBurn: player.type === 'burn' ? player.amount : null, winner: null }}
        onSkill={noop} onAct={noop} onContinue={noop} onSettings={noop}
      />
    </LookProvider>,
  )
  const hold: Action = { type: 'burn', amount: 0 }, burn: Action = { type: 'burn', amount: 2 }, fold: Action = { type: 'fold' }

  it('참은 쪽에만 나오고, 불태우거나 후퇴하면 나오지 않는다', () => {
    expect(draw('think', hold, burn)).toContain('brace player')
    expect(draw('reveal', burn, hold)).toContain('brace ai')
    for (const action of [burn, fold]) {
      expect(draw('think', action, hold)).not.toContain('brace')
      expect(draw('reveal', hold, action)).not.toContain('brace')
    }
  })
})
