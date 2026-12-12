import {
  Card,
  Color,
  COLORS,
  GameConfig,
  GameEvent,
  GameState,
  Player
} from './card.model';
import { createDeck, shuffle } from './deck';

export const HAND_SIZE = 7;
export const BOT_TURN_DELAY_MS = 700;
export const TRES_WINDOW_MS = 3000;
export const TRES_PENALTY = 2;

export function getPlayer(state: GameState, playerId: string): Player | undefined {
  return state.players.find((player) => player.id === playerId);
}

export function getCurrentPlayer(state: GameState): Player {
  return state.players[state.currentPlayerIndex];
}

export function getTopCard(state: GameState): Card {
  const top = state.discard[state.discard.length - 1];
  if (!top) {
    throw new Error('Discard pile is empty');
  }
  return top;
}

export function isWildCard(card: Card): boolean {
  return card.type === 'wild' || card.type === 'wild-draw-four';
}

export function getDrawPenalty(card: Card): number {
  if (card.type === 'draw-two') {
    return 2;
  }
  if (card.type === 'wild-draw-four') {
    return 4;
  }
  return 0;
}

export function createGame(config: GameConfig): GameState {
  const rng = typeof config.rng === 'function' ? config.rng : Math.random;
  let deck = shuffle(createDeck(), rng);
  const players: Player[] = [];
  const playerName = (config.playerName ?? '').trim().slice(0, 20) || 'Du';
  const botCount = Math.min(3, Math.max(1, Number(config.botCount) || 2));
  const difficulty = config.difficulty ?? 'medium';

  players.push({
    id: 'human',
    name: playerName,
    isHuman: true,
    hand: []
  });

  for (let index = 1; index <= botCount; index += 1) {
    players.push({
      id: `bot-${index}`,
      name: `Bot ${index}`,
      isHuman: false,
      hand: [],
      difficulty
    });
  }

  for (const player of players) {
    player.hand = deck.splice(0, HAND_SIZE);
  }

  let startCard: Card;
  while (true) {
    const candidate = deck.pop();
    if (!candidate) {
      throw new Error('Deck exhausted while choosing a start card');
    }
    if (candidate.type === 'number') {
      startCard = candidate;
      break;
    }
    deck.push(candidate);
    deck = shuffle(deck, rng);
  }

  const currentPlayerIndex = Math.min(
    players.length - 1,
    Math.floor(rng() * players.length)
  );
  const startPlayerId = players[currentPlayerIndex].id;

  return {
    players,
    deck,
    discard: [startCard],
    currentColor: startCard.color as Color,
    currentPlayerIndex,
    direction: 1,
    pendingDraw: 0,
    status: 'playing',
    winnerId: null,
    startPlayerId,
    drawnCardId: null,
    tresWindow: null,
    turnCount: 0,
    rng,
    lastEvent: { type: 'game-started', playerId: startPlayerId }
  };
}

export function getLegalMoves(state: GameState, playerId: string): Card[] {
  if (state.status !== 'playing') {
    return [];
  }

  const player = getPlayer(state, playerId);
  if (!player) {
    return [];
  }

  const top = getTopCard(state);

  if (state.pendingDraw > 0) {
    const topPenalty = getDrawPenalty(top);
    return player.hand.filter((card) => getDrawPenalty(card) >= topPenalty && getDrawPenalty(card) > 0);
  }

  return player.hand.filter((card) => {
    if (isWildCard(card)) {
      return true;
    }
    if (card.color === state.currentColor) {
      return true;
    }
    if (card.type === 'number' && top.type === 'number') {
      return card.value === top.value;
    }
    return card.type === top.type && card.type !== 'number';
  });
}

export function playCard(
  state: GameState,
  playerId: string,
  cardId: string,
  chosenColor?: Color,
  now: number = Date.now()
): { state: GameState; event: GameEvent } {
  const currentPlayer = assertCurrentPlayer(state, playerId);
  const card = currentPlayer.hand.find((entry) => entry.id === cardId);
  if (!card) {
    throw new Error('Card is not in the current player hand');
  }
  if (!getLegalMoves(state, playerId).some((entry) => entry.id === cardId)) {
    throw new Error('Card is not playable');
  }
  if (isWildCard(card) && !chosenColor) {
    throw new Error('A wild card needs a chosen color');
  }
  if (chosenColor && !COLORS.includes(chosenColor)) {
    throw new Error('Invalid color');
  }

  const next = cloneState(state);
  const player = getPlayer(next, playerId);
  if (!player) {
    throw new Error('Player not found');
  }

  const cardIndex = player.hand.findIndex((entry) => entry.id === cardId);
  const [played] = player.hand.splice(cardIndex, 1);
  next.discard.push(played);
  next.drawnCardId = null;
  next.currentColor = isWildCard(played)
    ? (chosenColor as Color)
    : (played.color as Color);
  next.turnCount += 1;

  if (player.hand.length === 0) {
    next.status = 'finished';
    next.winnerId = player.id;
    next.pendingDraw = 0;
    next.tresWindow = null;
    next.lastEvent = { type: 'round-finished', playerId, cardId };
    return { state: next, event: next.lastEvent };
  }

  if (player.hand.length === 1 && player.isHuman) {
    next.tresWindow = {
      playerId: player.id,
      startedAt: now,
      expiresAt: now + TRES_WINDOW_MS,
      durationMs: TRES_WINDOW_MS
    };
  }

  applySpecialEffect(next, played);
  next.lastEvent =
    player.hand.length === 1 && !player.isHuman
      ? { type: 'tres-called', playerId, cardId }
      : { type: 'card-played', playerId, cardId };
  return { state: next, event: next.lastEvent };
}

export function callTres(
  state: GameState,
  playerId: string,
  now: number = Date.now()
): { state: GameState; event: GameEvent } {
  const window = state.tresWindow;
  if (!window || window.playerId !== playerId) {
    throw new Error('There is no Tres window for this player');
  }

  if (now > window.expiresAt) {
    return resolveTresTimeout(state, playerId);
  }

  const next = cloneState(state);
  next.tresWindow = null;
  next.lastEvent = { type: 'tres-called', playerId };
  return { state: next, event: next.lastEvent };
}

export function resolveTresTimeout(
  state: GameState,
  playerId: string
): { state: GameState; event: GameEvent } {
  const window = state.tresWindow;
  if (!window || window.playerId !== playerId) {
    throw new Error('There is no Tres window for this player');
  }

  const next = cloneState(state);
  const player = getPlayer(next, playerId);
  if (!player) {
    throw new Error('Player not found');
  }

  next.tresWindow = null;

  if (player.hand.length !== 1) {
    next.lastEvent = { type: 'tres-expired', playerId };
    return { state: next, event: next.lastEvent };
  }

  let drawn = 0;
  for (let index = 0; index < TRES_PENALTY; index += 1) {
    const card = drawOne(next);
    if (!card) {
      break;
    }
    player.hand.push(card);
    drawn += 1;
  }

  next.lastEvent = { type: 'tres-penalty', playerId, drawnCount: drawn };
  return { state: next, event: next.lastEvent };
}

export function drawCard(
  state: GameState,
  playerId: string
): { state: GameState; event: GameEvent } {
  assertCurrentPlayer(state, playerId);
  if (state.pendingDraw > 0) {
    throw new Error('A draw penalty is open; stack or take the penalty');
  }
  if (state.drawnCardId) {
    throw new Error('The drawn card must be played or the turn ended');
  }
  if (getLegalMoves(state, playerId).length > 0) {
    throw new Error('A playable card exists; drawing is not allowed');
  }

  const next = cloneState(state);
  const player = getPlayer(next, playerId);
  if (!player) {
    throw new Error('Player not found');
  }

  const drawn = drawOne(next);
  if (!drawn) {
    advanceTurn(next, 1);
    next.lastEvent = { type: 'no-card', playerId };
    return { state: next, event: next.lastEvent };
  }

  player.hand.push(drawn);
  const playable = getLegalMoves(next, playerId).some((card) => card.id === drawn.id);

  if (playable) {
    next.drawnCardId = drawn.id;
  } else {
    advanceTurn(next, 1);
  }

  next.lastEvent = { type: 'card-drawn', playerId, cardId: drawn.id };
  return { state: next, event: next.lastEvent };
}

export function endTurn(
  state: GameState,
  playerId: string
): { state: GameState; event: GameEvent } {
  assertCurrentPlayer(state, playerId);
  if (!state.drawnCardId) {
    throw new Error('There is no drawn card to end the turn for');
  }

  const next = cloneState(state);
  next.drawnCardId = null;
  advanceTurn(next, 1);
  next.lastEvent = { type: 'turn-ended', playerId };
  return { state: next, event: next.lastEvent };
}

export function takePenalty(
  state: GameState,
  playerId: string
): { state: GameState; event: GameEvent } {
  assertCurrentPlayer(state, playerId);
  if (state.pendingDraw <= 0) {
    throw new Error('There is no open draw penalty');
  }

  const next = cloneState(state);
  const player = getPlayer(next, playerId);
  if (!player) {
    throw new Error('Player not found');
  }

  const count = next.pendingDraw;
  let drawn = 0;
  for (let index = 0; index < count; index += 1) {
    const card = drawOne(next);
    if (!card) {
      break;
    }
    player.hand.push(card);
    drawn += 1;
  }

  next.pendingDraw = 0;
  advanceTurn(next, 1);
  next.lastEvent = { type: 'penalty-taken', playerId, drawnCount: drawn };
  return { state: next, event: next.lastEvent };
}

export function reshuffleDiscard(state: GameState): boolean {
  if (state.discard.length <= 1) {
    return false;
  }

  const top = state.discard[state.discard.length - 1];
  const rest = state.discard.slice(0, -1);
  state.discard = [top];
  state.deck = shuffle([...state.deck, ...rest], state.rng);
  return true;
}

export function advanceTurn(state: GameState, steps = 1): void {
  const playerCount = state.players.length;
  state.currentPlayerIndex =
    ((state.currentPlayerIndex + state.direction * steps) % playerCount +
      playerCount) %
    playerCount;
}

export function getWinner(state: GameState): Player | null {
  if (state.status !== 'finished' || !state.winnerId) {
    return null;
  }
  return getPlayer(state, state.winnerId) ?? null;
}

function assertCurrentPlayer(state: GameState, playerId: string): Player {
  if (state.status !== 'playing') {
    throw new Error('The game is already finished');
  }
  const current = getCurrentPlayer(state);
  if (current.id !== playerId) {
    throw new Error('It is not this player turn');
  }
  return current;
}

function applySpecialEffect(state: GameState, card: Card): void {
  switch (card.type) {
    case 'skip':
      advanceTurn(state, 2);
      break;
    case 'reverse':
      if (state.players.length === 2) {
        advanceTurn(state, 2);
      } else {
        state.direction = state.direction === 1 ? -1 : 1;
        advanceTurn(state, 1);
      }
      break;
    case 'draw-two':
      state.pendingDraw += 2;
      advanceTurn(state, 1);
      break;
    case 'wild-draw-four':
      state.pendingDraw += 4;
      advanceTurn(state, 1);
      break;
    default:
      advanceTurn(state, 1);
  }
}

function drawOne(state: GameState): Card | null {
  if (state.deck.length === 0) {
    reshuffleDiscard(state);
  }
  return state.deck.pop() ?? null;
}

function cloneState(state: GameState): GameState {
  return {
    ...state,
    players: state.players.map((player) => ({
      ...player,
      hand: player.hand.slice()
    })),
    deck: state.deck.slice(),
    discard: state.discard.slice(),
    tresWindow: state.tresWindow ? { ...state.tresWindow } : null
  };
}
