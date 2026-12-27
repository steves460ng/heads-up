/** 이 기기의 저장소와 언어 */
import type { Lang } from '../core/save.ts'

export const storage = () => window.localStorage
export const browserLang = (): Lang => (navigator.language.toLowerCase().startsWith('ko') ? 'ko' : 'en')
