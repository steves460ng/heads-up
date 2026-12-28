/** 스킬 세 칸. 가진 순서대로 놓이고, 남는 칸은 비워 둔다. */
import { getCatchPercent, isSkillReady, type Battle } from '../../core/battle.ts'
import { CONFIG, isActive, type ActiveSkillId, type AutoSkillId, type SkillId } from '../../core/config.ts'
import { Button, ItemArt, SkillInfo } from '../parts.tsx'
import { useSkillHold } from '../skillHold.ts'
import { useLook } from '../theme.tsx'
import { listFiredSkills } from './roundFacts.ts'

interface Props {
  battle: Battle
  /** 연출 중이라 누를 수 없는지 */
  isBusy: boolean
  onPick: (skill: ActiveSkillId) => void
}

/** 올려 두거나 길게 누르면 스킬 소개가 뜬다 */
export function SkillSlots({ battle, isBusy, onPick }: Props) {
  const { theme, text } = useLook()
  const { colors } = theme
  const { heldSkill, bindHold } = useSkillHold()
  return (
    <div className="skills">
      {listSlots(battle.skills).map((skill, index) =>
        skill ? (
          <div key={skill} className="hold" {...bindHold(skill)}>
            {isActive(skill) ? (
              <ActiveSlot battle={battle} skill={skill} isBusy={isBusy} onPick={onPick} />
            ) : (
              <AutoSlot battle={battle} skill={skill} />
            )}
          </div>
        ) : (
          <div key={index} className="empty muted" style={{ borderColor: colors.disabled.base }}>
            {text.common.emptySlot}
          </div>
        ),
      )}
      {heldSkill && (
        <div
          className="skill-tip"
          role="tooltip"
          style={{ background: colors.panel.base, borderColor: colors.skills[heldSkill].base }}
        >
          <SkillInfo skill={heldSkill} note={isSpent(battle, heldSkill) ? text.pick.spent : undefined} />
        </div>
      )}
    </div>
  )
}

/** 칸마다 놓을 스킬. 3개 제한이 없던 때의 저장에는 더 있을 수 있어 직접 쓰는 것부터 놓는다. */
function listSlots(skills: readonly SkillId[]): (SkillId | undefined)[] {
  const { maxSkills } = CONFIG.run
  const ordered =
    skills.length > maxSkills ? [...skills.filter(isActive), ...skills.filter((skill) => !isActive(skill))] : skills
  return Array.from({ length: maxSkills }, (_, index) => ordered[index])
}

/** 한 번만 발동하는 스킬을 이미 썼는지 */
const isSpent = (battle: Battle, skill: SkillId) => skill === 'surviveOnce' && !battle.canSurvive

/** 눌러서 쓰는 스킬 */
function ActiveSlot({ battle, skill, isBusy, onPick }: Props & { skill: ActiveSkillId }) {
  const { theme, text } = useLook()
  const { name, short } = text.skills[skill]
  return (
    <Button
      surface={theme.colors.skills[skill]}
      disabled={isBusy || !isSkillReady(battle, skill)}
      onClick={() => onPick(skill)}
    >
      <ItemArt id={skill} />
      <span>{name}</span>
      <span>{battle.usedSkill === skill ? text.battle.used : text.battle.cost(CONFIG.skills[skill].cost)}</span>
      <span>{skill === 'addCard' ? text.battle.catchChance(getCatchPercent(battle)) : short}</span>
    </Button>
  )
}

/** 저절로 발동하는 스킬. 누를 수 없지만 칸은 차지한다 */
function AutoSlot({ battle, skill }: { battle: Battle; skill: AutoSkillId }) {
  const { theme, text } = useLook()
  const { name, short } = text.skills[skill]
  const { base, shade } = theme.colors.skills[skill]
  const hasBeenSpent = isSpent(battle, skill)
  const hasFired = listFiredSkills(battle).includes(skill)
  return (
    <div className={`auto ${hasBeenSpent ? 'muted' : ''} ${hasFired ? 'fired' : ''}`} style={{ borderColor: shade }}>
      <ItemArt id={skill} />
      <span style={{ color: hasBeenSpent ? undefined : base }}>{name}</span>
      <span>{hasBeenSpent ? text.battle.used : text.pick.auto}</span>
      <span>{short}</span>
    </div>
  )
}
