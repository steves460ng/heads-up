import type { SkillId } from '../../core/config.ts'
import type { Lang } from '../../core/save.ts'
import type { CardPack, EndingId, GoodsId, Strings } from '../types.ts'

/** 언어마다 테마가 직접 정하는 문구. 나머지는 공통 틀(ko.ts, en.ts)이 채운다. */
export interface Own {
  head: Pick<Strings, 'name' | 'tagline'>
  resources: Strings['resources']
  cards: CardPack['text'][Lang]
  opponents: Strings['opponents']
  skills: Record<SkillId, string>
  items: Record<GoodsId, string>
  story: string
  /** 런을 이겼을 때의 결말. normal은 다음 난이도로 이어지고 final은 이야기를 끝낸다. */
  ending: Pick<Strings['ending'], EndingId>
  /** 거래소의 이름 */
  exchange: string
  /** 쓰러졌을 때의 제목과 '부활'에 해당하는 말. 한국어는 '하다'가, 영어는 복수 s가 붙는 낱말이어야 한다. */
  revive: { title: string; noun: string }
}
