/** 판타지 테마의 인물을 역할마다 하나씩 모은다. */
import type { OpponentId } from '../../../../core/config.ts'
import type { Figure } from '../../../../stage/types.ts'
import { ambusher } from './ambusher.ts'
import { avenger } from './avenger.ts'
import { bluffer } from './bluffer.ts'
import { charger } from './charger.ts'
import { coward } from './coward.ts'
import { fickle } from './fickle.ts'
import { honest } from './honest.ts'
import { mimic } from './mimic.ts'
import { rock } from './rock.ts'
import { ruler } from './ruler.ts'

export const FIGURES: Record<OpponentId, () => Figure> = {
  coward,
  bluffer,
  charger,
  honest,
  rock,
  ambusher,
  fickle,
  avenger,
  mimic,
  ruler,
}
