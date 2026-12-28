/** 스킬 버튼에 마우스를 올려 두거나 손가락으로 누르고 있으면 소개를 띄운다. */
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import type { SkillId } from '../core/config.ts'

/** 소개가 뜰 때까지의 시간(ms) */
const HOVER_DELAY = 1500
const PRESS_DELAY = 600

/** 마우스는 올려 두는 것과 누르는 것을 나눌 수 있지만 손가락은 누르기만 한다 */
const isMouse = (event: PointerEvent) => event.pointerType === 'mouse'

/** 올려 두거나 누르고 있는 스킬. 길게 누른 뒤 손을 떼도 스킬은 써지지 않는다. */
export function useSkillHold() {
  const [heldSkill, setHeldSkill] = useState<SkillId | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const wasLongPress = useRef(false)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const startWaiting = (skill: SkillId, delay: number, isPress: boolean) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      wasLongPress.current = isPress
      setHeldSkill(skill)
    }, delay)
  }
  const stopWaiting = () => {
    window.clearTimeout(timer.current)
    setHeldSkill(null)
  }

  const bindHold = (skill: SkillId) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (isMouse(event)) startWaiting(skill, HOVER_DELAY, false)
    },
    onPointerDown: (event: PointerEvent) => {
      wasLongPress.current = false
      if (!isMouse(event)) startWaiting(skill, PRESS_DELAY, true)
    },
    onPointerUp: (event: PointerEvent) => {
      if (!isMouse(event)) stopWaiting()
    },
    onPointerLeave: stopWaiting,
    onPointerCancel: stopWaiting,
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
    onClickCapture: (event: MouseEvent) => {
      if (wasLongPress.current) event.stopPropagation()
      wasLongPress.current = false
    },
  })
  return { heldSkill, bindHold }
}
