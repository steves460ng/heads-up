/** 한글 낱말이나 숫자 뒤에 알맞은 조사를 붙인다. 숫자는 끝자리를 읽은 소리를 따른다. */
const DIGIT_TAIL = ['ㅇ', 'ㄹ', '', 'ㅁ', '', '', 'ㄱ', 'ㄹ', 'ㄹ', ''] as const

function tail(word: string | number): '' | 'ㄹ' | 'other' {
  if (typeof word === 'number') {
    const t = DIGIT_TAIL[word % 10]!
    return t === '' || t === 'ㄹ' ? t : 'other'
  }
  const code = (word.charCodeAt(word.length - 1) - 0xac00) % 28
  return code === 0 ? '' : code === 8 ? 'ㄹ' : 'other'
}

/** 받침이 있을 때와 없을 때의 조사를 골라 붙인다. */
const attach = (closed: string, open: string) => (word: string | number) => `${word}${tail(word) ? closed : open}`

export const iGa = attach('이', '가')
export const eulReul = attach('을', '를')
export const eunNeun = attach('은', '는')
/** ㄹ 받침 뒤에는 '로' */
export const euroRo = (word: string | number) => `${word}${tail(word) === 'other' ? '으로' : '로'}`
