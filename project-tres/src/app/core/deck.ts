import { Card, CardType, COLORS, Color } from './card.model';

const ACTION_TYPES: readonly CardType[] = ['skip', 'reverse', 'draw-two'];

export function createDeck(): Card[] {
  const deck: Card[] = [];

  for (const color of COLORS) {
    deck.push(makeCard(color, 'number', 0, '0'));

    for (let value = 1; value <= 9; value += 1) {
      for (let copy = 0; copy < 2; copy += 1) {
        deck.push(makeCard(color, 'number', value, String(copy)));
      }
    }

    for (const type of ACTION_TYPES) {
      for (let copy = 0; copy < 2; copy += 1) {
        deck.push(makeCard(color, type, null, String(copy)));
      }
    }
  }

  for (let index = 0; index < 4; index += 1) {
    deck.push(makeCard('wild', 'wild', null, String(index)));
    deck.push(makeCard('wild', 'wild-draw-four', null, String(index)));
  }

  return deck;
}

function makeCard(
  color: Color | 'wild',
  type: CardType,
  value: number | null,
  suffix: string
): Card {
  return {
    id: `${color}-${type}-${value ?? 'x'}-${suffix}`,
    color,
    type,
    value
  };
}

export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = items.slice();

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.min(
      index,
      Math.floor(rng() * (index + 1))
    );
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}
