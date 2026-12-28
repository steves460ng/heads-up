/** 시드를 넣을 수 있는 난수(mulberry32). state 하나만 저장하면 그대로 이어진다. */
export interface Rng {
  readonly state: number
  /** 0 이상 limit 미만의 정수 */
  nextInt(limit: number): number
  /** percent% 확률로 true */
  rollPercent(percent: number): boolean
  /** 다른 난수의 시드로 쓸 32비트 정수 */
  nextSeed(): number
}

/** 시드로 난수를 만든다. 같은 시드면 언제나 같은 차례로 나온다 */
export function makeRng(seed: number): Rng {
  let state = seed >>> 0
  const nextBits = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = state
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    return (mixed ^ (mixed >>> 14)) >>> 0
  }
  const nextInt = (limit: number) => Math.floor((nextBits() * limit) / 0x100000000)
  return {
    get state() {
      return state
    },
    nextInt,
    rollPercent: (percent) => nextInt(100) < percent,
    nextSeed: nextBits,
  }
}
