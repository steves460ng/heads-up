/** 인물을 빚는 일은 한 명에 1초쯤 걸려, 화면이 멈추지 않게 테마마다 워커 하나에 맡긴다. */
import type { OpponentId } from '../../../core/config.ts'
import type { Figure } from '../../../stage/types.ts'

export function openWorkshop(worker: Worker) {
  const waiting = new Map<string, { done: (f: Figure) => void; fail: (e: unknown) => void }>()
  worker.onmessage = ({ data }: MessageEvent<{ who: string; figure: Figure }>) => {
    waiting.get(data.who)?.done(data.figure)
    waiting.delete(data.who)
  }
  worker.onerror = (e) => {
    for (const { fail } of waiting.values()) fail(e)
    waiting.clear()
  }
  return {
    sculpt: (who: string) => new Promise<Figure>((done, fail) => {
      waiting.set(who, { done, fail })
      worker.postMessage(who)
    }),
    close: () => worker.terminate(),
  }
}

/** 워커 쪽 */
export function serve(figures: Record<OpponentId, () => Figure>) {
  onmessage = ({ data: who }: MessageEvent<OpponentId>) => {
    const figure = figures[who]()
    const { hands, ...rest } = figure.meshes
    const buffers = [...Object.values(rest), ...hands].flatMap((m) => [m.position, m.normal, m.color, m.ex, m.index].map((a) => a.buffer))
    postMessage({ who, figure }, { transfer: buffers })
  }
}
