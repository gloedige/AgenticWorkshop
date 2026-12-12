import { describe, expect, it } from 'vitest';
import { Card, CardColor, CardType, COLORS, GameState, Player } from './card.model';
import {
  chooseBotAction,
  chooseMediumBotAction,
  chooseRandomBotAction,
  mostCommonColor,
  randomColor
} from './bots';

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

});

describe('medium bot', () => {
  it('prefers an action card over a number', () => {
    const state = makeState({
      botHand: [
        card('red-5', 'red', 'number', 5),
        card('red-skip', 'red', 'skip')
      ]
    });

    const action = chooseMediumBotAction(state, 'bot-1');

    expect(action.type).toBe('play');
    if (action.type === 'play') {
      expect(action.cardId).toBe('red-skip');
      expect(action.chosenColor).toBeUndefined();
    }
  });

  it('prefers a wild card over a normal number card', () => {
    const state = makeState({
      botHand: [card('wild', 'wild', 'wild'), card('red-5', 'red', 'number', 5)]
    });

    const action = chooseMediumBotAction(state, 'bot-1');

    expect(action.type).toBe('play');
    if (action.type === 'play') {
      expect(action.cardId).toBe('wild');
      expect(action.chosenColor).toBe('red');
    }
  });

  it('chooses the most common own color for a wild card', () => {
    const state = makeState({
      botHand: [card('wild', 'wild', 'wild'), card('blue-1', 'blue', 'number', 1)]
    });

    const action = chooseMediumBotAction(state, 'bot-1');

    expect(action.type).toBe('play');
    if (action.type === 'play') {
      expect(action.cardId).toBe('wild');
      expect(action.chosenColor).toBe('blue');
    }
  });

  it('stacks the lowest sufficient draw card', () => {
    const state = makeState({
      botHand: [
        card('red-draw-two', 'red', 'draw-two'),
        card('wild-four', 'wild', 'wild-draw-four')
      ],
      top: card('top-draw-two', 'blue', 'draw-two'),
      pendingDraw: 2
    });

    const action = chooseMediumBotAction(state, 'bot-1');

    expect(action.type).toBe('play');
    if (action.type === 'play') {
      expect(action.cardId).toBe('red-draw-two');
    }
  });

  it('picks the most common color for a stacked wild draw four', () => {
    const state = makeState({
      botHand: [
        card('wild-four', 'wild', 'wild-draw-four'),
        card('red-5', 'red', 'number', 5),
        card('red-6', 'red', 'number', 6)
      ],
      top: card('top-wild-four', 'wild', 'wild-draw-four'),
      pendingDraw: 4
    });

    const action = chooseMediumBotAction(state, 'bot-1');

    expect(action.type).toBe('play');
    if (action.type === 'play') {
      expect(action.cardId).toBe('wild-four');
      expect(action.chosenColor).toBe('red');
    }
  });

  it('is used by the difficulty dispatcher for medium', () => {
    const state = makeState({
      botHand: [
        card('red-5', 'red', 'number', 5),
        card('red-skip', 'red', 'skip')
      ]
    });

    const action = chooseBotAction(state, 'bot-1', 'medium');

    expect(action.type).toBe('play');
    if (action.type === 'play') {
      expect(action.cardId).toBe('red-skip');
    }
  });

  it('returns the most common color of a hand', () => {
    const player: Player = {
      id: 'bot-1',
      name: 'Bot 1',
      isHuman: false,
      hand: [
        card('red-1', 'red', 'number', 1),
        card('red-2', 'red', 'number', 2),
        card('blue-1', 'blue', 'number', 1),
        card('wild', 'wild', 'wild')
      ]
    };

    expect(mostCommonColor(player)).toBe('red');
  });
});

describe('randomColor', () => {
  it('returns one of the four Tres colors', () => {
    expect(COLORS).toContain(randomColor(() => 0));
    expect(COLORS).toContain(randomColor(() => 0.99));
  });
});
