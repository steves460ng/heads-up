/** 전투를 뺀 나머지 화면 */
import { useState, type ReactNode } from 'react'
import { SUITS } from '../core/cards.ts'
import {
  ACTIVE_SKILLS, CONFIG, isActive, RARE_SKILL, SPEEDS, STAGES, type ItemId, type SkillId,
} from '../core/config.ts'
import { CATEGORIES } from '../core/hand.ts'
import { canBuy, currentFoe, itemsOnShelf, skillOfItem, type Run } from '../core/run.ts'
import { LANGS, type Lang, type Settings } from '../core/save.ts'
import type { Strings } from '../themes/types.ts'
import { Button, Face, HpBar, Pixels, skillText, Stripes, suitEffectText, SuitRow } from './parts.tsx'
import { useLook } from './theme.tsx'

/** 언어 이름은 어느 언어로 보고 있든 그 언어로 쓴다. */
const LANG_NAMES: Record<Lang, string> = { ko: '한국어', en: 'English' }

export function Intro(props: {
  hasRun: boolean
  revivesLeft: number
  onNew: () => void
  onResume: () => void
  onSettings: () => void
}) {
  const { theme, text } = useLook()
  const [asking, setAsking] = useState(false)
  const { colors } = theme
  return (
    <main className="screen intro">
      <Stripes />
      <h1>{text.title}</h1>
      <p className="muted">{text.tagline}</p>
      <div className="intro-faces">
        {STAGES.map(({ pool }) => (
          <Face key={pool[0]} who={pool[0]!} mood="idle" />
        ))}
      </div>
      <SuitRow />
      <p className="muted story">{text.intro.story}</p>
      <div className="menu">
        {asking ? (
          <>
            <p role="alert">{text.intro.replaceRun}</p>
            <Button surface={colors.price} onClick={props.onNew}>
              {text.intro.replaceYes}
            </Button>
            <Button surface={colors.panel} onClick={() => setAsking(false)}>
              {text.common.cancel}
            </Button>
          </>
        ) : (
          <>
            {props.hasRun && (
              <Button surface={colors.primary} onClick={props.onResume}>
                {text.intro.resume}
              </Button>
            )}
            <Button
              surface={props.hasRun ? colors.panel : colors.primary}
              onClick={() => (props.hasRun ? setAsking(true) : props.onNew())}
            >
              {text.intro.newRun}
            </Button>
            <Button surface={colors.panel} onClick={props.onSettings}>
              {text.common.settings}
            </Button>
            <p className="muted">{text.intro.revivesLeft(props.revivesLeft, CONFIG.revive.perDay)}</p>
          </>
        )}
      </div>
    </main>
  )
}

export function PickSkill({ run, onPick }: { run: Run; onPick: (skill: SkillId) => void }) {
  const { theme, text } = useLook()
  const { colors, art } = theme
  const isFirst = run.stage === 0
  return (
    <main className="screen pick">
      <Stripes />
      {!isFirst && <p style={{ color: colors.bar.player }}>{text.pick.healed(run.hp)}</p>}
      <h2>{isFirst ? text.pick.first : text.pick.more}</h2>
      <div className="menu">
        {run.offer.map((skill) => (
          <Button key={skill} className="row" surface={colors.panel} onClick={() => onPick(skill)}>
            <span className="icon">
              <Pixels pix={art.skills[skill]} />
            </span>
            <span className="row-text">
              <span className="row-head">
                <b style={{ color: colors.skills[skill].base }}>{text.skills[skill].name}</b>
                <span>{isActive(skill) ? text.pick.cost(CONFIG.skills[skill].cost) : text.pick.auto}</span>
              </span>
              <span className="muted">{skillText(text, skill)}</span>
            </span>
          </Button>
        ))}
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
      <Stripes />
      <p className="muted">{text.meet.count(run.stage + 1, STAGES.length)}</p>
      <Face who={who} mood="idle" scale={2} />
      <h2>{foe.name}</h2>
      <p style={{ color: colors.accent }}>{foe.title}</p>
      <p>{foe.intro}</p>
      <p className="muted">{text.meet.quote(foe.greet)}</p>
      <div className="menu">
        <p style={{ color: colors.danger }}>
          {text.resources.hp} {STAGES[run.stage]!.hp}
        </p>
        <Button surface={colors.primary} onClick={onFight}>
          {text.meet.fight}
        </Button>
      </div>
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
        pix: theme.art.skills[skill],
        color: theme.colors.skills[skill].base,
      }
    }
    const amount = { safeFirstAdd: 0, fullEnergy: CONFIG.exchange.fullEnergyStart }[item]
    return {
      name: text.items[item].name,
      tag: null,
      description: text.items[item].description(amount),
      pix: theme.art.items[item],
      color: theme.colors.items[item],
    }
  }
}

export function Exchange(props: { run: Run; onBuy: (item: ItemId) => void; onLeave: () => void }) {
  const { theme, text } = useLook()
  const { run } = props
  const { colors } = theme
  const foe = currentFoe(run)
  const view = useItemView(run)
  return (
    <main className="screen exchange">
      <Stripes />
      <h2>{text.exchange.title}</h2>
      <section className="exchange-top">
        <div>
          <p>{text.exchange.myHp}</p>
          <p className="big" data-testid="my-hp" style={{ color: colors.bar.player }}>
            {run.hp}
          </p>
          <HpBar now={run.hp} max={CONFIG.player.maxHp} dots={68} color={colors.bar.player} />
        </div>
        <div className="next-foe">
          <p>{text.exchange.nextFoe}</p>
          <p>{text.opponents[foe].name}</p>
          <p style={{ color: colors.danger }}>
            {text.resources.hp} {STAGES[run.stage]!.hp}
          </p>
        </div>
        <Face who={foe} mood="idle" />
      </section>
      <div className="menu">
        {itemsOnShelf(run).map((item) => {
          const v = view(item)
          const bought = run.bought.includes(item)
          return (
            <div key={item} className="goods" style={{ background: colors.panel.base, borderColor: v.color }}>
              <span className="icon">
                <Pixels pix={v.pix} />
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
                onClick={() => props.onBuy(item)}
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
        <p className="muted">{text.exchange.rule(CONFIG.exchange.minHpAfter)}</p>
        <Button surface={colors.primary} onClick={props.onLeave}>
          {text.exchange.leave}
        </Button>
      </div>
    </main>
  )
}

export function Revive(props: { run: Run; left: number; onYes: () => void; onNo: () => void }) {
  const { theme, text } = useLook()
  return (
    <main className="screen revive">
      <h2 style={{ color: theme.colors.danger }}>{text.revive.title}</h2>
      <Face who={currentFoe(props.run)} mood="idle" />
      <p className="muted">{text.meet.quote(text.opponents[currentFoe(props.run)].victory)}</p>
      <p>{text.revive.body(CONFIG.revive.hp)}</p>
      <p className="muted">{text.revive.left(props.left, CONFIG.revive.perRun)}</p>
      <div className="menu">
        <Button surface={theme.colors.primary} disabled={props.left === 0} onClick={props.onYes}>
          {text.revive.yes}
        </Button>
        <Button surface={theme.colors.panel} onClick={props.onNo}>
          {text.revive.no}
        </Button>
      </div>
    </main>
  )
}

export function Result(props: { run: Run; onAgain: () => void; onHome: () => void }) {
  const { theme, text } = useLook()
  const { run } = props
  const { colors } = theme
  const t = text.result
  const used = ACTIVE_SKILLS.filter((s) => run.skills.includes(s))
  return (
    <main className="screen result">
      <Stripes />
      <h2 style={{ color: run.won ? colors.accent : colors.danger }}>{run.won ? t.won : t.lost}</h2>
      <Face who={currentFoe(run)} mood={run.won ? 'hit' : 'idle'} />
      <p className="muted">{text.meet.quote(text.opponents[currentFoe(run)][run.won ? 'defeat' : 'victory'])}</p>
      <div className="receipt" style={{ background: colors.panel.base }}>
        <Fact label={t.rounds} value={t.times(run.stats.rounds)} />
        <Fact label={t.skillUses} value={t.times(ACTIVE_SKILLS.reduce((n, s) => n + run.stats.uses[s], 0))} />
        {used.map((s) => (
          <Fact key={s} label={`- ${text.skills[s].name}`} value={t.times(run.stats.uses[s])} dim />
        ))}
        <Fact label={t.caught} value={t.times(run.stats.caught)} />
      </div>
      <div className="menu">
        <Button surface={colors.primary} onClick={props.onAgain}>
          {t.again}
        </Button>
        <Button surface={colors.panel} onClick={props.onHome}>
          {t.home}
        </Button>
      </div>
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
  onReset: () => void
  onBack: () => void
  onHome: () => void
}) {
  const { theme, text } = useLook()
  const [asking, setAsking] = useState(false)
  const { colors } = theme
  const t = text.settings
  return (
    <main className="screen settings">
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
      <Button surface={colors.primary} onClick={props.onBack}>
        {text.common.back}
      </Button>
      {props.inRun && (
        <Button surface={colors.panel} onClick={props.onHome}>
          {t.home}
        </Button>
      )}
      <Guide text={text} />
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
    </main>
  )
}

function Choice<T extends string>(props: {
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
            key={v}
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

function Guide({ text }: { text: Strings }) {
  const { theme } = useLook()
  const { colors } = theme
  const t = text.settings
  const box = (title: string, children: ReactNode) => (
    <section>
      <h3 style={{ color: colors.accent }}>{title}</h3>
      <div className="receipt" style={{ background: colors.panel.base }}>
        {children}
      </div>
    </section>
  )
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
              <Pixels pix={theme.art.suits[suit]} />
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
