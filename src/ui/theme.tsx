import { createContext, useContext, type ReactNode } from 'react'
import type { Lang } from '../core/save.ts'
import type { Strings, Theme } from '../themes/types.ts'

interface Look {
  theme: Theme
  text: Strings
  lang: Lang
}

const LookContext = createContext<Look | null>(null)

export function LookProvider({ theme, lang, children }: { theme: Theme; lang: Lang; children: ReactNode }) {
  return <LookContext value={{ theme, text: theme.text[lang], lang }}>{children}</LookContext>
}

export function useLook(): Look {
  const look = useContext(LookContext)
  if (!look) throw new Error('LookProvider 밖에서 테마를 읽었다')
  return look
}
