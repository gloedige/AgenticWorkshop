import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Card, GameConfig, GameState, Color } from '../core/card.model';
import {
  BOT_TURN_DELAY_MS,
  createGame,
  drawCard,
  endTurn,
  getLegalMoves,
  getWinner,
  isWildCard,
  playCard,
  takePenalty
} from '../core/game-engine';
import { chooseBotAction, randomColor } from '../core/bots';

@Injectable({ providedIn: 'root' })
export class GameService {
  readonly state = signal<GameState | null>(null);
  readonly pendingWild = signal<Card | null>(null);
  readonly rulesOpen = signal(false);
  readonly message = signal('');

  readonly human = computed(
    () => this.state()?.players.find((player) => player.isHuman) ?? null
  );
  readonly humanHand = computed(() => this.human()?.hand ?? []);
  readonly botPlayers = computed(
    () => this.state()?.players.filter((player) => !player.isHuman) ?? []
  );
  readonly currentPlayer = computed(() => {
    const state = this.state();
    return state ? state.players[state.currentPlayerIndex] : null;
  });
  readonly isHumanTurn = computed(() => {
    const state = this.state();
    const human = this.human();
    return (
      !!state &&
      state.status === 'playing' &&
      !!human &&
      state.players[state.currentPlayerIndex].id === human.id
    );
  });
  readonly legalMoveIds = computed<ReadonlySet<string>>(() => {
    const state = this.state();
    const human = this.human();
    if (!state || !human || !this.isHumanTurn()) {
      return new Set<string>();
    }
    return new Set(getLegalMoves(state, human.id).map((card) => card.id));
  });
  readonly topCard = computed(() => {
    const state = this.state();
    return state ? (state.discard[state.discard.length - 1] ?? null) : null;
  });
  readonly currentColor = computed(
    () => this.state()?.currentColor ?? 'red'
  );
  readonly direction = computed(() => this.state()?.direction ?? 1);
  readonly pendingDraw = computed(() => this.state()?.pendingDraw ?? 0);
  readonly deckCount = computed(() => this.state()?.deck.length ?? 0);
  readonly winner = computed(() => {
    const state = this.state();
    return state ? getWinner(state) : null;
  });
  readonly canDraw = computed(() => {
    const state = this.state();
    const human = this.human();
    if (!state || !human || !this.isHumanTurn()) {
      return false;
    }
    if (state.pendingDraw > 0 || state.drawnCardId) {
      return false;
    }
    return getLegalMoves(state, human.id).length === 0;
  });
  readonly canTakePenalty = computed(
    () => this.isHumanTurn() && this.pendingDraw() > 0
  );
  readonly canEndTurn = computed(() => {
    const state = this.state();
    return !!state && this.isHumanTurn() && state.drawnCardId !== null;
  });

  private config: GameConfig | null = null;
  private botTimer: number | null = null;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.destroyRef.onDestroy(() => this.clearBotTimer());
  }

  startGame(config: GameConfig): void {
    this.config = config;
    this.pendingWild.set(null);
    this.rulesOpen.set(false);
    this.applyState(createGame(config));
  }

  newRound(): void {
    if (this.config) {
      this.startGame(this.config);
    }
  }

  isPlayable(cardId: string): boolean {
    return this.legalMoveIds().has(cardId);
  }

  playHumanCard(card: Card): void {
    if (!this.isHumanTurn() || !this.isPlayable(card.id)) {
      return;
    }
    if (isWildCard(card)) {
      this.pendingWild.set(card);
      return;
    }
    const state = this.state();
    const human = this.human();
    if (!state || !human) {
      return;
    }
    this.applyState(playCard(state, human.id, card.id).state);
  }

  chooseColor(color: Color): void {
    const card = this.pendingWild();
    const state = this.state();
    const human = this.human();
    if (!card || !state || !human) {
      return;
    }
    this.pendingWild.set(null);
    this.applyState(playCard(state, human.id, card.id, color).state);
  }

  drawHumanCard(): void {
    const state = this.state();
    const human = this.human();
    if (!state || !human || !this.canDraw()) {
      return;
    }
    this.applyState(drawCard(state, human.id).state);
  }

  takePenalty(): void {
    const state = this.state();
    const human = this.human();
    if (!state || !human || !this.canTakePenalty()) {
      return;
    }
    this.applyState(takePenalty(state, human.id).state);
  }

  endHumanTurn(): void {
    const state = this.state();
    const human = this.human();
    if (!state || !human || !this.canEndTurn()) {
      return;
    }
    this.applyState(endTurn(state, human.id).state);
  }

  openRules(): void {
    this.clearBotTimer();
    this.rulesOpen.set(true);
  }

  closeRules(): void {
    this.rulesOpen.set(false);
    this.scheduleBotTurn();
  }

  private applyState(next: GameState): void {
    this.state.set(next);
    this.updateMessage(next);
    this.scheduleBotTurn();
  }

  private updateMessage(state: GameState): void {
    if (state.status === 'finished') {
      const winner = getWinner(state);
      this.message.set(
        winner?.isHuman
          ? 'Du gewinnst!'
          : `${winner?.name ?? 'Jemand'} gewinnt!`
      );
      return;
    }

    const current = state.players[state.currentPlayerIndex];

    if (state.pendingDraw > 0) {
      this.message.set(
        current.isHuman
          ? `Offene Strafe: ${state.pendingDraw} Karten. Du musst stapeln oder aufnehmen.`
          : `Offene Strafe: ${state.pendingDraw} Karten. ${current.name} muss reagieren.`
      );
      return;
    }

    if (current.isHuman && state.drawnCardId) {
      this.message.set(
        'Du hast eine spielbare Karte gezogen — lege sie oder beende den Zug.'
      );
      return;
    }

    this.message.set(
      current.isHuman ? 'Du bist dran.' : `${current.name} ist dran.`
    );
  }

  private scheduleBotTurn(): void {
    this.clearBotTimer();

    const state = this.state();
    if (!state || state.status !== 'playing' || this.rulesOpen()) {
      return;
    }

    const current = state.players[state.currentPlayerIndex];
    if (current.isHuman) {
      return;
    }

    this.botTimer = window.setTimeout(() => {
      this.botTimer = null;
      this.runBotTurn();
    }, BOT_TURN_DELAY_MS);
  }

  private runBotTurn(): void {
    const state = this.state();
    if (!state || state.status !== 'playing' || this.rulesOpen()) {
      return;
    }

    const bot = state.players[state.currentPlayerIndex];
    if (bot.isHuman) {
      return;
    }

    const action = chooseBotAction(state, bot.id, bot.difficulty ?? 'medium');

    if (action.type === 'play') {
      this.applyState(
        playCard(state, bot.id, action.cardId, action.chosenColor).state
      );
      return;
    }

    if (action.type === 'take-penalty') {
      this.applyState(takePenalty(state, bot.id).state);
      return;
    }

    if (action.type === 'draw') {
      const drawResult = drawCard(state, bot.id);
      this.applyState(drawResult.state);

      const nextState = drawResult.state;
      if (!nextState.drawnCardId) {
        return;
      }
      const currentBot = nextState.players[nextState.currentPlayerIndex];
      const drawn = currentBot.hand.find(
        (card) => card.id === nextState.drawnCardId
      );
      if (!drawn) {
        return;
      }
      const chosenColor = isWildCard(drawn)
        ? randomColor(nextState.rng)
        : undefined;
      this.applyState(
        playCard(nextState, currentBot.id, drawn.id, chosenColor).state
      );
    }
  }

  private clearBotTimer(): void {
    if (this.botTimer !== null) {
      window.clearTimeout(this.botTimer);
      this.botTimer = null;
    }
  }
}
