import type { CardPack } from '../types.ts'

/** 아포칼립스 테마의 카드 */
export const apocalypseCards: CardPack = {
  colors: {
    card: { base: '#d8c8a0', edge: '#988460' },
  },
  text: {
    ko: {
      suits: {
        damage: { name: '화염병', effect: (n) => `피해 +${n}` },
        resource: { name: '연료통', effect: (n, heat) => `나는 물자 +${n}. 상대는 다음 라운드를 광기 ${heat}로 시작` },
        heal: { name: '구급상자', effect: (n) => `체력 ${n} 회복` },
        disrupt: { name: '덫', effect: () => '진 쪽은 다음 라운드 첫 선택 때 참기만 가능' },
      },
      round: {
        suitForYou: {
          resource: (n) => `연료통의 힘: 물자 +${n}`,
          heal: (n) => `구급상자의 힘: 체력 ${n} 회복`,
          disrupt: () => '덫의 힘: 상대는 다음 첫 선택에 참기만',
        },
        suitForFoe: {
          resource: (n) => `상대 연료통의 힘: 광기 ${n}로 시작`,
          heal: (n) => `상대 구급상자의 힘: 체력 ${n} 회복`,
          disrupt: () => '상대 덫의 힘: 나는 다음 첫 선택에 참기만',
        },
      },
    },
    en: {
      suits: {
        damage: { name: 'Molotov', effect: (n) => `Damage +${n}` },
        resource: { name: 'Fuel Can', effect: (n, heat) => `You gain ${n} gear. A foe starts the next round with ${heat} madness` },
        heal: { name: 'Med Kit', effect: (n) => `Heal ${n} HP` },
        disrupt: { name: 'Trap', effect: () => 'The loser can only hold at the first choice next round' },
      },
      round: {
        suitForYou: {
          resource: (n) => `Fuel Can power: gear +${n}`,
          heal: (n) => `Med Kit power: heal ${n} HP`,
          disrupt: () => 'Trap power: foe must hold first',
        },
        suitForFoe: {
          resource: (n) => `Foe's Fuel Can: starts with ${n} madness`,
          heal: (n) => `Foe's Med Kit: heals ${n} HP`,
          disrupt: () => "Foe's Trap: you must hold first",
        },
      },
    },
  },
}
