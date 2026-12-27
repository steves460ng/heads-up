/** 인물을 빚는 워커. 한 명에 1초쯤 걸려 화면이 멈추지 않게 따로 돌린다. */
import type { OpponentId } from '../../../core/config.ts'
import { FIGURES } from './figures/index.ts'

onmessage = ({ data: who }: MessageEvent<OpponentId>) => {
  const figure = FIGURES[who]()
  const { hands, ...rest } = figure.meshes
  const buffers = [...Object.values(rest), ...hands].flatMap((m) => [m.position, m.normal, m.color, m.ex, m.index].map((a) => a.buffer))
  postMessage({ who, figure }, { transfer: buffers })
}
