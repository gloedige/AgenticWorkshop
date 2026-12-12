# Spec 4 – tres (gehärtete Umsetzungs-Spec)

## Meta

- **Nummer:** 4
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen – Umsetzungsgrundlage (Bestätigung des Nutzers steht noch aus)
- **Quelle:** `spec1.md`, `spec2.md`, `spec3.md` (Grill-Runden 1–3)

## Ausgangslage

Der rohe Plan (`projektbeschreibung/tres-plan.md`) ist in drei Grill-Runden vollständig gehärtet. Stack, Epic-Zuschnitt, Bot-Schwierigkeiten, Kartendesign, Layout, Start-Screen, Startspieler, „Tres!“-Timing und Testumfang sind entschieden. Diese Datei konsolidiert alles zu einer Arbeitsgrundlage für `/implement-spec`.

## Zielbild

Ein digitales Shedding-Kartenspiel im Browser: **1 menschliche Person gegen 1–3 Bots**. Wer zuerst alle Handkarten loswird, gewinnt die Runde. Sonderkarten (Skip, Reverse, Draw Two, Wild, Wild Draw Four) drehen den Spielverlauf, Draw-Karten lassen sich stapeln, und der **„Tres!“-Ruf** warnt vor der letzten Karte. Eine Partie dauert wenige Minuten; es gibt keine Persistenz über Runden/Sitzungen hinweg.

## Stack & Architektur

- **Angular 21** (globales CLI 21.2.11), **Standalone Components**, **Signals**, **Vitest** als Testrunner (`ng test`).
- **Spiellogik DOM- und Angular-frei** in `src/app/core/` als reine Funktionen / State-Machine: `State rein → neuer State + Events raus`.
- `GameService` (Angular) hält den Spielzustand als Signal, orchestriert Bot-Züge und Timer und stellt UI-Aktionen bereit.
- UI in Komponenten; keine Regel-Logik in Klick-Handlern oder Komponenten.
- Sichtbare Texte Deutsch; Code/Bezeichner Englisch.
- Keine Backend-Abhängigkeit für Epic 1–3.

### Vorgeschlagene Struktur

```
project-tres/
├── angular.json, package.json, tsconfig*.json
├── src/
│   ├── main.ts
│   ├── styles.css
│   └── app/
│       ├── app.component.ts
│       ├── core/
│       │   ├── card.model.ts        # Card, Color, CardType, Player
│       │   ├── deck.ts              # createDeck, shuffle, reshuffle
│       │   ├── game-engine.ts       # createGame, playCard, drawCard, …
│       │   ├── bots.ts              # Bot-Entscheidungen je Schwierigkeit
│       │   └── *.spec.ts            # Vitest-Tests
│       ├── services/game.service.ts # Signals, Timer, Turn-Orchestrierung
│       ├── components/
│       │   ├── start-screen/
│       │   ├── game-board/
│       │   ├── player-hand/
│       │   ├── bot-seat/
│       │   ├── card/
│       │   ├── piles/
│       │   ├── color-picker/
│       │   ├── rules-dialog/
│       │   ├── tres-countdown/
│       │   └── win-screen/
│       └── app.routes.ts (falls nötig; sonst Single-Page-State)
├── specs/            # spec1–spec4
├── docs/adr/         # Architektur-Entscheidungen
└── CHANGELOG.md
```

## Spielregeln (verbindlich)

### Spielaufbau

- 1 Mensch + 1–3 Bots (2–4 Spieler gesamt); Default 2 Bots.
- Jede Person startet mit **7 Handkarten**; Rest ist Nachziehstapel; eine Karte offen als Ablage.
- Startkarte ist **immer eine Zahlkarte**. Ist die gezogene Startkarte eine Sonderkarte, kommt sie zurück, es wird gemischt und neu gezogen.
- Startspieler ist **zufällig** und wird sichtbar angekündigt.

### Züge

- Eine Karte ist spielbar, wenn sie in **Farbe ODER Zahl/Symbol** zur obersten Ablagekarte passt oder eine **Wild-Karte** ist.
- **Ziehen** ist nur erlaubt, wenn keine Karte passt und keine offene Strafe liegt. Es wird genau eine Karte gezogen. Passt sie, darf sie sofort gespielt werden; sonst endet der Zug.
- Bei offener Strafe gibt es nur zwei Optionen: **stapeln** oder **Strafe aufnehmen**. Andere Karten sind nicht legbar; „Karte ziehen“ ist nicht verfügbar.

### Sonderkarten

- **Skip:** nächste Person setzt aus.
- **Reverse:** Richtung dreht; bei 2 Spielern wirkt es wie Skip.
- **Draw Two:** nächste Person nimmt 2 Karten oder stapelt; danach setzt sie aus.
- **Wild:** Farbe frei wählbar.
- **Wild Draw Four:** Farbe frei wählbar; nächste Person nimmt 4 Karten oder stapelt; danach setzt sie aus. Immer legbar, keine Challenge.
- **Stapeln:** Draw Two auf Draw Two; Wild Draw Four auf Draw Two; Wild Draw Four auf Wild Draw Four. **Draw Two auf Wild Draw Four ist verboten.** Strafen addieren sich; die zuletzt gelegte Karte bestimmt die Farbe (bei Wild per Farbwahl).
- **Strafe aufnehmen:** N Karten ziehen, aussetzen, Strafe erledigt.

### „Tres!“

- Nach dem Legen der **vorletzten** Karte öffnet sich für die menschliche Person ein **3-s-Countdown** mit „Tres!“-Button.
- Der nächste Spieler beginnt erst nach Ablauf des Countdowns.
- Klick auf „Tres!“ stoppt den Countdown; die Person ist sicher.
- Läuft der Countdown ab, zieht die Person **2 Strafkarten**, danach geht es weiter.
- Ändert sich die Handkartenzahl vorher durch eine Strafe, verschwindet der Button/verfällt der Ruf.
- Bots rufen „Tres!“ automatisch und korrekt.

### Rundenende & Stapel

- Wer zuerst 0 Karten hat, gewinnt — auch wenn die letzte Karte eine Draw-Karte ist (Strafe verfällt).
- Gewinn-Screen mit „Neue Runde“; setzt den Zustand vollständig zurück.
- Ist der Nachziehstapel leer, wird der Ablagestapel ohne oberste Karte neu gemischt; Wild-Farben werden zurückgesetzt. Ist nichts mehr da, endet der Zug ohne Ziehen.
- Reicht der Stapel für eine Strafe nicht, werden so viele Karten gezogen, wie vorhanden sind.
- Keine Punkte, keine Persistenz, keine Kalender-/Datumslogik.

## Datenmodell

```ts
type Color = 'red' | 'yellow' | 'green' | 'blue';
type CardType = 'number' | 'skip' | 'reverse' | 'draw-two' | 'wild' | 'wild-draw-four';

interface Card {
  id: string;
  color: Color | 'wild';
  type: CardType;
  value: number | null;
}

interface Player {
  id: string;
  name: string;
  isHuman: boolean;
  hand: Card[];
  difficulty?: 'easy' | 'medium' | 'hard';
}
```

- Standard-Kartenset: pro Farbe eine 0, je zwei 1–9, je zwei Skip/Reverse/Draw-Two, plus 4× Wild und 4× Wild Draw Four (**108 Karten**).
- Karten sind eine Code-Konstante; kein externes JSON/Backend.

### GameState (Kern)

- `players`, `deck`, `discard`, `currentColor`, `currentPlayerIndex`, `direction` (1/−1), `pendingDraw` (0/2/4/…), `status` (`playing`/`finished`), `winnerId`, `startPlayerId`, `tresWindow` (`{ playerId, expiresAt } | null`), `lastEvent`.
- Reine Funktionen: `createDeck`, `shuffle`, `createGame`, `getLegalMoves`, `playCard`, `drawCard`, `takePenalty`, `callTres`, `resolveTresTimeout`, `advanceTurn`, `reshuffleDiscard`, `startNextRound`.
- Zufall ist injizierbar (`rng: () => number`) für deterministische Tests.

## Bots & Schwierigkeiten

- **Leicht:** zufällige legale Karte; Wild-Farbe zufällig; stapelt immer, wenn möglich; „Tres!“ automatisch.
- **Mittel:** Sonderkarten bevorzugen; häufigste eigene Farbe halten; Wild = häufigste eigene Farbe; stapelt immer (Draw Two vor Wild Draw Four).
- **Schwer:** Mittel plus taktische Entscheidungen **nur mit öffentlichen Infos**:
  - Draw/Skip/Reverse gegen Spieler mit wenigen Karten,
  - Wilds länger sparen,
  - Wild Draw Four gezielt (z. B. wenn die nächste Person wenige Karten hat),
  - Wild-Farbe nach eigener Hand wählen.
- Keine fremden Hände im Code sichtbar/nutzbar; Bots entscheiden nur mit eigener Hand + öffentlichem Zustand (Ablage, Farbe, Richtung, Handanzahlen).
- Default-Schwierigkeit: **Mittel**.

## UI/UX & Kartendesign

### Start-Screen

- Name (optional, leer = „Du“, max. 20 Zeichen)
- Bot-Anzahl 1/2/3 (Default 2)
- Schwierigkeit Leicht/Mittel/Schwer (Default Mittel; Epic 3)
- „Spielregeln“-Button
- „Spiel starten“

### Spielbrett

- **Runder Tisch:** 1 Bot oben; 2 Bots oben links/rechts; 3 Bots links/oben/rechts. Stapel mittig; eigene Hand unten.
- Auf kleinen Screens: kompakte Bot-Chip-Leiste am oberen Rand (Name, Handkartenzahl, „am Zug“), darunter Stapel, unten Hand.
- Sichtbar: eigene Hand, Bot-Rückseiten mit Anzahl, Ablagestapel, aktuelle Farbe, Richtung, wer am Zug ist, offene Strafe.
- Buttons: „Karte ziehen“ (nur aktiv, wenn erlaubt), „Strafe aufnehmen (N Karten)“, „Tres!“ mit 3-s-Countdown, „Spielregeln“.
- Nach Wild/Wild Draw Four: Farbwahl-Dialog mit vier Farben.
- Gewinn-Screen: „X gewinnt“ + „Neue Runde“.
- Klick/Tap auf Karten; keine Drag-and-drop-Pflicht.

### Kartendesign (IP-sicher)

- Klassischer Vibe: kräftige Rot-/Gelb-/Grün-/Blau-Nuancen, große Zentralziffer in einem hellen Badge **eigener Form** (kein UNO-Oval), Eckindizes, klare Sonderkarten-Symbole, eigene Kartenrückseite, eigene Typografie.
- Farben **nicht** als einziges Unterscheidungsmerkmal: zusätzlich Symbol/Kürzel pro Farbe (z. B. Kreis/Dreieck/Quadrat/Stern oder R/G/B/Y).
- Kein UNO-Name, kein UNO-Logo, keine 1:1-Mattel-Grafik im Produkt.
- Ausreichender Kontrast (4.5:1) für Ziffern/Symbole auf Kartenfarbe.

### Accessibility

- Karten und Buttons per Tastatur bedienbar (sichtbarer Fokus, Enter/Space).
- Farbwahl-Dialog, Regeln-Dialog und Gewinn-Screen barrierefrei (Labels, Fokus, Escape).
- Zugstatus („Du bist dran“ / „Bot X ist dran“) über `aria-live`.
- `prefers-reduced-motion` für Karten-/Zuganimationen.
- Handkarten haben sprechende `aria-label` (Farbe, Zahl/Symbol, spielbar/nicht spielbar).

## Epics & Akzeptanzkriterien

### Epic 1 – Spiel-Kern & spielbare Runde

- Angular-Scaffold, reine Spiellogik, Deck, State-Machine, Unit-Tests.
- Start-Screen mit Name, Bot-Anzahl, Regeln, Start (Schwierigkeit zunächst fest Mittel).
- **Minimaler Zufalls-Bot**, damit eine Runde nach Epic 1 vollständig spielbar ist (bewusste Härtungs-Anpassung; Epic 2 ersetzt ihn durch die Mittel-Heuristik).
- Hand-/Ablage-/Nachzieh-Anzeige, Matching, alle Sonderkarten, Stapeln, Strafe aufnehmen, Ziehen, Nachmischen, Rundenende, „Neue Runde“.
- Akzeptanz: Korrekte Verteilung; nur legale Karten anklickbar; Skip/Reverse/Draw Two korrekt; Wild-Farbwahl; Stapeln/Strafen korrekt; Ziehen nur ohne passende Karte; Nachmischen; Gewinn/Neue Runde; Unit-Tests grün; `ng build` erfolgreich.

### Epic 2 – Bots, „Tres!“, Accessibility & Design

- Mittel-Bot-Heuristik ersetzt den Zufalls-Bot; 1–3 Bots konfigurierbar.
- „Tres!“-Ruf mit 3-s-Countdown und 2 Strafkarten; Bots rufen automatisch.
- Spielregeln-Overlay (Kurzreferenz) und Sonderkarten-Tooltips (Stretch).
- Accessibility-Durchgang (Farbunabhängigkeit, Tastatur, `aria-live`, Kontrast, Reduced Motion).
- Design-Politur (Kartendesign, Tisch, Animationen, Responsive).
- Akzeptanz: Bots spielen legal und ohne fremde Hände; Stapeln korrekt; „Tres!“-Fenster/Strafe korrekt; volle Tastaturbedienung; Design-/Accessibility-Prüfung.

### Epic 3 – Schwierigkeitsgrade

- Leicht- und Schwer-Heuristik ergänzen; Mittel bleibt Default.
- Schwierigkeitswähler im Start-Screen (Default Mittel).
- Unit-Tests für alle drei Schwierigkeiten (legaler Zug, Stapeln, Wild-Farbwahl, taktische Entscheidungen mit öffentlichen Infos).
- Akzeptanz: Jede Stufe ist wählbar und spielbar; Entscheidungen bleiben legal; keine fremden Hände; Tests grün.

## Testing & Verifikation

- **Vitest** (`ng test`) für:
  - Deck-Zusammensetzung (108 Karten), Mischen, Startkarte,
  - Matching/legale Züge,
  - Skip/Reverse/Draw Two/Wild/Wild Draw Four,
  - Stapeln (erlaubt/verboten) und Strafaddition,
  - Ziehen, sofortiges Spielen, Zugende,
  - Nachmischen und Wild-Farb-Reset,
  - „Tres!“-Fenster, Strafe, Handänderung,
  - Rundenende/Neue Runde,
  - Bot-Entscheidungen je Schwierigkeit (legal, stapelt, keine fremden Hände).
- `ng build` muss durchlaufen.
- Manuelle Browser-Prüfung: 1–3 Bots, alle Schwierigkeiten, Sonderkarten, Stapeln, „Tres!“, Farbwahl, Nachmischen, Gewinn/Neue Runde, Responsive (Handy/Tablet/Desktop), Tastatur.

## IP-Leitplanke

- Übernommen wird nur die **Spielmechanik** (Farben/Zahlen matchen, Sonderkarten, Ablegen).
- **Nicht** übernommen werden: Name „UNO“, UNO-Logo, konkrete Mattel-Kartengrafik, 1:1-Kartenlayout/-rückseite/-typografie.
- Produktname: **tres**; eigene Gestaltung; keine UNO-Referenzen in der sichtbaren UI.

## Offene Umsetzungsdetails (Agent entscheidet beim Bauen)

- Exakte Farbpalette, Badge-Form, Symbol-/Kürzel-Set, Typografie.
- Bot-Scoring-Gewichte und taktische Prioritäten im Detail.
- Normale Bot-Verzögerung (z. B. 700–900 ms) außerhalb des „Tres!“-Fensters.
- Animationsdetails (Kartenlegen, Ziehen, Turn-Wechsel).
- Genaue Angular-Datei-/Komponentennamen.
- Scaffold-Weg für `project-tres/` (CLI in Temp-Ordner + Verschieben, da `specs/` bereits existiert).
- ADRs: Stack/Architektur, Epic-Split mit Minimal-Bot, Kartendesign/IP, „Tres!“-Countdown.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grill-Runde 1: Stack, Umfang/Epic 3, Start, Regeln, „Tres!“-Timing, Visual | Antworten eingearbeitet |
| spec2.md | Grill-Runde 2: Epic-3-Feature, IP-Grenze, Layout, Name, Countdown-Details | Antworten eingearbeitet |
| spec3.md | Grill-Runde 3: Bot-Balance, Kartendesign, Responsive, Start-Screen, Startspieler, Tests | Antworten eingearbeitet |
| spec4.md | Konsolidierte, gehärtete Umsetzungs-Spec | Abgeschlossen (Bestätigung ausstehend) |
