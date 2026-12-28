/**
 * 3D 무대를 화면과 잇는다. 캔버스는 테마마다 하나만 두고 화면이 바뀌어도 계속 쓴다.
 * 화면은 인물이 설 자리에 Stand를 놓기만 한다. three.js는 처음 필요할 때 불러온다.
 * 3D를 쓸 수 없으면 그 자리에 초상이 걸리고 게임은 그대로 된다.
 */
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react'
import type { OpponentId } from '../core/config.ts'
import type { Painted } from '../themes/types.ts'
import { Director, type StandingFoe } from './director.ts'
import { useLook } from './theme.tsx'

/** 그릴 자리와 장면을 알린다. 자리를 비우면 장면이 null이다 */
type PlaceFoe = (element: HTMLElement, scene: StandingFoe | null) => void
interface StageAccess {
  placeFoe: PlaceFoe
  /** 무대에 나온 인물 */
  castFoe: OpponentId | null
}
const StageContext = createContext<StageAccess | null>(null)

/** 무대를 불러와 연다. 돌려준 함수를 부르면 닫는다 */
function openStage(director: Director, canvas: HTMLCanvasElement, painted: Painted): () => void {
  let isClosed = false
  let closeWorkshop = () => {}

  const load = async () => {
    const [{ Stage }, { kit, close }] = await Promise.all([import('../stage/stage.ts'), painted.openStage()])
    if (isClosed) {
      close()
      return
    }
    closeWorkshop = close
    director.openStage(new Stage(canvas, kit))
  }
  load().catch((error: unknown) => console.warn('3D 무대를 열지 못해 초상을 보여 준다', error))

  return () => {
    isClosed = true
    director.closeStage()
    closeWorkshop()
  }
}

/** 테마마다 무대를 새로 열고, 화면이 바라는 장면을 전한다 */
function useDirector(canvas: RefObject<HTMLCanvasElement | null>, painted: Painted) {
  const director = useRef<Director | null>(null)
  /** 무대가 다시 열려도 이어서 세울 장면 */
  const waiting = useRef<[HTMLElement, StandingFoe] | null>(null)
  const [castFoe, setCastFoe] = useState<OpponentId | null>(null)
  /** 지금 무대가 필요한 인물. 배경을 고르는 데 쓴다 */
  const [shownFoe, setShownFoe] = useState<OpponentId | null>(null)

  useEffect(() => {
    const newDirector = new Director(canvas.current!, setCastFoe)
    director.current = newDirector
    if (waiting.current) newDirector.placeFoe(...waiting.current)
    const closeStage = openStage(newDirector, canvas.current!, painted)
    return () => {
      closeStage()
      director.current = null
      setCastFoe(null)
    }
  }, [canvas, painted])

  // 자리마다의 effect가 다시 돌지 않게 함수를 한 번만 만든다.
  const [placeFoe] = useState(() => (element: HTMLElement, scene: StandingFoe | null) => {
    if (scene) {
      waiting.current = [element, scene]
      director.current?.placeFoe(element, scene)
      setShownFoe(scene.who)
      return
    }
    if (waiting.current?.[0] !== element) return
    waiting.current = null
    director.current?.leaveElement(element)
    setShownFoe(null)
  })
  return { director, castFoe, shownFoe, placeFoe }
}

/** 모든 화면의 뒤에 까는 무대. nextFoe는 곧 만날 상대로, 미리 빚어 둔다 */
export function StageHost(props: {
  pace: number
  frameRate: number | null
  nextFoe: OpponentId | null
  children: ReactNode
}) {
  const { pace, frameRate, nextFoe, children } = props
  const { id, painted } = useLook().theme
  const canvas = useRef<HTMLCanvasElement>(null)
  const { director, castFoe, shownFoe, placeFoe } = useDirector(canvas, painted)
  useEffect(() => director.current?.setPace(pace), [director, pace, painted])
  useEffect(() => director.current?.setFrameRate(frameRate), [director, frameRate, painted])
  useEffect(() => director.current?.prepareFoe(nextFoe), [director, nextFoe, painted])

  const isReady = castFoe !== null && castFoe === shownFoe
  const backdropStyle = shownFoe ? { backgroundImage: `url(${painted.backdrop(shownFoe)})` } : undefined
  return (
    <StageContext value={{ placeFoe, castFoe }}>
      <div className={`stage ${shownFoe ? 'on' : ''}`} style={backdropStyle} aria-hidden="true">
        {/* 닫은 캔버스에는 무대를 다시 열 수 없어서 테마마다 새로 만든다 */}
        <canvas key={id} ref={canvas} className={isReady ? 'ready' : ''} />
      </div>
      {children}
    </StageContext>
  )
}

/** 인물이 설 자리. 크기는 화면의 CSS가 정하고, 카메라가 여기에 맞춘다. */
export function Stand({ who, cue, beat, heat = 0, burn, close = false }: StandingFoe) {
  const { painted } = useLook().theme
  const stage = useContext(StageContext)
  const spot = useRef<HTMLDivElement>(null)
  // 객체를 그대로 넘기면 그릴 때마다 달라져 effect가 다시 돌므로 값으로 풀어 견준다.
  const burnedBy = burn?.by ?? 'me'
  const burnCount = burn?.count ?? 0
  const placeFoe = stage?.placeFoe

  useEffect(() => {
    placeFoe?.(spot.current!, { who, cue, beat, heat, burn: { by: burnedBy, count: burnCount }, close })
  }, [placeFoe, who, cue, beat, heat, burnedBy, burnCount, close])
  useEffect(() => {
    const element = spot.current!
    return () => placeFoe?.(element, null)
  }, [placeFoe])

  return (
    <div ref={spot} className="stand" style={{ '--foe': painted.flame[who] } as CSSProperties}>
      {stage?.castFoe !== who && <img src={painted.portrait(who)} alt="" />}
    </div>
  )
}
