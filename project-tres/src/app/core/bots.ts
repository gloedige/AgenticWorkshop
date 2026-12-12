import {
  Card,
  Color,
  COLORS,
  Difficulty,
  GameState,
  Player
} from './card.model';
import {
  getDrawPenalty,
  getLegalMoves,
  getPlayer,
  isWildCard
} from './game-engine';

export type BotAction =
  | { type: 'play'; cardId: string; chosenColor?: Color }
  | { type: 'draw' }
  | { type: 'take-penalty' }
  | { type: 'end-turn' };

export function chooseBotAction(
  state: GameState,
  botId: string,
  difficulty: Difficulty
): BotAction {
  switch (difficulty) {
    case 'easy':
      return chooseRandomBotAction(state, botId);
    case 'hard':
      // Epic 3 will add the genuinely stronger heuristic. Until then the
      // medium heuristic is the safe baseline.
      return chooseMediumBotAction(state, botId);
    case 'medium':
    default:
      return chooseMediumBotAction(state, botId);
  }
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

/**
 * Medium heuristic:
 * - stack the lowest sufficient draw card when a penalty is open,
 * - otherwise prefer action cards and the most common own color,
 * - keep wild cards for later, choose the most common color for them,
 * - use action cards against the next player when they have few cards.
 * Only the bot's own hand and public state are used.
 */
export function chooseMediumBotAction(
  state: GameState,
  botId: string
): BotAction {
  const player = getPlayer(state, botId);
  if (!player) {
    return { type: 'draw' };
  }

  const moves = getLegalMoves(state, botId);
  const mostCommon = mostCommonColor(player);

  if (state.pendingDraw > 0) {
    if (moves.length === 0) {
      return { type: 'take-penalty' };
    }
    const card = [...moves].sort(
      (left, right) => getDrawPenalty(left) - getDrawPenalty(right)
    )[0];
    return {
      type: 'play',
      cardId: card.id,
      chosenColor: isWildCard(card) ? mostCommon : undefined
    };
  }

  if (moves.length === 0) {
    return { type: 'draw' };
  }

  const nextPlayer = getNextPlayer(state);
  const scored = moves
    .map((card) => ({
      card,
      score: scoreMediumCard(card, nextPlayer, mostCommon)
    }))
    .sort(
      (left, right) =>
        right.score - left.score ||
        left.card.id.localeCompare(right.card.id)
    );

  const chosen = scored[0].card;
  return {
    type: 'play',
    cardId: chosen.id,
    chosenColor: isWildCard(chosen) ? mostCommon : undefined
  };
}

export function randomColor(rng: () => number): Color {
  return COLORS[
    Math.min(COLORS.length - 1, Math.floor(rng() * COLORS.length))
  ];
}

export function mostCommonColor(player: Player): Color {
  const counts = new Map<Color, number>();
  for (const card of player.hand) {
    if (card.color !== 'wild') {
      counts.set(card.color, (counts.get(card.color) ?? 0) + 1);
    }
  }

  let best: Color = COLORS[0];
  let bestCount = -1;
  for (const color of COLORS) {
    const count = counts.get(color) ?? 0;
    if (count > bestCount) {
      best = color;
      bestCount = count;
    }
  }
  return best;
}

function getNextPlayer(state: GameState): Player {
  const count = state.players.length;
  const index =
    ((state.currentPlayerIndex + state.direction) % count + count) % count;
  return state.players[index];
}

function scoreMediumCard(
  card: Card,
  nextPlayer: Player,
  mostCommon: Color
): number {
  let score = 0;

  if (card.type === 'number') {
    score += 2;
  } else {
    // The medium heuristic prefers every special card over a number.
    score += 3.5;
  }

  if (card.color !== 'wild' && card.color === mostCommon) {
    score += 1;
  }

  if (nextPlayer.hand.length <= 2) {
    if (
      card.type === 'skip' ||
      card.type === 'reverse' ||
      card.type === 'draw-two'
    ) {
      score += 2;
    }
    if (card.type === 'wild-draw-four') {
      score += 1.5;
    }
  }

  return score;
}

function pickRandom<T>(items: readonly T[], rng: () => number): T {
  return items[
    Math.min(items.length - 1, Math.floor(rng() * items.length))
  ];
}
