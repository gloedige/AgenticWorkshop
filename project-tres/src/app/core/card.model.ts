export type Color = 'red' | 'yellow' | 'green' | 'blue';
export type CardColor = Color | 'wild';
export type CardType =
  | 'number'
  | 'skip'
  | 'reverse'
  | 'draw-two'
  | 'wild'
  | 'wild-draw-four';
export type Difficulty = 'easy' | 'medium' | 'hard';

export const COLORS: readonly Color[] = ['red', 'yellow', 'green', 'blue'];

export interface Card {
  id: string;
  color: CardColor;
  type: CardType;
  value: number | null;
}

export interface Player {
  id: string;
  name: string;
  isHuman: boolean;
  hand: Card[];
  difficulty?: Difficulty;
}

export interface GameConfig {
  playerName?: string;
  botCount: 1 | 2 | 3;
  difficulty?: Difficulty;
  rng?: () => number;
}

export interface TresWindow {
  playerId: string;
  startedAt: number;
  expiresAt: number;
  durationMs: number;
}

export type GameEventType =
  | 'game-started'
  | 'card-played'
  | 'card-drawn'
  | 'penalty-taken'
  | 'turn-ended'
  | 'round-finished'
  | 'no-card'
  | 'tres-called'
  | 'tres-penalty'
  | 'tres-expired';

export interface GameEvent {
  type: GameEventType;
  playerId?: string;
  cardId?: string;
  drawnCount?: number;
}

export interface GameState {
  players: Player[];
  deck: Card[];
  discard: Card[];
  currentColor: Color;
  currentPlayerIndex: number;
  direction: 1 | -1;
  pendingDraw: number;
  status: 'playing' | 'finished';
  winnerId: string | null;
  startPlayerId: string;
  drawnCardId: string | null;
  tresWindow: TresWindow | null;
  turnCount: number;
  rng: () => number;
  lastEvent: GameEvent | null;
}
