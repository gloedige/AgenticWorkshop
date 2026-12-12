import { describe, expect, it } from 'vitest';
import { Card, CardColor, CardType, Color, GameState, Player } from './card.model';
import { createDeck } from './deck';
import {
  callTres,
  createGame,
  drawCard,
  endTurn,
  getLegalMoves,
  getTopCard,
  HAND_SIZE,
  playCard,
  reshuffleDiscard,
  resolveTresTimeout,
  takePenalty,
  TRES_WINDOW_MS
} from './game-engine';

function card(
  id: string,
  color: CardColor,
  type: CardType,
  value: number | null = null
): Card {
  return { id, color, type, value };
}

interface StateOptions {
  humanHand?: Card[];
  botHand?: Card[];
  top?: Card;
  discard?: Card[];
  deck?: Card[];
  currentColor?: Color;
  pendingDraw?: number;
  currentPlayerIndex?: number;
  direction?: 1 | -1;
  players?: Player[];
}

function makeState(options: StateOptions = {}): GameState {
  const human: Player = {
    id: 'human',
    name: 'Du',
    isHuman: true,
    hand: options.humanHand ?? []
  };
  const bot: Player = {
    id: 'bot-1',
    name: 'Bot 1',
    isHuman: false,
    hand: options.botHand ?? [],
    difficulty: 'medium'
  };
  const players = options.players ?? [human, bot];
  const humanPlayer = players.find((player) => player.isHuman);
  const botPlayer = players.find((player) => !player.isHuman);

  if (humanPlayer && options.humanHand) {
    humanPlayer.hand = options.humanHand;
  }
  if (botPlayer && options.botHand) {
    botPlayer.hand = options.botHand;
  }

  return {
    players,
    deck: options.deck ?? [],
    discard: options.discard ?? [options.top ?? card('top-red-7', 'red', 'number', 7)],
    currentColor: options.currentColor ?? 'red',
    currentPlayerIndex: options.currentPlayerIndex ?? 0,
    direction: options.direction ?? 1,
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

describe('deck', () => {
  it('creates the full 108-card Tres deck', () => {
    const deck = createDeck();

    expect(deck).toHaveLength(108);
    expect(new Set(deck.map((entry) => entry.id)).size).toBe(108);
    expect(
      deck.filter(
        (entry) =>
          entry.color === 'red' && entry.type === 'number' && entry.value === 0
      )
    ).toHaveLength(1);
    expect(
      deck.filter(
        (entry) =>
          entry.color === 'red' && entry.type === 'number' && entry.value === 7
      )
    ).toHaveLength(2);
    expect(deck.filter((entry) => entry.type === 'wild')).toHaveLength(4);
    expect(deck.filter((entry) => entry.type === 'wild-draw-four')).toHaveLength(
      4
    );
  });
});

describe('createGame', () => {
  it('deals seven cards to every player and starts with a number card', () => {
    const game = createGame({ botCount: 2, rng: () => 0.42 });

    expect(game.players).toHaveLength(3);
    game.players.forEach((player) => {
      expect(player.hand).toHaveLength(HAND_SIZE);
    });
    expect(getTopCard(game).type).toBe('number');
    expect(
      game.players.reduce((sum, player) => sum + player.hand.length, 0) +
        game.deck.length +
        game.discard.length
    ).toBe(108);
    expect(game.startPlayerId).toBe(game.players[game.currentPlayerIndex].id);
  });
});

describe('getLegalMoves', () => {
  it('allows color, number, action type and wild matches', () => {
    const state = makeState({
      top: card('top-red-7', 'red', 'number', 7),
      humanHand: [
        card('red-3', 'red', 'number', 3),
        card('blue-7', 'blue', 'number', 7),
        card('blue-skip', 'blue', 'skip'),
        card('wild', 'wild', 'wild')
      ]
    });

    const legal = getLegalMoves(state, 'human').map((entry) => entry.id);

    expect(legal).toContain('red-3');
    expect(legal).toContain('blue-7');
    expect(legal).toContain('wild');
    expect(legal).not.toContain('blue-skip');
  });

  it('allows an action card with the same symbol across colors', () => {
    const state = makeState({
      top: card('top-red-skip', 'red', 'skip'),
      humanHand: [card('blue-skip', 'blue', 'skip')]
    });

    expect(getLegalMoves(state, 'human').map((entry) => entry.id)).toEqual([
      'blue-skip'
    ]);
  });

  it('only allows sufficient draw cards while a penalty is open', () => {
    const state = makeState({
      top: card('top-draw-two', 'blue', 'draw-two'),
      pendingDraw: 2,
      humanHand: [
        card('red-draw-two', 'red', 'draw-two'),
        card('red-3', 'red', 'number', 3),
        card('wild-draw-four', 'wild', 'wild-draw-four')
      ]
    });

    expect(getLegalMoves(state, 'human').map((entry) => entry.id)).toEqual(
      expect.arrayContaining(['red-draw-two', 'wild-draw-four'])
    );
    expect(getLegalMoves(state, 'human').map((entry) => entry.id)).not.toContain(
      'red-3'
    );
  });

  it('does not allow draw two on a wild draw four penalty', () => {
    const state = makeState({
      top: card('top-wild-four', 'wild', 'wild-draw-four'),
      pendingDraw: 4,
      humanHand: [card('red-draw-two', 'red', 'draw-two')]
    });

    expect(getLegalMoves(state, 'human')).toHaveLength(0);
  });
});

describe('playCard', () => {
  it('removes the card, updates the discard pile and advances the turn', () => {
    const state = makeState({
      humanHand: [
        card('red-3', 'red', 'number', 3),
        card('blue-5', 'blue', 'number', 5)
      ],
      botHand: [card('bot-card', 'blue', 'number', 1)]
    });

    const result = playCard(state, 'human', 'red-3');

    expect(result.event.type).toBe('card-played');
    expect(result.state.discard.at(-1)?.id).toBe('red-3');
    expect(result.state.players[0].hand).toHaveLength(1);
    expect(result.state.currentPlayerIndex).toBe(1);
    expect(result.state.currentColor).toBe('red');
  });

  it('applies skip by advancing two players', () => {
    const players: Player[] = [
      { id: 'human', name: 'Du', isHuman: true, hand: [] },
      { id: 'bot-1', name: 'Bot 1', isHuman: false, hand: [] },
      { id: 'bot-2', name: 'Bot 2', isHuman: false, hand: [] }
    ];
    const state = makeState({
      players,
      humanHand: [
        card('red-skip', 'red', 'skip'),
        card('blue-1', 'blue', 'number', 1)
      ],
      currentPlayerIndex: 0
    });

    const result = playCard(state, 'human', 'red-skip');

    expect(result.state.currentPlayerIndex).toBe(2);
  });

  it('reverses direction with three players and behaves like skip with two', () => {
    const players: Player[] = [
      { id: 'human', name: 'Du', isHuman: true, hand: [] },
      { id: 'bot-1', name: 'Bot 1', isHuman: false, hand: [] },
      { id: 'bot-2', name: 'Bot 2', isHuman: false, hand: [] }
    ];
    const threePlayerState = makeState({
      players,
      humanHand: [
        card('red-reverse', 'red', 'reverse'),
        card('blue-1', 'blue', 'number', 1)
      ]
    });

    const three = playCard(threePlayerState, 'human', 'red-reverse');
    expect(three.state.direction).toBe(-1);
    expect(three.state.currentPlayerIndex).toBe(2);

    const twoPlayerState = makeState({
      humanHand: [
        card('red-reverse', 'red', 'reverse'),
        card('blue-1', 'blue', 'number', 1)
      ]
    });
    const two = playCard(twoPlayerState, 'human', 'red-reverse');
    expect(two.state.currentPlayerIndex).toBe(0);
  });

  it('opens a draw-two penalty', () => {
    const state = makeState({
      humanHand: [
        card('red-draw-two', 'red', 'draw-two'),
        card('blue-1', 'blue', 'number', 1)
      ]
    });

    const result = playCard(state, 'human', 'red-draw-two');

    expect(result.state.pendingDraw).toBe(2);
    expect(result.state.currentPlayerIndex).toBe(1);
  });

  it('requires and applies a chosen color for wild cards', () => {
    const state = makeState({
      humanHand: [card('wild', 'wild', 'wild'), card('blue-1', 'blue', 'number', 1)]
    });

    expect(() => playCard(state, 'human', 'wild')).toThrow(
      'A wild card needs a chosen color'
    );

    const result = playCard(state, 'human', 'wild', 'green');
    expect(result.state.currentColor).toBe('green');
    expect(result.state.discard.at(-1)?.type).toBe('wild');
  });

  it('opens a wild draw four penalty', () => {
    const state = makeState({
      humanHand: [
        card('wild-four', 'wild', 'wild-draw-four'),
        card('blue-1', 'blue', 'number', 1)
      ]
    });

    const result = playCard(state, 'human', 'wild-four', 'yellow');

    expect(result.state.pendingDraw).toBe(4);
    expect(result.state.currentColor).toBe('yellow');
  });

  it('stacks draw penalties and then allows the penalty to be taken', () => {
    const state = makeState({
      humanHand: [
        card('wild-four', 'wild', 'wild-draw-four'),
        card('blue-1', 'blue', 'number', 1)
      ],
      botHand: [
        card('red-draw-two', 'red', 'draw-two'),
        card('wild-four-2', 'wild', 'wild-draw-four')
      ],
      top: card('top-draw-two', 'blue', 'draw-two'),
      pendingDraw: 2
    });

    const stacked = playCard(state, 'human', 'wild-four', 'green');
    expect(stacked.state.pendingDraw).toBe(6);

    const botLegal = getLegalMoves(stacked.state, 'bot-1').map(
      (entry) => entry.id
    );
    expect(botLegal).toEqual(['wild-four-2']);

    const botState = {
      ...stacked.state,
      deck: [
        card('d1', 'red', 'number', 1),
        card('d2', 'blue', 'number', 2),
        card('d3', 'green', 'number', 3),
        card('d4', 'yellow', 'number', 4),
        card('d5', 'red', 'number', 5),
        card('d6', 'blue', 'number', 6)
      ]
    };
    const penalty = takePenalty(botState, 'bot-1');

    expect(penalty.state.players[1].hand).toHaveLength(8);
    expect(penalty.state.pendingDraw).toBe(0);
    expect(penalty.state.currentPlayerIndex).toBe(0);
  });

  it('declares the winner when the last card is played', () => {
    const state = makeState({
      humanHand: [card('red-3', 'red', 'number', 3)]
    });

    const result = playCard(state, 'human', 'red-3');

    expect(result.state.status).toBe('finished');
    expect(result.state.winnerId).toBe('human');
    expect(result.state.pendingDraw).toBe(0);
    expect(result.event.type).toBe('round-finished');
  });

  it('does not apply a draw penalty when the last card is a draw card', () => {
    const state = makeState({
      humanHand: [card('red-draw-two', 'red', 'draw-two')]
    });

    const result = playCard(state, 'human', 'red-draw-two');

    expect(result.state.status).toBe('finished');
    expect(result.state.pendingDraw).toBe(0);
  });
});

describe('drawing and reshuffling', () => {
  it('draws a playable card and keeps the turn open', () => {
    const state = makeState({
      humanHand: [card('blue-1', 'blue', 'number', 1)],
      deck: [card('red-9', 'red', 'number', 9)]
    });

    const result = drawCard(state, 'human');

    expect(result.state.players[0].hand).toHaveLength(2);
    expect(result.state.drawnCardId).toBe('red-9');
    expect(result.state.currentPlayerIndex).toBe(0);
  });

  it('ends the turn after an unplayable draw', () => {
    const state = makeState({
      humanHand: [card('blue-1', 'blue', 'number', 1)],
      deck: [card('green-9', 'green', 'number', 9)]
    });

    const result = drawCard(state, 'human');

    expect(result.state.drawnCardId).toBeNull();
    expect(result.state.currentPlayerIndex).toBe(1);
  });

  it('rejects drawing while a playable card exists', () => {
    const state = makeState({
      humanHand: [card('red-3', 'red', 'number', 3)],
      deck: [card('green-9', 'green', 'number', 9)]
    });

    expect(() => drawCard(state, 'human')).toThrow(
      'A playable card exists; drawing is not allowed'
    );
  });

  it('ends the turn for a drawn playable card', () => {
    const state = makeState({
      humanHand: [
        card('blue-1', 'blue', 'number', 1),
        card('red-9', 'red', 'number', 9)
      ]
    });
    state.drawnCardId = 'red-9';

    const result = endTurn(state, 'human');

    expect(result.state.drawnCardId).toBeNull();
    expect(result.state.currentPlayerIndex).toBe(1);
  });

  it('reshuffles the discard pile when the deck is empty', () => {
    const state = makeState({
      humanHand: [card('blue-1', 'blue', 'number', 1)],
      discard: [
        card('top-red-7', 'red', 'number', 7),
        card('old-1', 'green', 'number', 1),
        card('old-2', 'yellow', 'number', 2)
      ]
    });
    state.deck = [];

    expect(reshuffleDiscard(state)).toBe(true);
    expect(state.discard).toHaveLength(1);
    expect(state.deck).toHaveLength(2);
  });
});

describe('Tres call', () => {
  it('opens a window when the human plays the penultimate card', () => {
    const state = makeState({
      humanHand: [
        card('red-3', 'red', 'number', 3),
        card('blue-1', 'blue', 'number', 1)
      ]
    });

    const result = playCard(state, 'human', 'red-3', undefined, 1000);

    expect(result.state.tresWindow).toEqual({
      playerId: 'human',
      startedAt: 1000,
      expiresAt: 1000 + TRES_WINDOW_MS,
      durationMs: TRES_WINDOW_MS
    });
  });

  it('lets a bot call automatically without a window', () => {
    const state = makeState({
      currentPlayerIndex: 1,
      botHand: [
        card('red-3', 'red', 'number', 3),
        card('blue-1', 'blue', 'number', 1)
      ]
    });

    const result = playCard(state, 'bot-1', 'red-3', undefined, 1000);

    expect(result.state.tresWindow).toBeNull();
    expect(result.event.type).toBe('tres-called');
    expect(result.event.playerId).toBe('bot-1');
  });

  it('clears the window when the human calls Tres in time', () => {
    const state = makeState({
      humanHand: [
        card('red-3', 'red', 'number', 3),
        card('blue-1', 'blue', 'number', 1)
      ]
    });
    const played = playCard(state, 'human', 'red-3', undefined, 1000);

    const called = callTres(played.state, 'human', 1200);

    expect(called.state.tresWindow).toBeNull();
    expect(called.event.type).toBe('tres-called');
  });

  it('adds two penalty cards when the window expires', () => {
    const state = makeState({
      humanHand: [
        card('red-3', 'red', 'number', 3),
        card('blue-1', 'blue', 'number', 1)
      ],
      deck: [
        card('d1', 'blue', 'number', 1),
        card('d2', 'green', 'number', 2)
      ]
    });
    const played = playCard(state, 'human', 'red-3', undefined, 1000);

    const resolved = resolveTresTimeout(played.state, 'human');

    expect(resolved.state.tresWindow).toBeNull();
    expect(resolved.state.players[0].hand).toHaveLength(3);
    expect(resolved.event.type).toBe('tres-penalty');
    expect(resolved.event.drawnCount).toBe(2);
  });

  it('does not penalize when the hand is no longer at one card', () => {
    const state = makeState({
      humanHand: [
        card('red-3', 'red', 'number', 3),
        card('blue-1', 'blue', 'number', 1)
      ]
    });
    const played = playCard(state, 'human', 'red-3', undefined, 1000);
    played.state.players[0].hand.push(card('extra', 'red', 'number', 9));

    const resolved = resolveTresTimeout(played.state, 'human');

    expect(resolved.state.players[0].hand).toHaveLength(2);
    expect(resolved.state.tresWindow).toBeNull();
    expect(resolved.event.type).toBe('tres-expired');
  });

  it('treats a too-late call as a penalty', () => {
    const state = makeState({
      humanHand: [
        card('red-3', 'red', 'number', 3),
        card('blue-1', 'blue', 'number', 1)
      ],
      deck: [
        card('d1', 'blue', 'number', 1),
        card('d2', 'green', 'number', 2)
      ]
    });
    const played = playCard(state, 'human', 'red-3', undefined, 1000);

    const late = callTres(played.state, 'human', 5000);

    expect(late.state.tresWindow).toBeNull();
    expect(late.event.type).toBe('tres-penalty');
  });
});
