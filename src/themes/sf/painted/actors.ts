/** SF 테마의 상대가 받는 빛의 색. 몸짓은 공통이다 */
import { applyLight, MOTIONS, PLAIN } from '../../common/painted/motions.ts'

export const ACTORS = applyLight(
  { ...MOTIONS, ...PLAIN },
  {
    coward: { key: '#e8f4ff', fill: '#3c5470', rim: '#5ff0ff', fire: '#4fe0f0' },
    bluffer: { key: '#ffe4c0', fill: '#4a4470', rim: '#ff5ac8', fire: '#ff5ad0' },
    charger: { key: '#ffd8c0', fill: '#454a66', rim: '#ff3a4a', fire: '#ff2f45' },
    honest: { key: '#eef4ff', fill: '#3a5080', rim: '#7fd0ff', fire: '#4f9cff' },
    rock: { key: '#fff0cc', fill: '#4a5068', rim: '#9ad0ff', fire: '#a090ff' },
    ambusher: { key: '#e4fff0', fill: '#34566a', rim: '#5affa0', fire: '#4df07a' },
    fickle: { key: '#f4ecff', fill: '#4a3c78', rim: '#ff4fc8', fire: '#ff4fe0' },
    avenger: { key: '#ffe2d0', fill: '#36466e', rim: '#ff3a4a', fire: '#ff3d6a' },
    mimic: { key: '#f6fbff', fill: '#546a90', rim: '#9ae0ff', fire: '#8ad8ff' },
    ruler: { key: '#fff0e0', fill: '#443c80', rim: '#8a7aff', fire: '#9a6aff' },
  },
)
