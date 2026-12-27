/** 저장 데이터를 기기에 파일로 남긴다. 어디에도 보내지 않는다. */
import { localDate } from '../core/run.ts'

export function exportSave(text: string): void {
  const file = new File([text], `heads-up-${localDate(new Date())}.json`, { type: 'application/json' })
  // iPhone의 홈 화면 앱은 내려받기를 못 할 수 있어 공유 창에서 '파일에 저장'을 고르게 한다.
  const homeScreen = (navigator as { standalone?: boolean }).standalone === true
  if (homeScreen && navigator.canShare?.({ files: [file] })) {
    navigator.share({ files: [file] }).catch((e: unknown) => {
      if (!(e instanceof DOMException && e.name === 'AbortError')) download(file) // 취소한 것이면 그만둔다
    })
  } else download(file)
}

function download(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** 공간이 모자랄 때 브라우저가 저장을 마음대로 지우지 않게 부탁한다. */
export async function protectSave(): Promise<void> {
  try {
    if (!(await navigator.storage.persisted())) await navigator.storage.persist()
  } catch {
    // 없는 브라우저에서는 지금처럼 둔다.
  }
}
