import type { OpponentId } from '../../../core/config.ts'
import type { Figure } from '../../../stage/types.ts'
import type { Painted } from '../../types.ts'
import { icons } from './icons.ts'

/** 새 URL로 쓰면 Vite 밖(문서를 만드는 Node)에서도 읽힌다. */
const backdrop = (who: OpponentId) => new URL(`./art/bg-${who}.webp`, import.meta.url).href
const table = new URL('./art/table.webp', import.meta.url).href
const cardBack = new URL('./art/back.webp', import.meta.url).href

/** 빚는 일을 워커 하나에 맡긴다. */
function openWorkshop() {
  const waiting = new Map<string, { done: (f: Figure) => void; fail: (e: unknown) => void }>()
  const worker = new Worker(new URL('./sculptor.ts', import.meta.url), { type: 'module' })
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

export const painted: Painted = {
  suits: {
    damage: { art: new URL('./art/suit-damage.webp', import.meta.url).href, color: '#4fae3e' },
    resource: { art: new URL('./art/suit-resource.webp', import.meta.url).href, color: '#ffb02e' },
    heal: { art: new URL('./art/suit-heal.webp', import.meta.url).href, color: '#e8392e' },
    disrupt: { art: new URL('./art/suit-disrupt.webp', import.meta.url).href, color: '#3f86ea' },
  },
  cardBack,
  icons,
  backdrop,
  portrait: (who) => new URL(`./art/face-${who}.webp`, import.meta.url).href,
  async openStage() {
    const { ACTORS } = await import('./actors.ts')
    const { sculpt, close } = openWorkshop()
    return { kit: { actors: ACTORS, sculpt, backdrop: (who) => backdrop(who as OpponentId), table, cardBack }, close }
  },
  /** 상대 투지의 색. 주황은 내 투지에만 쓴다. */
  flame: {
    coward: '#b4e02e', bluffer: '#e254ff', charger: '#ff4a50', honest: '#5aa8ff', rock: '#a884ff',
    ambusher: '#ff4f9a', fickle: '#7af04a', avenger: '#6fc4ff', mimic: '#3af0c0', ruler: '#4dff5a',
  },
}
