import type { CardPack } from '../types.ts'

/** 크툴루 테마의 카드 */
export const cthulhuCards: CardPack = {
  colors: {
    card: { base: '#d0dcc8', edge: '#80988c' },
  },
  text: {
    ko: {
      suits: {
        damage: { name: '촉수', effect: (n) => `피해 +${n}` },
        resource: { name: '금서', effect: (n, heat) => `나는 영감 +${n}. 상대는 다음 라운드를 집념 ${heat}로 시작` },
        heal: { name: '등불', effect: (n) => `이성 ${n} 회복` },
        disrupt: { name: '외눈', effect: () => '진 쪽은 다음 라운드 첫 선택 때 참기만 가능' },
      },
      round: {
        suitForYou: {
          resource: (n) => `금서의 힘: 영감 +${n}`,
          heal: (n) => `등불의 힘: 이성 ${n} 회복`,
          disrupt: () => '외눈의 힘: 상대는 다음 첫 선택에 참기만',
        },
        suitForFoe: {
          resource: (n) => `상대 금서의 힘: 집념 ${n}로 시작`,
          heal: (n) => `상대 등불의 힘: 이성 ${n} 회복`,
          disrupt: () => '상대 외눈의 힘: 나는 다음 첫 선택에 참기만',
        },
      },
    },
    en: {
      suits: {
        damage: { name: 'Tentacle', effect: (n) => `Damage +${n}` },
        resource: { name: 'Grimoire', effect: (n, heat) => `You gain ${n} insight. A foe starts the next round with ${heat} zeal` },
        heal: { name: 'Red Lantern', effect: (n) => `Heal ${n} sanity` },
        disrupt: { name: 'Dread Eye', effect: () => 'The loser can only hold at the first choice next round' },
      },
      round: {
        suitForYou: {
          resource: (n) => `Grimoire power: insight +${n}`,
          heal: (n) => `Red Lantern power: heal ${n} sanity`,
          disrupt: () => 'Dread Eye power: foe must hold first',
        },
        suitForFoe: {
          resource: (n) => `Foe's Grimoire: starts with ${n} zeal`,
          heal: (n) => `Foe's Red Lantern: heals ${n} sanity`,
          disrupt: () => "Foe's Dread Eye: you must hold first",
        },
      },
    },
  },
}
