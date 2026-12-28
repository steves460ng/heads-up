/** 사용자가 고르는 설정과 고를 수 있는 값 */
import type { Speed } from './config.ts'

export const LANGS = ['ko', 'en'] as const
export type Lang = (typeof LANGS)[number]

/** 고를 수 있는 3D의 초당 프레임. null은 화면이 되는 만큼 */
export const FRAME_RATES = [30, 60, null] as const
export type FrameRate = (typeof FRAME_RATES)[number]

export interface Settings {
  /** null이면 브라우저 언어를 따른다 */
  lang: Lang | null
  speed: Speed
  sound: boolean
  /** 고른 테마의 id. 규칙은 이 값을 모른다. null이거나 없는 테마면 화면이 기본 테마를 쓴다 */
  theme: string | null
  frameRate: FrameRate
}
