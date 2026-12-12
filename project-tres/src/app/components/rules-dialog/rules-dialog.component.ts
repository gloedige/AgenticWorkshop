import { Component, HostListener, inject } from '@angular/core';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-rules-dialog',
  standalone: true,
  templateUrl: './rules-dialog.component.html',
  styleUrl: './rules-dialog.component.css'
})
export class RulesDialogComponent {
  readonly game = inject(GameService);

  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    if (this.game.rulesOpen()) {
      this.game.closeRules();
    }
  }
}
