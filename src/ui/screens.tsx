/** 전투를 뺀 나머지 화면 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { SUITS } from '../core/cards.ts'
import {
  ACTIVE_SKILLS, CONFIG, foeHpAt, isActive, LEVELS, MAX_LEVEL, OPPONENTS, RARE_SKILL, SPEEDS, STAGES, type ItemId, type SkillId,
} from '../core/config.ts'
import { CATEGORIES } from '../core/hand.ts'
import { canBuy, currentFoe, hpAfterRest, isFull, itemsOnShelf, skillOfItem, topLevel, type ReviveLimits, type Run } from '../core/run.ts'
import type { Records } from '../core/records.ts'
import { FRAME_RATES, isNewer, LANGS, readSave, type Lang, type SaveData, type Settings } from '../core/save.ts'
import type { GoodsId, Strings, Theme } from '../themes/types.ts'
import { Fireworks } from './effects.tsx'
import { Button, Face, HpBar, ItemArt, SkillInfo, skillText, SuitArt, suitEffectText, SuitRow } from './parts.tsx'
import { useLook } from './theme.tsx'

/** 언어 이름은 어느 언어로 보고 있든 그 언어로 쓴다. */
const LANG_NAMES: Record<Lang, string> = { ko: '한국어', en: 'English' }

export function Intro(props: {
  hasRun: boolean
  revives: ReviveLimits
  revivesLeft: number | null
  onNew: () => void
  onResume: () => void
  onRecords: () => void
  onSettings: () => void
}) {
  const { theme, text } = useLook()
  const { colors } = theme
  return (
    <main className="screen intro">
      <h1>{text.title}</h1>
      <p className="muted">{text.tagline}</p>
      <Face who={STAGES.at(-1)!.pool[0]!} stand={{ cue: 'idle' }} />
      <SuitRow />
      <p className="muted story">{text.intro.story}</p>
      <div className="menu">
        {props.hasRun && (
          <Button surface={colors.primary} onClick={props.onResume}>
            {text.intro.resume}
          </Button>
        )}
        <Button surface={props.hasRun ? colors.panel : colors.primary} onClick={props.onNew}>
          {text.intro.newRun}
        </Button>
        <div className="pair">
          <Button surface={colors.panel} onClick={props.onRecords}>
            {text.intro.records}
          </Button>
          <Button surface={colors.panel} onClick={props.onSettings}>
            {text.common.settings}
          </Button>
        </div>
        <p className="muted">
          {props.revives.perRun === 0 ? text.intro.noRevives : text.intro.revivesLeft(props.revivesLeft, props.revives.perDay)}
        </p>
      </div>
    </main>
  )
}

/** 새 런의 테마와 난이도. 난이도를 누르면 바로 시작한다. */
export function NewRun(props: {
  themes: readonly Theme[]
  cleared: number
  hasRun: boolean
  onTheme: (theme: Theme) => void
  onPick: (level: number) => void
  onBack: () => void
}) {
  const { theme, text, lang } = useLook()
  const { colors } = theme
  const t = text.level
  const top = topLevel(props.cleared)
  return (
    <main className="screen levels">
      <Choice
        title={t.theme}
        values={props.themes.map(({ id }) => id)}
        chosen={theme.id}
        name={(id) => props.themes.find((it) => it.id === id)!.text[lang].name}
        onChoose={(id) => props.onTheme(props.themes.find((it) => it.id === id)!)}
      />
      <h2>{t.choose}</h2>
      <div className="menu">
        {props.hasRun && <p style={{ color: colors.danger }}>{t.replaceRun}</p>}
        {LEVELS.map((_, i) => {
          const level = i + 1
          const locked = level > top
          return (
            <Button key={level} className="row" surface={colors.panel} disabled={locked} onClick={() => props.onPick(level)}>
              <span className="big" style={locked ? undefined : { color: colors.accent }}>
                {level}
              </span>
              <span className="row-text">
                <span className="row-head">
                  <b>{t.names[i]}</b>
                  {level <= props.cleared && <span style={{ color: colors.bar.player }}>{t.cleared}</span>}
                </span>
                {locked ? (
                  <span>{t.lockedBy(level - 1)}</span>
                ) : (
                  <span className="muted">
                    {t.foeHp(STAGES.map((_, stage) => foeHpAt(level, stage)))}
                    <br />
                    {t.hints[i]}
                  </span>
                )}
              </span>
            </Button>
          )
        })}
        <Button surface={colors.panel} onClick={props.onBack}>
          {text.common.back}
        </Button>
      </div>
    </main>
  )
}

export function PickSkill(props: { run: Run; onPick: (skill: SkillId, drop?: SkillId) => void; onRest: () => void }) {
  const { theme, text } = useLook()
  const { run } = props
  const { colors } = theme
  /** 꽉 찼을 때 고른 새 스킬. 버릴 것을 고르면 바꾼다. */
  const [incoming, setIncoming] = useState<SkillId | null>(null)
  const isFirst = run.stage === 0
  const full = isFull(run)
  const hurt = run.hp < CONFIG.player.maxHp
  if (incoming) {
    return <SwapSkill run={run} incoming={incoming} onDrop={(drop) => props.onPick(incoming, drop)} onBack={() => setIncoming(null)} />
  }
  return (
    <main className="screen pick">
      {!isFirst && <p style={{ color: colors.bar.player }}>{text.pick.healed(run.hp)}</p>}
      <h2>{isFirst ? text.pick.first : full ? text.pick.swap : text.pick.more}</h2>
      {full && <p className="muted">{text.pick.full(CONFIG.run.maxSkills)}</p>}
      <div className="menu">
        {run.offer.map((skill) => (
          <Button key={skill} className="row" surface={colors.panel} onClick={() => (full ? setIncoming(skill) : props.onPick(skill))}>
            <SkillInfo skill={skill} />
          </Button>
        ))}
        {!isFirst && (
          // 체력이 가득하면 얻는 것이 없다. '다음' 버튼처럼 보이지 않게 한다.
          <Button surface={hurt ? colors.primary : colors.panel} onClick={props.onRest}>
            {hurt ? text.pick.rest(run.hp, hpAfterRest(run)) : text.pick.skip}
          </Button>
        )}
      </div>
    </main>
  )
}

/** 스킬이 꽉 찼을 때 버릴 스킬을 고른다. 고르기 전에는 아무것도 바뀌지 않는다. */
export function SwapSkill(props: {
  run: Run
  incoming: SkillId
  /** 거래소에서 살 때 낼 체력 */
  price?: number
  onDrop: (drop: SkillId) => void
  onBack: () => void
}) {
  const { theme, text } = useLook()
  const { colors } = theme
  const { run, incoming, price } = props
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  return (
    <main className="screen pick swap">
      <h2>{text.pick.dropTitle}</h2>
      <div className="menu">
        <div className="part">
          <p className="muted">{text.pick.incoming}</p>
          <div className="row incoming" style={{ borderColor: colors.accent }}>
            <SkillInfo skill={incoming} />
          </div>
          {price !== undefined && (
            <p style={{ color: colors.danger }}>{text.pick.price(price, run.hp - price)}</p>
          )}
        </div>
        <div className="part owned">
          <p className="muted">{text.pick.owned}</p>
          {run.skills.map((skill) => (
            <Button key={skill} className="row" surface={colors.panel} onClick={() => props.onDrop(skill)}>
              <SkillInfo skill={skill} note={skill === RARE_SKILL && run.survived ? text.pick.spent : undefined} />
            </Button>
          ))}
        </div>
        <Button surface={colors.primary} onClick={props.onBack}>
          {text.common.back}
        </Button>
      </div>
    </main>
  )
}

/** 전투 전에 상대를 소개한다. 성격은 얼굴과 문구로 짐작하게 하고 직접 알려 주지 않는다. */
export function Meet({ run, onFight }: { run: Run; onFight: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const who = currentFoe(run)
  const foe = text.opponents[who]
  return (
    <main className="screen meet">
      <p className="muted">
        {text.level.label} {run.level} · {text.meet.count(run.stage + 1, STAGES.length)}
      </p>
      <Face who={who} stand={{ cue: 'idle', close: true }} />
      <h2>{foe.name}</h2>
      <p style={{ color: colors.accent }}>{foe.title}</p>
      <p>{foe.intro}</p>
      <p className="muted">{text.meet.quote(foe.greet)}</p>
      <div className="menu">
        <p style={{ color: colors.danger }}>
          {text.resources.hp} {foeHpAt(run.level, run.stage)}
        </p>
        <Button surface={colors.primary} onClick={onFight}>
          {text.meet.fight}
        </Button>
      </div>
    </main>
  )
}

/** 처음 하는 사람에게 첫 전투 전에 한 번만 보여 준다. */
export function FirstGuide({ onFight }: { onFight: () => void }) {
  const { theme, text } = useLook()
  const t = text.settings
  return (
    <main className="screen first-guide">
      <h2>{t.howTo}</h2>
      <ol className="receipt">
        {t.howToLines(CONFIG.heat.maxBurn).map((line) => <li key={line}>{line}</li>)}
      </ol>
      <p className="muted">{t.howToMore}</p>
      <Button surface={theme.colors.primary} onClick={onFight}>
        {text.meet.fight}
      </Button>
    </main>
  )
}

/** 스킬 품목은 파는 스킬의 이름과 그림을 쓴다. */
function useItemView(run: Run) {
  const { theme, text } = useLook()
  return (item: ItemId) => {
    if (item === 'skill' || item === 'rareSkill') {
      const skill = skillOfItem(run, item)!
      return {
        name: text.skills[skill].name,
        tag: skill === RARE_SKILL ? text.pick.rare : isActive(skill) ? text.pick.cost(CONFIG.skills[skill].cost) : text.pick.auto,
        description: skillText(text, skill),
        art: skill as SkillId | GoodsId,
        color: theme.colors.skills[skill].base,
      }
    }
    const amount = { safeFirstAdd: 0, fullEnergy: CONFIG.exchange.fullEnergyStart }[item]
    return {
      name: text.items[item].name,
      tag: null,
      description: text.items[item].description(amount),
      art: item,
      color: theme.colors.items[item],
    }
  }
}

export function Exchange(props: { run: Run; onBuy: (item: ItemId, drop?: SkillId) => void; onLeave: () => void }) {
  const { theme, text } = useLook()
  const { run } = props
  const { colors } = theme
  const foe = currentFoe(run)
  const view = useItemView(run)
  /** 꽉 찼을 때 사려는 스킬 품목. 버릴 것을 고르면 산다. */
  const [buying, setBuying] = useState<ItemId | null>(null)
  if (buying) {
    return (
      <SwapSkill
        run={run}
        incoming={skillOfItem(run, buying)!}
        price={CONFIG.exchange.prices[buying]}
        onDrop={(drop) => {
          props.onBuy(buying, drop)
          setBuying(null)
        }}
        onBack={() => setBuying(null)}
      />
    )
  }
  return (
    <main className="screen exchange">
      {/* 산 뒤에도 문구가 바뀌지 않게 낸 체력을 더해 보여 준다. */}
      <p style={{ color: colors.bar.player }}>
        {text.pick.healed(run.bought.reduce((hp, item) => hp + CONFIG.exchange.prices[item], run.hp))}
      </p>
      <h2>{text.exchange.title}</h2>
      <section className="exchange-top">
        <div>
          <p>{text.exchange.myHp}</p>
          <p className="big" data-testid="my-hp" style={{ color: colors.bar.player }}>
            {run.hp}
          </p>
          <HpBar now={run.hp} max={CONFIG.player.maxHp} color={colors.bar.player} />
        </div>
        <div className="next-foe">
          <p>{text.exchange.nextFoe}</p>
          <p>{text.opponents[foe].name}</p>
          <p style={{ color: colors.danger }}>
            {text.resources.hp} {foeHpAt(run.level, run.stage)}
          </p>
        </div>
        <Face who={foe} />
      </section>
      <div className="menu">
        {itemsOnShelf(run).map((item) => {
          const v = view(item)
          const bought = run.bought.includes(item)
          return (
            <div key={item} className="goods" style={{ background: colors.panel.base, borderColor: v.color }}>
              <span className="icon">
                <ItemArt id={v.art} />
              </span>
              <span className="row-text">
                <span className="row-head">
                  <span>{v.name}</span>
                  {v.tag && <span style={{ color: v.color }}>{v.tag}</span>}
                </span>
                <span className="muted">{v.description}</span>
              </span>
              <Button
                className="price"
                surface={colors.price}
                disabled={!canBuy(run, item)}
                label={`${v.name} ${text.resources.hp} ${CONFIG.exchange.prices[item]}`}
                onClick={() => (isFull(run) && skillOfItem(run, item) ? setBuying(item) : props.onBuy(item))}
              >
                {bought ? (
                  text.exchange.bought
                ) : (
                  <>
                    <span>{text.exchange.price(CONFIG.exchange.prices[item])}</span>
                    <span>{text.resources.hp}</span>
                  </>
                )}
              </Button>
            </div>
          )
        })}
      </div>
      <div className="menu leave">
        <p className="muted">{text.exchange.rule(CONFIG.exchange.minHpAfter)}</p>
        <Button surface={colors.primary} onClick={props.onLeave}>
          {text.exchange.leave}
        </Button>
      </div>
    </main>
  )
}

export function Revive(props: {
  run: Run
  leftInRun: number | null
  leftToday: number | null
  allowed: boolean
  onYes: () => void
  onNo: () => void
}) {
  const { theme, text } = useLook()
  return (
    <main className="screen revive">
      <h2 style={{ color: theme.colors.danger }}>{text.revive.title}</h2>
      <Face who={currentFoe(props.run)} stand={{ cue: 'win' }} />
      <p className="muted">{text.meet.quote(text.opponents[currentFoe(props.run)].victory)}</p>
      <p>{text.revive.body(CONFIG.revive.hp)}</p>
      <p className="muted">{text.revive.left(props.leftInRun, props.leftToday)}</p>
      <div className="menu">
        <Button surface={theme.colors.primary} disabled={!props.allowed} onClick={props.onYes}>
          {text.revive.yes}
        </Button>
        <Button surface={theme.colors.panel} onClick={props.onNo}>
          {text.revive.no}
        </Button>
      </div>
    </main>
  )
}

export function Result(props: { run: Run; records: Records; onNext: () => void; onAgain: () => void; onHome: () => void }) {
  const { theme, text } = useLook()
  const { run } = props
  const { colors } = theme
  const t = text.result
  const canGoUp = run.won && run.level < MAX_LEVEL
  const { fewestRounds } = props.records.levels[run.level - 1]!
  const used = ACTIVE_SKILLS.filter((s) => run.skills.includes(s))
  return (
    <main className="screen result">
      {run.won && <Fireworks />}
      <h2 style={{ color: run.won ? colors.accent : colors.danger }}>{run.won ? t.won : t.lost}</h2>
      {run.won && <p>{run.level === MAX_LEVEL ? t.beatAll : t.beat(STAGES.length)}</p>}
      <Face who={currentFoe(run)} stand={{ cue: run.won ? 'fall' : 'win' }} />
      <p className="muted">{text.meet.quote(text.opponents[currentFoe(run)][run.won ? 'defeat' : 'victory'])}</p>
      <div className="receipt" style={{ background: colors.panel.base }}>
        <Fact label={text.level.label} value={`${run.level} ${text.level.names[run.level - 1]}`} />
        <Fact label={t.rounds} value={t.times(run.stats.rounds)} />
        {fewestRounds !== null && (
          <Fact label={t.fewest} value={run.won && run.stats.rounds === fewestRounds ? t.newBest : t.times(fewestRounds)} dim />
        )}
        <Fact label={t.skillUses} value={t.times(ACTIVE_SKILLS.reduce((n, s) => n + run.stats.uses[s], 0))} />
        {used.map((s) => (
          <Fact key={s} label={`- ${text.skills[s].name}`} value={t.times(run.stats.uses[s])} dim />
        ))}
        <Fact label={t.caught} value={t.times(run.stats.caught)} />
      </div>
      <div className="menu">
        {canGoUp && (
          <Button surface={colors.primary} onClick={props.onNext}>
            {t.next(run.level + 1)}
          </Button>
        )}
        <Button surface={canGoUp ? colors.panel : colors.primary} onClick={props.onAgain}>
          {t.again}
        </Button>
        <Button surface={colors.panel} onClick={props.onHome}>
          {t.home}
        </Button>
      </div>
    </main>
  )
}

export function RecordsScreen({ records, onBack }: { records: Records; onBack: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const t = text.records
  const met = OPPONENTS.filter((who) => records.foes[who].won + records.foes[who].lost > 0)
  const box = (title: string, children: ReactNode) => <Box title={title}>{children}</Box>
  return (
    <main className="screen settings records">
      <h2>{t.title}</h2>
      {box(
        t.levels,
        records.levels.map((r, i) => (
          <div key={i}>
            <Fact label={`${i + 1} ${text.level.names[i]}`} value={r.runs ? t.score(r.wins, r.runs) : t.none} dim={!r.runs} />
            {r.fewestRounds !== null && <Fact label={t.pureWins(r.pureWins)} value={t.fewestRounds(r.fewestRounds)} dim />}
          </div>
        )),
      )}
      {box(
        t.best,
        <>
          <Fact label={t.topDamage} value={records.topDamage ? `${records.topDamage}` : '-'} />
          <Fact label={t.topHand} value={records.topHand ? text.hands[records.topHand] : '-'} />
        </>,
      )}
      {box(
        t.foes(met.length, OPPONENTS.length),
        OPPONENTS.map((who) => {
          const { won, lost } = records.foes[who]
          return met.includes(who)
            ? <Fact key={who} label={text.opponents[who].name} value={t.foeScore(won, lost)} />
            : <Fact key={who} label={t.unknownFoe} value="-" dim />
        }),
      )}
      <Button surface={colors.primary} onClick={onBack}>
        {text.common.back}
      </Button>
    </main>
  )
}

function Fact({ label, value, dim }: { label: string; value: string; dim?: boolean }) {
  return (
    <p className={`line ${dim ? 'muted' : ''}`}>
      <span>{label}</span>
      <span>{value}</span>
    </p>
  )
}

export function SettingsScreen(props: {
  settings: Settings
  lang: Lang
  inRun: boolean
  onChange: (settings: Settings) => void
  revives: ReviveLimits
  onRevives: (revives: ReviveLimits) => void
  onReset: () => void
  onExport: () => void
  onImport: (data: SaveData) => void
  onBack: () => void
  onHome: () => void
  /** 설치 창을 열 수 있을 때만 */
  onInstall?: (() => void) | undefined
}) {
  const { theme, text } = useLook()
  const [asking, setAsking] = useState(false)
  /** 불러올지 묻는 중인 데이터. 읽을 수 없는 파일이면 그 까닭 */
  const [incoming, setIncoming] = useState<SaveData | 'bad' | 'newer' | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const { colors } = theme
  const t = text.settings
  return (
    <main className="screen settings">
      <div className="part controls">
        <h2>{t.title}</h2>
        <Choice
          title={t.language}
          values={LANGS}
          chosen={props.lang}
          name={(lang) => LANG_NAMES[lang]}
          onChoose={(lang) => props.onChange({ ...props.settings, lang })}
        />
        <Choice
          title={t.speed}
          values={SPEEDS}
          chosen={props.settings.speed}
          name={(speed) => t.speeds[speed]}
          onChoose={(speed) => props.onChange({ ...props.settings, speed })}
        />
        <Choice
          title={t.frameRate}
          values={FRAME_RATES}
          chosen={props.settings.frameRate}
          name={t.frameRates}
          onChoose={(frameRate) => props.onChange({ ...props.settings, frameRate })}
        />
        <Choice
          title={t.sound}
          values={['on', 'off']}
          chosen={props.settings.sound ? 'on' : 'off'}
          name={(v) => t[v]}
          onChoose={(v) => props.onChange({ ...props.settings, sound: v === 'on' })}
        />
        {(['perRun', 'perDay'] as const).map((limit) => (
          <Choice
            key={limit}
            title={t.revives[limit]}
            values={CONFIG.revive.choices[limit]}
            chosen={props.revives[limit]}
            name={t.reviveCount}
            onChoose={(n) => props.onRevives({ ...props.revives, [limit]: n })}
          />
        ))}
        <Button surface={colors.primary} onClick={props.onBack}>
          {text.common.back}
        </Button>
        {props.inRun && (
          <Button surface={colors.panel} onClick={props.onHome}>
            {t.home}
          </Button>
        )}
      </div>
      <div className="part">
        <Guide text={text} />
        <Box title={t.install}>
          {t.installLines.map((line) => <p key={line}>{line}</p>)}
        </Box>
        {props.onInstall && (
          <Button surface={colors.panel} onClick={props.onInstall}>
            {text.system.install}
          </Button>
        )}
        <Button surface={colors.panel} onClick={props.onExport}>
          {t.exportSave}
        </Button>
        <input
          ref={file}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={async ({ target }) => {
            const chosen = target.files?.[0]
            target.value = '' // 같은 파일을 다시 골라도 바뀐 것으로 친다.
            if (!chosen) return
            const saved = await chosen.text().catch(() => '')
            setIncoming(readSave(saved) ?? (isNewer(saved) ? 'newer' : 'bad'))
          }}
        />
        {typeof incoming === 'string' && (
          <p role="alert" style={{ color: colors.danger }}>{incoming === 'bad' ? t.importBad : t.importNewer}</p>
        )}
        {incoming && typeof incoming !== 'string' ? (
          <>
            <p role="alert">{t.importAsk}</p>
            <Button surface={colors.price} onClick={() => props.onImport(incoming)}>
              {t.importYes}
            </Button>
            <Button surface={colors.panel} onClick={() => setIncoming(null)}>
              {text.common.cancel}
            </Button>
          </>
        ) : (
          <Button surface={colors.panel} onClick={() => file.current?.click()}>
            {t.importSave}
          </Button>
        )}
        {asking ? (
          <>
            <p role="alert">{t.resetAsk}</p>
            <Button surface={colors.price} onClick={props.onReset}>
              {t.resetYes}
            </Button>
            <Button surface={colors.panel} onClick={() => setAsking(false)}>
              {text.common.cancel}
            </Button>
          </>
        ) : (
          <Button surface={colors.panel} onClick={() => setAsking(true)}>
            {t.reset}
          </Button>
        )}
      </div>
    </main>
  )
}

function Choice<T extends string | number | null>(props: {
  title: string
  values: readonly T[]
  chosen: T
  name: (value: T) => string
  onChoose: (value: T) => void
}) {
  const { colors } = useLook().theme
  return (
    <section>
      <p className="muted">{props.title}</p>
      <div className="choice">
        {props.values.map((v) => (
          <Button
            key={String(v)}
            surface={v === props.chosen ? colors.skills.addCard : colors.panel}
            pressed={v === props.chosen}
            onClick={() => props.onChoose(v)}
          >
            {props.name(v)}
          </Button>
        ))}
      </div>
    </section>
  )
}

function Box({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useLook().theme
  return (
    <section>
      <h3 style={{ color: colors.accent }}>{title}</h3>
      <div className="receipt" style={{ background: colors.panel.base }}>
        {children}
      </div>
    </section>
  )
}

function Guide({ text }: { text: Strings }) {
  const t = text.settings
  const box = (title: string, children: ReactNode) => <Box title={title}>{children}</Box>
  return (
    <>
      {box(t.howTo, t.howToLines(CONFIG.heat.maxBurn).map((line) => <p key={line}>{line}</p>))}
      {box(
        t.handGuide,
        [...CATEGORIES].reverse().map((c) => <Fact key={c} label={text.hands[c]} value={`${CONFIG.handPower[c]}`} />),
      )}
      {box(
        t.suitGuide,
        <>
          {SUITS.map((suit) => (
            <div className="suit-guide" key={suit}>
              <SuitArt suit={suit} />
              <p>
                {text.suits[suit].name}
                <br />
                <span className="muted">{suitEffectText(text, suit)}</span>
              </p>
            </div>
          ))}
          <p className="muted">{t.suitRule}</p>
        </>,
      )}
    </>
  )
}
