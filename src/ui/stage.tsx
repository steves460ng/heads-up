/**
 * 3D 무대를 화면과 잇는다. 캔버스는 테마마다 하나만 두고 화면이 바뀌어도 계속 쓴다.
 * 화면은 인물이 설 자리에 Stand를 놓기만 한다. three.js는 처음 필요할 때 불러온다.
 * 3D를 쓸 수 없으면 그 자리에 초상이 걸리고 게임은 그대로 된다.
 */
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { OpponentId } from '../core/config.ts'
import type { Stage } from '../stage/stage.ts'
import type { Cue } from '../stage/types.ts'
import { useLook } from './theme.tsx'

export interface Standing {
  cue: Cue
  /** 바뀌면 같은 몸짓이라도 처음부터 다시 한다 */
  beat?: string
  /** 상대의 투지 */
  heat?: number
  /** 이 장면에서 새로 태운 투지 */
  burn?: { by: 'me' | 'foe'; n: number } | undefined
  /** 가까이 당겨 보여 준다 */
  close?: boolean
}
interface Placed extends Standing {
  who: OpponentId
}

/** 화면이 바라는 장면을 무대에 옮긴다. 무대가 아직 없으면 준비되는 대로 옮긴다. */
class Director {
  private stage: Stage | null = null
  private now: { el: HTMLElement; scene: Placed } | null = null
  private next: OpponentId | null = null
  private pace = 1
  private rate: number | null = null
  /** 인물이 무대에 서 있는지, 그래픽 연결이 끊겼는지 */
  private there: OpponentId | null = null
  private lost = false
  private watch: ResizeObserver
  private readonly canvas: HTMLCanvasElement
  /** 무대에 나온 인물. null이면 아직 */
  private readonly onCast: (who: OpponentId | null) => void

  constructor(canvas: HTMLCanvasElement, onCast: (who: OpponentId | null) => void) {
    this.canvas = canvas
    this.onCast = onCast
    this.watch = new ResizeObserver(() => this.frame())
    this.watch.observe(canvas)
    canvas.addEventListener('webglcontextlost', this.onLost)
    canvas.addEventListener('webglcontextrestored', this.onBack)
  }
  /** 끊긴 동안에는 초상을 보여 주고, 돌아오면 three.js가 다시 그린 인물로 바꾼다. */
  private onLost = () => {
    this.lost = true
    this.onCast(null)
  }
  private onBack = () => {
    this.lost = false
    this.onCast(this.there)
  }
  open(stage: Stage) {
    this.stage = stage
    stage.pace(this.pace)
    stage.frameRate(this.rate)
    stage.awake(this.now !== null)
    this.frame()
    if (this.now) this.call(this.now.scene)
    if (this.next) stage.prepare(this.next)
  }
  close() {
    // 무대를 치우면서 일부러 끊는 것은 알리지 않는다.
    this.canvas.removeEventListener('webglcontextlost', this.onLost)
    this.canvas.removeEventListener('webglcontextrestored', this.onBack)
    this.watch.disconnect()
    this.stage?.dispose()
    this.stage = null
  }
  setPace(pace: number) {
    this.pace = pace
    this.stage?.pace(pace)
  }
  setRate(rate: number | null) {
    this.rate = rate
    this.stage?.frameRate(rate)
  }
  prepare(who: OpponentId | null) {
    this.next = who
    if (who) this.stage?.prepare(who)
  }
  place(el: HTMLElement, scene: Placed) {
    const old = this.now
    this.now = { el, scene }
    if (old?.el !== el) {
      if (old) this.watch.unobserve(old.el)
      this.watch.observe(el)
      this.stage?.awake(true)
    }
    this.frame()
    if (!this.stage) return
    if (old?.scene.who !== scene.who) return this.call(scene)
    if (old.scene.cue !== scene.cue || old.scene.beat !== scene.beat) this.act(scene)
    else this.stage.heat(scene.heat ?? 0)
  }
  leave(el: HTMLElement) {
    if (this.now?.el !== el) return
    this.watch.unobserve(el)
    this.now = null
    this.stage?.awake(false)
  }
  private call(scene: Placed) {
    this.there = null
    this.onCast(null)
    this.stage?.cast(scene.who).then((there) => {
      if (!there || !this.now || this.now.scene.who !== scene.who) return
      this.act(this.now.scene)
      this.there = scene.who
      if (!this.lost) this.onCast(scene.who)
    }, (e: unknown) => console.warn('인물을 빚지 못해 초상을 보여 준다', e))
  }
  private act({ cue, heat = 0, burn }: Placed) {
    this.stage?.play(cue)
    this.stage?.heat(heat)
    if (burn) this.stage?.burn(burn.by, burn.n)
  }
  private frame() {
    if (!this.now || !this.stage) return
    const outer = this.canvas.getBoundingClientRect(), spot = this.now.el.getBoundingClientRect()
    const side = outer.width ? (spot.left + spot.width / 2 - outer.left) / outer.width - 0.5 : 0
    this.stage.frame({ top: spot.top - outer.top, bottom: spot.bottom - outer.top, side, close: this.now.scene.close ?? false })
  }
}

interface Hall {
  /** 그릴 자리와 장면. 자리를 비우면 null */
  place: (el: HTMLElement, scene: Placed | null) => void
  cast: OpponentId | null
}
const HallContext = createContext<Hall | null>(null)

/** next는 곧 만날 상대. 미리 빚어 둔다 */
export function StageHost({ pace, frameRate, next, children }: {
  pace: number
  frameRate: number | null
  next: OpponentId | null
  children: ReactNode
}) {
  const { id, painted } = useLook().theme
  const canvas = useRef<HTMLCanvasElement>(null)
  const director = useRef<Director | null>(null)
  const waiting = useRef<[HTMLElement, Placed] | null>(null)
  const [cast, setCast] = useState<OpponentId | null>(null)
  /** 지금 무대가 필요한 인물. 배경을 고르는 데 쓴다 */
  const [shown, setShown] = useState<OpponentId | null>(null)

  useEffect(() => {
    const here = new Director(canvas.current!, setCast)
    director.current = here
    if (waiting.current) here.place(...waiting.current)
    let gone = false, shut = () => {}
    const start = async () => {
      const [{ createStage }, { kit, close }] = await Promise.all([import('../stage/stage.ts'), painted.openStage()])
      if (gone) return close()
      shut = close
      here.open(createStage(canvas.current!, kit))
    }
    start().catch((e: unknown) => console.warn('3D 무대를 열지 못해 초상을 보여 준다', e))
    return () => {
      gone = true
      here.close()
      shut()
      director.current = null
      setCast(null)
    }
  }, [painted])
  useEffect(() => director.current?.setPace(pace), [pace, painted])
  useEffect(() => director.current?.setRate(frameRate), [frameRate, painted])
  useEffect(() => director.current?.prepare(next), [next, painted])

  const [hall] = useState(() => (el: HTMLElement, scene: Placed | null) => {
    if (scene) {
      waiting.current = [el, scene]
      director.current?.place(el, scene)
      setShown(scene.who)
    } else if (waiting.current?.[0] === el) {
      waiting.current = null
      director.current?.leave(el)
      setShown(null)
    }
  })
  return (
    <HallContext value={{ place: hall, cast }}>
      <div className={`stage ${shown ? 'on' : ''}`} style={shown ? { backgroundImage: `url(${painted.backdrop(shown)})` } : undefined} aria-hidden="true">
        {/* 닫은 캔버스에는 무대를 다시 열 수 없어서 테마마다 새로 만든다 */}
        <canvas key={id} ref={canvas} className={cast && cast === shown ? 'ready' : ''} />
      </div>
      {children}
    </HallContext>
  )
}

/** 인물이 설 자리. 크기는 화면의 CSS가 정하고, 카메라가 여기에 맞춘다. */
export function Stand({ who, cue, beat, heat = 0, burn, close = false }: Placed) {
  const { painted } = useLook().theme
  const hall = useContext(HallContext)
  const spot = useRef<HTMLDivElement>(null)
  const { by, n } = burn ?? { by: 'me', n: 0 }
  const place = hall?.place
  useEffect(() => {
    place?.(spot.current!, { who, cue, beat, heat, burn: { by: by as 'me' | 'foe', n }, close })
  }, [place, who, cue, beat, heat, by, n, close])
  useEffect(() => {
    const el = spot.current!
    return () => place?.(el, null)
  }, [place])
  return (
    <div ref={spot} className="stand" style={{ '--foe': painted.flame[who] } as CSSProperties}>
      {hall?.cast !== who && <img src={painted.portrait(who)} alt="" />}
    </div>
  )
}
