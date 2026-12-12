import { describe, expect, it } from 'vitest';
import { Card, CardColor, CardType, COLORS, GameState, Player } from './card.model';
import { chooseBotAction, chooseRandomBotAction, randomColor } from './bots';

function card(
  id: string,
  color: CardColor,
  type: CardType,
  value: number | null = null
): Card {
  return { id, color, type, value };
}

function makeState(options: {
  botHand: Card[];
  top?: Card;
  pendingDraw?: number;
}): GameState {
  const human: Player = {
    id: 'human',
    name: 'Du',
    isHuman: true,
    hand: [card('human-card', 'red', 'number', 1)]
  };
  const bot: Player = {
    id: 'bot-1',
    name: 'Bot 1',
    isHuman: false,
    hand: options.botHand,
    difficulty: 'easy'
  };

  return {
    players: [human, bot],
    deck: [card('deck-card', 'blue', 'number', 2)],
    discard: [options.top ?? card('top-red-7', 'red', 'number', 7)],
    currentColor: 'red',
    currentPlayerIndex: 1,
    direction: 1,
    pendingDraw: options.pendingDraw ?? 0,
    status: 'playing',
    winnerId: null,
    startPlayerId: 'human',
    drawnCardId: null,
    tresWindow: null,
    turnCount: 0,
    rng: () => 0.5,
    lastEvent: null
  };
}

describe('random bot', () => {
  it('plays a legal card when one exists', () => {
    const state = makeState({
      botHand: [
        card('red-3', 'red', 'number', 3),
        card('blue-1', 'blue', 'number', 1)
      ]
    });

    const action = chooseRandomBotAction(state, 'bot-1');

    expect(action.type).toBe('play');
    if (action.type === 'play') {
      expect(action.cardId).toBe('red-3');
      expect(action.chosenColor).toBeUndefined();
    }
  });

  it('chooses a color when playing a wild card', () => {
    const state = makeState({
      botHand: [card('wild', 'wild', 'wild')]
    });

    const action = chooseRandomBotAction(state, 'bot-1');

    expect(action.type).toBe('play');
    if (action.type === 'play') {
      expect(action.chosenColor).toBeDefined();
      expect(COLORS).toContain(action.chosenColor);
    }
  });

  it('draws when no card is playable', () => {
    const state = makeState({
      botHand: [card('blue-1', 'blue', 'number', 1)]
    });

    expect(chooseRandomBotAction(state, 'bot-1')).toEqual({ type: 'draw' });
  });

  it('stacks an open penalty when possible', () => {
    const state = makeState({
      botHand: [card('red-draw-two', 'red', 'draw-two')],
      top: card('top-draw-two', 'blue', 'draw-two'),
      pendingDraw: 2
    });

    const action = chooseRandomBotAction(state, 'bot-1');

    expect(action.type).toBe('play');
    if (action.type === 'play') {
      expect(action.cardId).toBe('red-draw-two');
    }
  });

  it('takes the penalty when it cannot stack', () => {
    const state = makeState({
      botHand: [card('blue-1', 'blue', 'number', 1)],
      top: card('top-draw-two', 'blue', 'draw-two'),
      pendingDraw: 2
    });

    expect(chooseRandomBotAction(state, 'bot-1')).toEqual({
      type: 'take-penalty'
    });
  });

  it('uses the random baseline for every difficulty in Epic 1', () => {
    const state = makeState({
      botHand: [
        card('red-3', 'red', 'number', 3),
        card('blue-1', 'blue', 'number', 1)
      ]
    });

    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      const action = chooseBotAction(state, 'bot-1', difficulty);
      expect(action.type).toBe('play');
    }
  });
});

describe('randomColor', () => {
  it('returns one of the four Tres colors', () => {
    expect(COLORS).toContain(randomColor(() => 0));
    expect(COLORS).toContain(randomColor(() => 0.99));
  });
});
