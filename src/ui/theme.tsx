/** 지금 테마와 언어를 모든 화면에 전한다. */
import { createContext, useContext, type ReactNode } from 'react'
import type { Lang } from '../core/settings.ts'
import type { Strings, Theme } from '../themes/types.ts'

interface Look {
  theme: Theme
  text: Strings
  lang: Lang
}

const LookContext = createContext<Look | null>(null)

/** 이 안의 화면은 모두 같은 테마와 언어를 쓴다 */
export function LookProvider({ theme, lang, children }: { theme: Theme; lang: Lang; children: ReactNode }) {
  return <LookContext value={{ theme, text: theme.text[lang], lang }}>{children}</LookContext>
}

/** 지금 테마, 그 테마의 문구, 언어 */
export function useLook(): Look {
  const look = useContext(LookContext)
  if (!look) throw new Error('LookProvider 밖에서 테마를 읽었다')
  return look
}
