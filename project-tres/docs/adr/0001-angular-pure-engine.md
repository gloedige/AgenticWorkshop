# 0001 - Angular 21 mit reiner, DOM-freier Spiel-Engine

## Status
Akzeptiert

## Kontext
Tres hat umfangreiche Regeln (Matching, Sonderkarten, Stapeln, Ziehen, Nachmischen, Rundenende) und soll in Epic 2/3 um Bots und Schwierigkeitsgrade erweitert werden. Der Nutzer hat Angular + Vitest gewählt. Die Spiellogik muss testbar bleiben und darf nicht in Komponenten verstreut werden.

## Entscheidung
Angular 21 mit Standalone Components und Signals. Die Spiellogik liegt in `src/app/core/` als reine Funktionen/State-Machine ohne DOM- oder Angular-Abhängigkeit. `GameService` hält den Zustand als Signal, orchestriert Bot-Züge/Timer und ruft nur die Engine auf. Unit-Tests laufen mit Vitest über `ng test`.

## Konsequenzen
- **Positiv:** Regeln sind ohne Browser testbar; Grundlage für Multiplayer/weitere Bots.
- **Positiv:** UI und Spiellogik sind klar getrennt.
- **Negativ:** Mehr Setup (Angular-CLI, Vitest) als bei einer Vanilla-Lösung.
- **Negativ:** `GameService` enthält die Turn-Orchestrierung; bei Epic 3 muss sie bei einer Server-/Multiplayer-Variante wiederverwendet oder ausgelagert werden.
