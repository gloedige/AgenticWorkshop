import {
  Component,
  effect,
  ElementRef,
  inject,
  viewChild
} from '@angular/core';
import { Card, Color, COLORS } from '../../core/card.model';
import { GameService } from '../../services/game.service';
import { CardComponent } from '../card/card.component';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [CardComponent],
  templateUrl: './game-board.component.html',
  styleUrl: './game-board.component.css'
})
export class GameBoardComponent {
  readonly game = inject(GameService);
  readonly colors = COLORS;
  private readonly tresButton =
    viewChild<ElementRef<HTMLButtonElement>>('tresButton');

  constructor() {
    effect(() => {
      const button = this.tresButton();
      if (button && this.game.tresWindowForHuman()) {
        window.setTimeout(() => button.nativeElement.focus(), 0);
      }
    });
  }
  readonly colorNames: Record<Color, string> = {
    red: 'Rot',
    yellow: 'Gelb',
    green: 'Grün',
    blue: 'Blau'
  };
  readonly colorSymbols: Record<Color, string> = {
    red: '●',
    yellow: '▲',
    green: '■',
    blue: '◆'
  };

  playCard(card: Card): void {
    this.game.playHumanCard(card);
  }

  botPosition(index: number): 'left' | 'top' | 'right' {
    const count = this.game.botPlayers().length;
    if (count <= 1) {
      return 'top';
    }
    if (count === 2) {
      return index === 0 ? 'left' : 'right';
    }
    return (['left', 'top', 'right'][index] ?? 'top') as
      | 'left'
      | 'top'
      | 'right';
  }

  colorName(color: Color): string {
    return this.colorNames[color];
  }

  colorSymbol(color: Color): string {
    return this.colorSymbols[color];
  }
}
