/** 시드를 넣을 수 있는 난수(mulberry32). state 하나만 저장하면 그대로 이어진다. */
export interface Rng {
  readonly state: number
  /** 0 이상 n 미만의 정수 */
  int(n: number): number
  /** percent% 확률로 true */
  chance(percent: number): boolean
  /** 다른 난수의 시드로 쓸 32비트 정수 */
  seed(): number
}

export function makeRng(seed: number): Rng {
  let state = seed >>> 0
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return (t ^ (t >>> 14)) >>> 0
  }
  const int = (n: number) => Math.floor((next() * n) / 0x100000000)
  return {
    get state() {
      return state
    },
    int,
    chance: (percent) => int(100) < percent,
    seed: next,
  }
}
