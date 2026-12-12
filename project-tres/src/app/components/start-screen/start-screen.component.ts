import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-start-screen',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './start-screen.component.html',
  styleUrl: './start-screen.component.css'
})
export class StartScreenComponent {
  readonly game = inject(GameService);

  playerName = '';
  botCount: 1 | 2 | 3 = 2;
  readonly botOptions: readonly (1 | 2 | 3)[] = [1, 2, 3];

  setBotCount(count: 1 | 2 | 3): void {
    this.botCount = count;
  }

  start(): void {
    this.game.startGame({
      playerName: this.playerName,
      botCount: this.botCount
    });
  }
}
