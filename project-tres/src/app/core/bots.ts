import {
  Color,
  COLORS,
  Difficulty,
  GameState
} from './card.model';
import { getLegalMoves, isWildCard } from './game-engine';

export type BotAction =
  | { type: 'play'; cardId: string; chosenColor?: Color }
  | { type: 'draw' }
  | { type: 'take-penalty' }
  | { type: 'end-turn' };

/**
 * Epic 1 baseline: a legal random bot. The medium/heavy heuristics are added
 * in Epic 2 and Epic 3; the action shape stays the same.
 */
export function chooseBotAction(
  state: GameState,
  botId: string,
  _difficulty: Difficulty
): BotAction {
  return chooseRandomBotAction(state, botId);
}

export function chooseRandomBotAction(
  state: GameState,
  botId: string
): BotAction {
  const moves = getLegalMoves(state, botId);

  if (state.pendingDraw > 0) {
    if (moves.length > 0) {
      const card = pickRandom(moves, state.rng);
      return {
        type: 'play',
        cardId: card.id,
        chosenColor: isWildCard(card) ? randomColor(state.rng) : undefined
      };
    }
    return { type: 'take-penalty' };
  }

  if (moves.length > 0) {
    const card = pickRandom(moves, state.rng);
    return {
      type: 'play',
      cardId: card.id,
      chosenColor: isWildCard(card) ? randomColor(state.rng) : undefined
    };
  }

  return { type: 'draw' };
}

export function randomColor(rng: () => number): Color {
  return COLORS[
    Math.min(COLORS.length - 1, Math.floor(rng() * COLORS.length))
  ];
}

function pickRandom<T>(items: readonly T[], rng: () => number): T {
  return items[
    Math.min(items.length - 1, Math.floor(rng() * items.length))
  ];
}
