/** 고를 수 있는 테마의 목록 */
import { apocalypse } from './apocalypse/index.ts'
import { cthulhu } from './cthulhu/index.ts'
import { fantasy } from './fantasy/index.ts'
import { sf } from './sf/index.ts'
import type { Theme } from './types.ts'

/** 고를 수 있는 테마. 첫 번째가 기본이다. 새 테마는 여기에 더한다. */
export const THEMES: readonly [Theme, ...Theme[]] = [fantasy, sf, apocalypse, cthulhu]
