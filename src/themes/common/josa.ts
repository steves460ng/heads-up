/** 한글 낱말이나 숫자 뒤에 알맞은 조사를 붙인다. */

/** 0부터 9까지를 읽은 소리의 받침. 영, 일, 이, 삼, 사, 오, 육, 칠, 팔, 구 */
const DIGIT_FINALS = ['ㅇ', 'ㄹ', '', 'ㅁ', '', '', 'ㄱ', 'ㄹ', 'ㄹ', ''] as const

/** 유니코드의 한글 글자는 '가'부터 받침 28가지씩 차례로 놓여 있다 */
const FIRST_SYLLABLE = '가'.charCodeAt(0)
const FINAL_COUNT = 28
const RIEUL_FINAL = 8

/** 마지막 글자의 받침. 조사를 고르는 데는 없음, ㄹ, 그 밖의 셋이면 된다 */
function findFinal(word: string | number): '' | 'ㄹ' | 'other' {
  if (typeof word === 'number') {
    const final = DIGIT_FINALS[word % 10]!
    return final === '' || final === 'ㄹ' ? final : 'other'
  }
  const final = (word.charCodeAt(word.length - 1) - FIRST_SYLLABLE) % FINAL_COUNT
  if (final === 0) return ''
  return final === RIEUL_FINAL ? 'ㄹ' : 'other'
}

/** 받침이 있을 때와 없을 때의 조사를 골라 붙이는 함수를 만든다. */
const makeParticle = (closed: string, open: string) => (word: string | number) =>
  `${word}${findFinal(word) ? closed : open}`

// 이름은 붙이는 조사를 소리 나는 대로 적은 것이다.
export const iGa = makeParticle('이', '가')
export const eulReul = makeParticle('을', '를')
export const eunNeun = makeParticle('은', '는')
/** ㄹ 받침 뒤에는 '로' */
export const euroRo = (word: string | number) => `${word}${findFinal(word) === 'other' ? '으로' : '로'}`
