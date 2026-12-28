/** 아포칼립스 테마의 상대가 받는 빛의 색. 몸짓은 공통이다 */
import { applyLight, MOTIONS, PLAIN } from '../../common/painted/motions.ts'

export const ACTORS = applyLight(
  { ...MOTIONS, ...PLAIN },
  {
    coward: { key: '#ffe8b0', fill: '#4c5a50', rim: '#b0e070', fire: '#b4e02e' },
    bluffer: { key: '#ffe0b0', fill: '#5a4a60', rim: '#c070ff', fire: '#c65aff' },
    charger: { key: '#ffd0a0', fill: '#564a58', rim: '#ff4a3a', fire: '#ff2a3a' },
    honest: { key: '#fff0d0', fill: '#4a5a5c', rim: '#9ac8e0', fire: '#5ab0ff' },
    rock: { key: '#fff4c0', fill: '#50584a', rim: '#e0f07a', fire: '#d8f03a' },
    ambusher: { key: '#ffe6b8', fill: '#6a5058', rim: '#ff7a9a', fire: '#ff5a8c' },
    fickle: { key: '#fff0c8', fill: '#56486a', rim: '#b8ff5a', fire: '#8af04a' },
    avenger: { key: '#ffdcc0', fill: '#3e4a60', rim: '#6ab8ff', fire: '#62c0ff' },
    mimic: { key: '#f0f4f4', fill: '#4a4a68', rim: '#a0e8ff', fire: '#5ae8ea' },
    ruler: { key: '#ffe0b4', fill: '#5c4458', rim: '#ff5a7a', fire: '#ff3f78' },
  },
)
