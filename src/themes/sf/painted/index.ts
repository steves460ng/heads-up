/** SF 테마의 그림: 문양, 아이콘, 배경, 초상, 3D 무대, 화면의 색과 글꼴 */
import type { OpponentId } from '../../../core/config.ts'
import type { Painted } from '../../types.ts'
import { openWorkshop } from '../../common/painted/workshop.ts'
import { icons, spark } from './icons.ts'

/** 상대마다 다른 배경 그림의 주소 */
const backdrop = (who: OpponentId) => new URL(`./art/bg-${who}.webp`, import.meta.url).href
const table = new URL('./art/table.webp', import.meta.url).href
const cardBack = new URL('./art/back.webp', import.meta.url).href

export const painted: Painted = {
  suits: {
    damage: { art: new URL('./art/suit-damage.webp', import.meta.url).href, color: '#35d06a' },
    resource: { art: new URL('./art/suit-resource.webp', import.meta.url).href, color: '#ffb02e' },
    heal: { art: new URL('./art/suit-heal.webp', import.meta.url).href, color: '#f0453c' },
    disrupt: { art: new URL('./art/suit-disrupt.webp', import.meta.url).href, color: '#4a90ff' },
  },
  cardBack,
  icons,
  spark,
  backdrop,
  portrait: (who) => new URL(`./art/face-${who}.webp`, import.meta.url).href,
  async openStage() {
    const { ACTORS } = await import('./actors.ts')
    const { sculpt, close } = openWorkshop(new Worker(new URL('./sculptor.ts', import.meta.url), { type: 'module' }))
    return {
      kit: { actors: ACTORS, sculpt, backdrop: (who) => backdrop(who as OpponentId), table, cardBack, edge: '#4a90b8' },
      close,
    }
  },
  flame: {
    coward: '#4fe0f0',
    bluffer: '#ff5ad0',
    charger: '#ff2f45',
    honest: '#4f9cff',
    rock: '#a090ff',
    ambusher: '#4df07a',
    fickle: '#ff4fe0',
    avenger: '#ff3d6a',
    mimic: '#8ad8ff',
    ruler: '#b494ff',
  },
  skin: {
    '--oak': '#070c16',
    '--ink': '#e6f2ff',
    '--brass': '#4a9cc8',
    '--hearth': '#1a3352',
    '--panel': '#101c2c',
    '--edge': '#35587c',
    '--plate': 'linear-gradient(#24405e, #14243a)',
    '--frame': '#d0e4f4 #6a8aa8 #34506c #a4c4dc',
    '--unlit': '#26364a',
    '--display-font': "'Do Hyeon', 'Gowun Dodum', sans-serif",
    '--number-font': "Orbitron, 'Do Hyeon', sans-serif",
    '--synth': 'none',
  },
}
