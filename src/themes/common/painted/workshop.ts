/** 인물을 빚는 일은 한 명에 1초쯤 걸려, 화면이 멈추지 않게 테마마다 워커 하나에 맡긴다. */
import type { OpponentId } from '../../../core/config.ts'
import type { Figure, MeshData } from '../../../stage/types.ts'

interface Order {
  resolve: (figure: Figure) => void
  reject: (error: unknown) => void
}
interface Delivery {
  who: string
  figure: Figure
}

/** 화면 쪽: 워커에 인물을 주문하고 다 빚은 것을 받는다 */
export function openWorkshop(worker: Worker) {
  const orders = new Map<string, Order>()
  worker.onmessage = ({ data }: MessageEvent<Delivery>) => {
    orders.get(data.who)?.resolve(data.figure)
    orders.delete(data.who)
  }
  worker.onerror = (error) => {
    for (const { reject } of orders.values()) reject(error)
    orders.clear()
  }

  const sculpt = (who: string) =>
    new Promise<Figure>((resolve, reject) => {
      orders.set(who, { resolve, reject })
      worker.postMessage(who)
    })
  return { sculpt, close: () => worker.terminate() }
}

/** 메시가 쓰는 메모리. 복사하지 않고 통째로 넘기려고 모은다 */
function listBuffers({ position, normal, color, glowShade, index }: MeshData): ArrayBufferLike[] {
  return [position.buffer, normal.buffer, color.buffer, glowShade.buffer, index.buffer]
}

/** 워커 쪽: 주문이 오면 빚어서 돌려준다 */
export function serve(figures: Record<OpponentId, () => Figure>) {
  onmessage = ({ data: who }: MessageEvent<OpponentId>) => {
    const figure = figures[who]()
    const { hands, ...otherMeshes } = figure.meshes
    const meshes = [...Object.values(otherMeshes), ...hands]
    postMessage({ who, figure }, { transfer: meshes.flatMap(listBuffers) })
  }
}
