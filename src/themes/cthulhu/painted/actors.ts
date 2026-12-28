/** 크툴루 테마의 상대가 받는 빛의 색. 몸짓은 공통이다 */
import { applyLight, MOTIONS, PLAIN } from '../../common/painted/motions.ts'

export const ACTORS = applyLight(
  { ...MOTIONS, ...PLAIN },
  {
    coward: { key: '#d8fff0', fill: '#2c5868', rim: '#5ae0d0', fire: '#4ae8d0' },
    bluffer: { key: '#ffe0c4', fill: '#523a70', rim: '#d86aff', fire: '#d85aff' },
    charger: { key: '#ffeac0', fill: '#3c5468', rim: '#7ac8ff', fire: '#4fb4ff' },
    honest: { key: '#ffe8c4', fill: '#48506a', rim: '#9ab0ff', fire: '#7a98ff' },
    rock: { key: '#ffe8b0', fill: '#2c5464', rim: '#5af0e0', fire: '#3ff0d0' },
    ambusher: { key: '#f0e4ff', fill: '#3c3468', rim: '#ff5ad8', fire: '#ff52c8' },
    fickle: { key: '#e8ffd0', fill: '#2e5650', rim: '#a8ff5a', fire: '#b8f03a' },
    avenger: { key: '#eaf0ff', fill: '#3a406c', rim: '#ff5a7a', fire: '#ff4a78' },
    mimic: { key: '#f4fff0', fill: '#30504c', rim: '#8affb0', fire: '#6af08a' },
    ruler: { key: '#dcffe4', fill: '#24505c', rim: '#5affa0', fire: '#3dff7a' },
  },
)
