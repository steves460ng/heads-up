/** 판타지 테마의 상대가 받는 빛의 색. 몸짓은 공통이다 */
import { applyLight, MOTIONS } from '../../common/painted/motions.ts'

export const ACTORS = applyLight(MOTIONS, {
  coward: { key: '#ffd9a0', fill: '#3f5a5c', rim: '#ff9d3c', fire: '#b4e02e' },
  bluffer: { key: '#ffe2b8', fill: '#5a3f6e', rim: '#ff5aa0', fire: '#e254ff' },
  charger: { key: '#ffc79a', fill: '#4c4a5e', rim: '#ff5a2a', fire: '#ff1f2e' },
  honest: { key: '#fff2dc', fill: '#43567e', rim: '#8fc8ff', fire: '#5aa8ff' },
  rock: { key: '#dfe8ff', fill: '#3c4a68', rim: '#8aa8ff', fire: '#a884ff' },
  ambusher: { key: '#f4e4ff', fill: '#4a3560', rim: '#ff3a4a', fire: '#ff2f86' },
  fickle: { key: '#ffe6b0', fill: '#3f5a4c', rim: '#8aff5a', fire: '#7af04a' },
  avenger: { key: '#ffe0c0', fill: '#3a4a5c', rim: '#ff4a2a', fire: '#6fc4ff' },
  mimic: { key: '#e8fff0', fill: '#2f5a6e', rim: '#5affd8', fire: '#3af0c0' },
  ruler: { key: '#dfe6ff', fill: '#454a78', rim: '#46e89a', fire: '#4dff5a' },
})
