/** 크툴루 테마의 그림: 문양, 아이콘, 배경, 초상, 3D 무대, 화면의 색과 글꼴 */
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
    damage: { art: new URL('./art/suit-damage.webp', import.meta.url).href, color: '#34b880' },
    resource: { art: new URL('./art/suit-resource.webp', import.meta.url).href, color: '#e8a63c' },
    heal: { art: new URL('./art/suit-heal.webp', import.meta.url).href, color: '#e8453a' },
    disrupt: { art: new URL('./art/suit-disrupt.webp', import.meta.url).href, color: '#4a86e0' },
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
      kit: { actors: ACTORS, sculpt, backdrop: (who) => backdrop(who as OpponentId), table, cardBack, edge: '#2c5a58' },
      close,
    }
  },
  flame: {
    coward: '#4ae8d0',
    bluffer: '#d85aff',
    charger: '#4fb4ff',
    honest: '#7a98ff',
    rock: '#3ff0d0',
    ambusher: '#ff52c8',
    fickle: '#b8f03a',
    avenger: '#ff4a78',
    mimic: '#6af08a',
    ruler: '#3dff7a',
  },
  skin: {
    '--oak': '#061214',
    '--ink': '#e4f0e4',
    '--brass': '#b08a48',
    '--hearth': '#174446',
    '--panel': '#0c1f21',
    '--edge': '#3f6458',
    '--plate': 'linear-gradient(#1f4a48, #0f2829)',
    '--frame': '#e8d08a #a8823c #5c4a22 #c8a65a',
    '--unlit': '#1f3636',
    '--display-font': "'Song Myung', 'Gowun Dodum', serif",
    '--number-font': "Cinzel, 'Song Myung', serif",
    '--synth': 'auto',
  },
}
