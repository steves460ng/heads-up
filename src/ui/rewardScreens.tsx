/** 이긴 뒤의 보상 화면: 스킬 고르기, 스킬 바꾸기, 거래소 */
import { useEffect, useState } from 'react'
import { CONFIG, getFoeHp, RARE_SKILL, type ItemId, type SkillId } from '../core/config.ts'
import {
  canBuy,
  getCurrentFoe,
  getHpAfterRest,
  getSkillOfItem,
  isFull,
  listItemsOnShelf,
  type Run,
} from '../core/run.ts'
import type { GoodsId, Strings, Theme } from '../themes/types.ts'
import { Button, Face, getSkillTag, getSkillText, HpBar, ItemArt, SkillInfo } from './parts.tsx'
import { useLook } from './theme.tsx'

/** 스킬 하나를 고르거나 쉰다. 꽉 찼으면 버릴 스킬을 이어서 고른다 */
export function PickSkill(props: { run: Run; onPick: (skill: SkillId, drop?: SkillId) => void; onRest: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const { run, onPick } = props
  /** 꽉 찼을 때 고른 새 스킬. 버릴 것을 고르면 바꾼다. */
  const [incoming, setIncoming] = useState<SkillId | null>(null)
  if (incoming) {
    const swap = (drop: SkillId) => onPick(incoming, drop)
    return <SwapSkill run={run} incoming={incoming} onDrop={swap} onBack={() => setIncoming(null)} />
  }

  const isFirst = run.stage === 0
  const hasNoRoom = isFull(run)
  const getTitle = () => {
    if (isFirst) return text.pick.first
    return hasNoRoom ? text.pick.swap : text.pick.more
  }
  return (
    <main className="screen pick">
      {!isFirst && <p style={{ color: colors.bar.player }}>{text.pick.healed(run.hp)}</p>}
      <h2>{getTitle()}</h2>
      {hasNoRoom && <p className="muted">{text.pick.full(CONFIG.run.maxSkills)}</p>}
      <div className="menu">
        {run.offer.map((skill) => (
          <Button
            key={skill}
            className="row"
            surface={colors.panel}
            onClick={() => (hasNoRoom ? setIncoming(skill) : onPick(skill))}
          >
            <SkillInfo skill={skill} />
          </Button>
        ))}
        {!isFirst && <RestButton run={run} onRest={props.onRest} />}
      </div>
    </main>
  )
}

/** 스킬 대신 쉬기. 체력이 가득하면 얻는 것이 없으므로 '다음' 버튼처럼 보이지 않게 한다. */
function RestButton({ run, onRest }: { run: Run; onRest: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const isHurt = run.hp < CONFIG.player.maxHp
  return (
    <Button surface={isHurt ? colors.primary : colors.panel} onClick={onRest}>
      {isHurt ? text.pick.rest(run.hp, getHpAfterRest(run)) : text.pick.skip}
    </Button>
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
          {price !== undefined && <p style={{ color: colors.danger }}>{text.pick.price(price, run.hp - price)}</p>}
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

/** 체력을 내고 물건을 사는 거래소 */
export function Exchange(props: { run: Run; onBuy: (item: ItemId, drop?: SkillId) => void; onLeave: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const { run, onBuy } = props
  const { prices, minHpAfter } = CONFIG.exchange
  /** 꽉 찼을 때 사려는 스킬 품목. 버릴 것을 고르면 산다. */
  const [buying, setBuying] = useState<ItemId | null>(null)
  if (buying) {
    const swap = (drop: SkillId) => {
      onBuy(buying, drop)
      setBuying(null)
    }
    const incoming = getSkillOfItem(run, buying)!
    const goBack = () => setBuying(null)
    return <SwapSkill run={run} incoming={incoming} price={prices[buying]} onDrop={swap} onBack={goBack} />
  }

  // 산 뒤에도 문구가 바뀌지 않게 낸 체력을 더해 보여 준다.
  const hpOnArrival = run.bought.reduce((hp, item) => hp + prices[item], run.hp)
  return (
    <main className="screen exchange">
      <p style={{ color: colors.bar.player }}>{text.pick.healed(hpOnArrival)}</p>
      <h2>{text.exchange.title}</h2>
      <ExchangeTop run={run} />
      <div className="menu">
        {listItemsOnShelf(run).map((item) => {
          const needsSwap = isFull(run) && getSkillOfItem(run, item) !== null
          const buy = () => (needsSwap ? setBuying(item) : onBuy(item))
          return <Goods key={item} run={run} item={item} onBuy={buy} />
        })}
      </div>
      <div className="menu leave">
        <p className="muted">{text.exchange.rule(minHpAfter)}</p>
        <Button surface={colors.primary} onClick={props.onLeave}>
          {text.exchange.leave}
        </Button>
      </div>
    </main>
  )
}

/** 거래소 위쪽: 낼 수 있는 체력과 다음 상대 */
function ExchangeTop({ run }: { run: Run }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const foe = getCurrentFoe(run)
  return (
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
          {text.resources.hp} {getFoeHp(run.level, run.stage)}
        </p>
      </div>
      <Face who={foe} />
    </section>
  )
}

interface GoodsView {
  name: string
  /** 이름 옆에 붙이는 말 */
  tag: string | null
  description: string
  art: SkillId | GoodsId
  color: string
}
/** 품목을 보여 주는 데 필요한 것. 스킬 품목은 파는 스킬의 이름과 그림을 쓴다. */
function makeGoodsView(run: Run, item: ItemId, text: Strings, colors: Theme['colors']): GoodsView {
  if (item === 'skill' || item === 'rareSkill') {
    const skill = getSkillOfItem(run, item)!
    return {
      name: text.skills[skill].name,
      tag: getSkillTag(text, skill),
      description: getSkillText(text, skill),
      art: skill,
      color: colors.skills[skill].base,
    }
  }
  const amounts: Record<GoodsId, number> = { safeFirstAdd: 0, fullEnergy: CONFIG.exchange.fullEnergyStart }
  const { name, description } = text.items[item]
  return { name, tag: null, description: description(amounts[item]), art: item, color: colors.items[item] }
}

/** 품목 하나와 사는 버튼 */
function Goods({ run, item, onBuy }: { run: Run; item: ItemId; onBuy: () => void }) {
  const { theme, text } = useLook()
  const { colors } = theme
  const { name, tag, description, art, color } = makeGoodsView(run, item, text, colors)
  const price = CONFIG.exchange.prices[item]
  return (
    <div className="goods" style={{ background: colors.panel.base, borderColor: color }}>
      <span className="icon">
        <ItemArt id={art} />
      </span>
      <span className="row-text">
        <span className="row-head">
          <span>{name}</span>
          {tag && <span style={{ color }}>{tag}</span>}
        </span>
        <span className="muted">{description}</span>
      </span>
      <Button
        className="price"
        surface={colors.price}
        disabled={!canBuy(run, item)}
        label={`${name} ${text.resources.hp} ${price}`}
        onClick={onBuy}
      >
        {run.bought.includes(item) ? (
          text.exchange.bought
        ) : (
          <>
            <span>{text.exchange.price(price)}</span>
            <span>{text.resources.hp}</span>
          </>
        )}
      </Button>
    </div>
  )
}
