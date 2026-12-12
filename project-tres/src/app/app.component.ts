import { Component, inject } from '@angular/core';
import { GameService } from './services/game.service';
import { StartScreenComponent } from './components/start-screen/start-screen.component';
import { GameBoardComponent } from './components/game-board/game-board.component';
import { RulesDialogComponent } from './components/rules-dialog/rules-dialog.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StartScreenComponent, GameBoardComponent, RulesDialogComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  readonly game = inject(GameService);
}
