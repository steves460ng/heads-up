/** 이 기기의 저장소와 언어, 홈 화면 앱인지 */
import type { Lang } from '../core/settings.ts'

/** 저장소를 막은 브라우저에서는 읽는 순간 오류가 나므로, 부르는 쪽이 잡을 수 있게 함수로 준다 */
export const getStorage = () => window.localStorage

/** 게임이 지원하는 언어 중 브라우저에 맞는 것 */
export const getBrowserLang = (): Lang => (navigator.language.toLowerCase().startsWith('ko') ? 'ko' : 'en')

/** iPhone과 iPad에서 홈 화면에 추가한 앱으로 열었는지 */
export const isAppleHomeApp = () => (navigator as { standalone?: boolean }).standalone === true
