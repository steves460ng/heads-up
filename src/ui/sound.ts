/**
 * 효과음. 파일 없이 브라우저에서 직접 만들어 낸다. 결과는 이미 화면에 나온 것만 소리로 옮긴다.
 * 브라우저는 처음 누르기 전까지 소리를 막으므로, 막혀 있거나 소리를 못 내는 기기에서도 게임은 그대로 진행된다.
 */
export type Cue =
  | { cue: 'deal'; count: number }
  | { cue: 'burn'; amount: number }
  | { cue: 'toss' | 'skill' | 'flip' | 'strike' | 'block' | 'caught' | 'buy' | 'revive' | 'victory' | 'defeat' }
  | { cue: 'hit'; damage: number; good: boolean; down: boolean }

interface Note {
  /** 시작 시각과 길이(초) */
  at: number
  long: number
  from: number
  /** 끝날 때의 높이. 없으면 그대로 */
  to?: number
  wave?: OscillatorType | 'noise'
  volume?: number
}

const melody = (notes: readonly number[], gap: number, long: number, wave: OscillatorType = 'square'): Note[] =>
  notes.map((from, i) => ({ at: i * gap, long: i === notes.length - 1 ? long * 2.5 : long, from, wave }))

/** 큰 피해일수록 낮고 길게 울린다. pace는 게임 속도 */
export function notesOf(c: Cue, pace: number): Note[] {
  switch (c.cue) {
    case 'deal':
      return Array.from({ length: c.count }, (_, i) => ({ at: i * 0.05, long: 0.04, from: 2600, wave: 'noise' as const, volume: 0.5 }))
    case 'toss':
      // 새 라운드의 카드를 돌리고, 동전이 돌다가 앉는다.
      return [
        ...notesOf({ cue: 'deal', count: 2 }, pace),
        ...[0.25, 0.4, 0.55].map((at): Note => ({ at: at * pace, long: 0.03, from: 2100, wave: 'triangle', volume: 0.5 })),
        { at: 1.05 * pace, long: 0.06, from: 1319, wave: 'triangle' }, { at: 1.05 * pace + 0.06, long: 0.2, from: 1760, wave: 'triangle' },
      ]
    case 'burn':
      return c.amount
        ? [
            { at: 0, long: 0.2 + 0.1 * c.amount, from: 500 + 500 * c.amount, to: 200, wave: 'noise', volume: 0.5 + 0.15 * c.amount },
            ...Array.from({ length: c.amount }, (_, i): Note => ({ at: i * 0.09 * pace, long: 0.08, from: 220 * 1.26 ** i, to: 330 * 1.26 ** i })),
          ]
        : [{ at: 0, long: 0.08, from: 200, to: 150, wave: 'triangle' }]
    case 'skill':
      return melody([523, 659, 784, 1047], 0.05, 0.06)
    case 'flip':
      return [0, 0.35].flatMap((at): Note[] => [
        { at: at * pace, long: 0.05, from: 3000, wave: 'noise' },
        { at: at * pace, long: 0.07, from: at ? 440 : 330, wave: 'triangle' },
      ])
    case 'strike':
      return [{ at: 0, long: 0.35 * pace, from: 400, to: 3000, wave: 'noise', volume: 0.7 }]
    case 'hit': {
      const weight = Math.min(1, c.damage / 25)
      return [
        { at: 0, long: 0.12 + 0.3 * weight, from: 1800 - 1200 * weight, to: 120, wave: 'noise', volume: 1 + weight },
        { at: 0, long: 0.15 + 0.35 * weight, from: 220 - 100 * weight, to: 45, wave: 'triangle', volume: 1.5 + weight },
        ...(c.down
          ? melody([392, 330, 262, 196], 0.1, 0.09).map((n) => ({ ...n, at: n.at + 0.25 }))
          : melody(c.good ? [523, 784] : [247, 185], 0.09, 0.08).map((n) => ({ ...n, at: n.at + 0.15 }))),
      ]
    }
    case 'block':
      return [{ at: 0, long: 0.1, from: 330, wave: 'triangle' }, { at: 0.1, long: 0.12, from: 330, wave: 'triangle' }]
    case 'caught':
      return melody([880, 622, 880, 622], 0.09, 0.08)
    case 'buy':
      return melody([988, 1319], 0.07, 0.07)
    case 'revive':
      return melody([262, 330, 392, 523, 659], 0.08, 0.1, 'triangle')
    case 'victory':
      return melody([523, 523, 523, 698, 659, 698, 880], 0.12, 0.11)
    case 'defeat':
      return melody([330, 311, 294, 220], 0.18, 0.16, 'triangle')
  }
}

const VOLUME = 0.07
let context: AudioContext | null = null
let noise: AudioBuffer | null = null

/** 누르는 순간에 불러야 소리가 열린다. */
export function wakeSound(): void {
  try {
    context ??= new AudioContext()
    // iPhone은 전화 등으로 끊기면 suspended가 아니라 interrupted가 된다.
    if (context.state !== 'running') void context.resume().catch(() => {})
  } catch {
    context = null
  }
}

export function play(cue: Cue, pace: number): void {
  // 막혀 있는 동안 쌓인 소리가 나중에 한꺼번에 나지 않게 한다.
  if (!context || context.state !== 'running') return
  for (const note of notesOf(cue, pace)) sound(context, note)
}

function sound(ctx: AudioContext, { at, long, from, to = from, wave = 'square', volume = 1 }: Note) {
  const start = ctx.currentTime + 0.01 + at
  const end = start + long
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(VOLUME * volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0005, end)
  gain.connect(ctx.destination)
  let source: AudioScheduledSourceNode
  if (wave === 'noise') {
    const buffer = ctx.createBufferSource()
    buffer.buffer = noise ??= makeNoise(ctx)
    buffer.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(from, start)
    filter.frequency.exponentialRampToValueAtTime(to, end)
    buffer.connect(filter).connect(gain)
    source = buffer
  } else {
    const tone = ctx.createOscillator()
    tone.type = wave
    tone.frequency.setValueAtTime(from, start)
    tone.frequency.exponentialRampToValueAtTime(to, end)
    tone.connect(gain)
    source = tone
  }
  source.start(start)
  source.stop(end)
}

function makeNoise(ctx: AudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buffer
}
