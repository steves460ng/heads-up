/** SF 테마의 카드: 색과 문양의 이름, 효과 */
import type { CardPack } from '../types.ts'

/** SF 테마의 카드 */
export const sfCards: CardPack = {
  colors: {
    card: { base: '#dce8ec', edge: '#90a8b0' },
  },
  text: {
    ko: {
      suits: {
        damage: { name: '레이저', effect: (amount) => `피해 +${amount}` },
        resource: {
          name: '원자로',
          effect: (amount, foeHeat) => `나는 전력 +${amount}. 상대는 다음 라운드를 출력 ${foeHeat}로 시작`,
        },
        heal: { name: '나노봇', effect: (amount) => `선체 ${amount} 회복` },
        disrupt: { name: '해킹', effect: () => '진 쪽은 다음 라운드 첫 선택 때 참기만 가능' },
      },
      round: {
        suitForYou: {
          resource: (amount) => `원자로의 힘: 전력 +${amount}`,
          heal: (amount) => `나노봇의 힘: 선체 ${amount} 회복`,
          disrupt: () => '해킹의 힘: 상대는 다음 첫 선택에 참기만',
        },
        suitForFoe: {
          resource: (amount) => `상대 원자로의 힘: 출력 ${amount}로 시작`,
          heal: (amount) => `상대 나노봇의 힘: 선체 ${amount} 회복`,
          disrupt: () => '상대 해킹의 힘: 나는 다음 첫 선택에 참기만',
        },
      },
    },
    en: {
      suits: {
        damage: { name: 'Laser', effect: (amount) => `Damage +${amount}` },
        resource: {
          name: 'Reactor',
          effect: (amount, foeHeat) => `You gain ${amount} energy. A foe starts the next round with ${foeHeat} output`,
        },
        heal: { name: 'Nanobot', effect: (amount) => `Repair ${amount} hull` },
        disrupt: { name: 'Hack', effect: () => 'The loser can only hold at the first choice next round' },
      },
      round: {
        suitForYou: {
          resource: (amount) => `Reactor power: energy +${amount}`,
          heal: (amount) => `Nanobot power: repair ${amount} hull`,
          disrupt: () => 'Hack power: foe must hold first',
        },
        suitForFoe: {
          resource: (amount) => `Foe's Reactor: starts with ${amount} output`,
          heal: (amount) => `Foe's Nanobot: repairs ${amount} hull`,
          disrupt: () => "Foe's Hack: you must hold first",
        },
      },
    },
  },
}
