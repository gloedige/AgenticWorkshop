import { Component, computed, input, output } from '@angular/core';
import { Card, CardColor, CardType } from '../../core/card.model';

const COLOR_NAMES: Record<CardColor, string> = {
  red: 'Rot',
  yellow: 'Gelb',
  green: 'Grün',
  blue: 'Blau',
  wild: 'Wild'
};

const COLOR_SYMBOLS: Record<CardColor, string> = {
  red: '●',
  yellow: '▲',
  green: '■',
  blue: '◆',
  wild: '✦'
};

const TYPE_LABELS: Record<CardType, string> = {
  number: '',
  skip: 'Skip',
  reverse: 'Richtung',
  'draw-two': 'Zieh 2',
  wild: 'Farbe',
  'wild-draw-four': 'Zieh 4'
};

const TYPE_ARIA_LABELS: Record<CardType, string> = {
  number: '',
  skip: 'Aussetzen',
  reverse: 'Richtung wechseln',
  'draw-two': 'Zieh zwei',
  wild: 'Farbwahl',
  'wild-draw-four': 'Farbwahl, zieh vier'
};

const TYPE_CENTERS: Record<CardType, string> = {
  number: '',
  skip: '⊘',
  reverse: '↻',
  'draw-two': '+2',
  wild: '★',
  'wild-draw-four': '+4'
};

const TYPE_TOOLTIPS: Record<CardType, string> = {
  number: '',
  skip: 'Aussetzen: Die nächste Person setzt aus.',
  reverse: 'Richtung: Die Spielrichtung dreht sich.',
  'draw-two':
    'Zieh zwei: Die nächste Person nimmt zwei Karten oder stapelt.',
  wild: 'Wild: Du wählst die neue Farbe.',
  'wild-draw-four':
    'Wild Draw Four: Farbe wählen, die nächste Person nimmt vier Karten oder stapelt.'
};

@Component({
  selector: 'app-card',
  standalone: true,
  templateUrl: './card.component.html',
  styleUrl: './card.component.css'
})
export class CardComponent {
  readonly card = input.required<Card>();
  readonly playable = input(false);
  readonly disabled = input(false);
  readonly muted = input(false);
  readonly cardClick = output<Card>();

  readonly colorName = computed(() => COLOR_NAMES[this.card().color]);
  readonly colorSymbol = computed(() => COLOR_SYMBOLS[this.card().color]);
  readonly centerLabel = computed(() => {
    const card = this.card();
    return card.type === 'number'
      ? String(card.value ?? '')
      : TYPE_CENTERS[card.type];
  });
  readonly typeLabel = computed(() => {
    const card = this.card();
    return card.type === 'number'
      ? String(card.value ?? '')
      : TYPE_LABELS[card.type];
  });
  readonly ariaTypeLabel = computed(() => {
    const card = this.card();
    return card.type === 'number'
      ? String(card.value ?? '')
      : TYPE_ARIA_LABELS[card.type];
  });
  readonly ariaLabel = computed(() => {
    const state = this.playable() ? 'spielbar' : 'nicht spielbar';
    return `${this.colorName()} ${this.ariaTypeLabel()}, ${state}`;
  });
  readonly tooltip = computed(() => {
    const tooltip = TYPE_TOOLTIPS[this.card().type];
    return tooltip || null;
  });
}
