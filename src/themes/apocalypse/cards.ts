/** 아포칼립스 테마의 카드: 색과 문양의 이름, 효과 */
import type { CardPack } from '../types.ts'

/** 아포칼립스 테마의 카드 */
export const apocalypseCards: CardPack = {
  colors: {
    card: { base: '#d8c8a0', edge: '#988460' },
  },
  text: {
    ko: {
      suits: {
        damage: { name: '화염병', effect: (amount) => `피해 +${amount}` },
        resource: {
          name: '연료통',
          effect: (amount, foeHeat) => `나는 물자 +${amount}. 상대는 다음 라운드를 광기 ${foeHeat}로 시작`,
        },
        heal: { name: '구급상자', effect: (amount) => `체력 ${amount} 회복` },
        disrupt: { name: '덫', effect: () => '진 쪽은 다음 라운드 첫 선택 때 참기만 가능' },
      },
      round: {
        suitForYou: {
          resource: (amount) => `연료통의 힘: 물자 +${amount}`,
          heal: (amount) => `구급상자의 힘: 체력 ${amount} 회복`,
          disrupt: () => '덫의 힘: 상대는 다음 첫 선택에 참기만',
        },
        suitForFoe: {
          resource: (amount) => `상대 연료통의 힘: 광기 ${amount}로 시작`,
          heal: (amount) => `상대 구급상자의 힘: 체력 ${amount} 회복`,
          disrupt: () => '상대 덫의 힘: 나는 다음 첫 선택에 참기만',
        },
      },
    },
    en: {
      suits: {
        damage: { name: 'Molotov', effect: (amount) => `Damage +${amount}` },
        resource: {
          name: 'Fuel Can',
          effect: (amount, foeHeat) => `You gain ${amount} gear. A foe starts the next round with ${foeHeat} madness`,
        },
        heal: { name: 'Med Kit', effect: (amount) => `Heal ${amount} HP` },
        disrupt: { name: 'Trap', effect: () => 'The loser can only hold at the first choice next round' },
      },
      round: {
        suitForYou: {
          resource: (amount) => `Fuel Can power: gear +${amount}`,
          heal: (amount) => `Med Kit power: heal ${amount} HP`,
          disrupt: () => 'Trap power: foe must hold first',
        },
        suitForFoe: {
          resource: (amount) => `Foe's Fuel Can: starts with ${amount} madness`,
          heal: (amount) => `Foe's Med Kit: heals ${amount} HP`,
          disrupt: () => "Foe's Trap: you must hold first",
        },
      },
    },
  },
}
