# 0004 - Mini-Games im gemeinsamen Aufgaben-Dialog mit Session-Lifecycle

## Status
Akzeptiert

## Kontext
`memory` und `speedclick` brauchen eigene Interaktionszustände (Timer, aufgedeckte Karten, Klickreihenfolge), müssen sich aber wie die Quiz-Typen in die bestehende Dialog-, Belohnungs- und Freischaltlogik einfügen und bei Abbruch sauber aufräumen.

## Entscheidung
Beide Typen werden im bestehenden Aufgaben-`<dialog>` gerendert und teilen sich `solveActiveStage()`. Jeder Typ hält eine eigene Session (`speedclickSession` / `memorySession`) mit Timer- bzw. Timeout-IDs; `cleanupDialog()` stoppt beide. `speedclick` nutzt ein Raster aus zufällig verteilten, nummerierten Buttons, ein 15-Sekunden-Intervall und einen „Ohne Zeitdruck"-Modus. `memory` nutzt ein 4×4-Kartenraster mit acht Paaren und einer kurzen Verzögerung beim Zurückdrehen falscher Paare.

## Konsequenzen
- **Positiv:** Einheitliche Freischaltung, Belohnung und Fokuslogik für alle Aufgabentypen.
- **Positiv:** Timer und Timeouts werden bei Escape, Schließen oder Lösen zuverlässig beendet.
- **Negativ:** `app.js` enthält jetzt die UI-Zustände beider Spiele; bei weiteren Aufgabentypen sollte die Spiellogik in eigene Module ausgelagert werden.
