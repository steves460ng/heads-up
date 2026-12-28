/** 저장 데이터를 기기에 파일로 남긴다. 어디에도 보내지 않는다. */
import { formatLocalDate } from '../core/run.ts'
import { isAppleHomeApp } from './device.ts'

/** 내려받기가 시작된 뒤 파일 주소를 지우기까지의 시간(ms) */
const URL_LIFETIME = 10_000

/** 저장한 글을 날짜가 적힌 파일로 내보낸다 */
export function exportSave(text: string): void {
  const file = new File([text], `heads-up-${formatLocalDate(new Date())}.json`, { type: 'application/json' })
  // iPhone의 홈 화면 앱은 내려받기를 못 할 수 있어 공유 창에서 '파일에 저장'을 고르게 한다.
  const canShareFile = isAppleHomeApp() && navigator.canShare?.({ files: [file] })
  if (!canShareFile) {
    downloadFile(file)
    return
  }

  navigator.share({ files: [file] }).catch((error: unknown) => {
    const isCancelled = error instanceof DOMException && error.name === 'AbortError'
    if (!isCancelled) downloadFile(file)
  })
}

/** 브라우저의 내려받기로 파일을 남긴다 */
function downloadFile(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), URL_LIFETIME)
}

/** 공간이 모자랄 때 브라우저가 저장을 마음대로 지우지 않게 부탁한다. */
export async function protectSave(): Promise<void> {
  try {
    if (!(await navigator.storage.persisted())) await navigator.storage.persist()
  } catch {
    // 없는 브라우저에서는 지금처럼 둔다.
  }
}
