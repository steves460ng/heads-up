/** 크툴루 테마의 카드: 색과 문양의 이름, 효과 */
import type { CardPack } from '../types.ts'

/** 크툴루 테마의 카드 */
export const cthulhuCards: CardPack = {
  colors: {
    card: { base: '#d0dcc8', edge: '#80988c' },
  },
  text: {
    ko: {
      suits: {
        damage: { name: '촉수', effect: (amount) => `피해 +${amount}` },
        resource: {
          name: '금서',
          effect: (amount, foeHeat) => `나는 영감 +${amount}. 상대는 다음 라운드를 집념 ${foeHeat}로 시작`,
        },
        heal: { name: '등불', effect: (amount) => `이성 ${amount} 회복` },
        disrupt: { name: '외눈', effect: () => '진 쪽은 다음 라운드 첫 선택 때 참기만 가능' },
      },
      round: {
        suitForYou: {
          resource: (amount) => `금서의 힘: 영감 +${amount}`,
          heal: (amount) => `등불의 힘: 이성 ${amount} 회복`,
          disrupt: () => '외눈의 힘: 상대는 다음 첫 선택에 참기만',
        },
        suitForFoe: {
          resource: (amount) => `상대 금서의 힘: 집념 ${amount}로 시작`,
          heal: (amount) => `상대 등불의 힘: 이성 ${amount} 회복`,
          disrupt: () => '상대 외눈의 힘: 나는 다음 첫 선택에 참기만',
        },
      },
    },
    en: {
      suits: {
        damage: { name: 'Tentacle', effect: (amount) => `Damage +${amount}` },
        resource: {
          name: 'Grimoire',
          effect: (amount, foeHeat) => `You gain ${amount} insight. A foe starts the next round with ${foeHeat} zeal`,
        },
        heal: { name: 'Red Lantern', effect: (amount) => `Heal ${amount} sanity` },
        disrupt: { name: 'Dread Eye', effect: () => 'The loser can only hold at the first choice next round' },
      },
      round: {
        suitForYou: {
          resource: (amount) => `Grimoire power: insight +${amount}`,
          heal: (amount) => `Red Lantern power: heal ${amount} sanity`,
          disrupt: () => 'Dread Eye power: foe must hold first',
        },
        suitForFoe: {
          resource: (amount) => `Foe's Grimoire: starts with ${amount} zeal`,
          heal: (amount) => `Foe's Red Lantern: heals ${amount} sanity`,
          disrupt: () => "Foe's Dread Eye: you must hold first",
        },
      },
    },
  },
}
