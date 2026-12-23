export const DESIGN = { width: 360, height: 620 }

/**
 * 디자인 1px(u)의 크기와 왼쪽 여백을 CSS px로 구한다. u는 화면의 실제 픽셀 정수 개라서 도트와 글자가 흐려지지 않는다.
 * 폭은 반드시 맞추고, 높이가 남을 때만 더 키운다. 브라우저 확대(zoom)는 그대로 따른다.
 *
 * 브라우저는 폭의 소수점을 잘라서 알려 준다. 실제 폭 1080px, 배율 2.625면 411.43이 아니라 411이고,
 * 되돌리면 1079px이라 3배 대신 2배가 된다. 그래서 1px까지는 모자라도 맞는 것으로 본다.
 */
export function fitPixels(width: number, height: number, ratio: number) {
  const byWidth = Math.floor(((width + 1) * ratio) / DESIGN.width)
  const byHeight = Math.floor((height * ratio) / DESIGN.height)
  const dots = Math.max(1, Math.min(byWidth, Math.max(byHeight, Math.round(ratio))))
  const size = dots / ratio
  const left = Math.max(0, Math.floor(((width - DESIGN.width * size) * ratio) / 2)) / ratio
  return { size, left }
}
