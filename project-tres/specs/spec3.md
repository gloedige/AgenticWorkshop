# Spec 3 – tres (Grill-Runde 3)

## Meta

- **Nummer:** 3
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `project-tres/specs/spec2.md`

## Ausgangslage

Runde 2 hat Epic 3 (Bot-Schwierigkeit), die IP-Grenze, das runde Tisch-Layout, die optionale Namenseingabe und das 3-s-„Tres!“-Fenster festgelegt. Runde 3 klärt die konkrete Bot-Balance, das Kartendesign, das responsive Verhalten, den Start-Screen, den Startspieler und den Testumfang.

## Design-Tree dieser Runde

### Q1 – Bot-Schwierigkeitsgrade

**Frage:** Wie sollen sich Leicht, Mittel und Schwer unterscheiden?

**Empfehlung des Agents:** A – drei Stufen mit klarer Balance.

**Antwort des Nutzers:** **A.**

### Q2 – Kartendesign bestätigen

**Frage:** Wie „klassisch angelehnt“ soll das erlaubte eigene Design sein?

**Empfehlung des Agents:** A – maximal klassisch im erlaubten Rahmen, eigenes Layout.

**Antwort des Nutzers:** **A.**

### Q3 – Runder Tisch & Responsive

**Frage:** Wie sollen die Bot-Positionen auf verschiedenen Bildschirmgrößen funktionieren?

**Empfehlung des Agents:** A – adaptiv: Desktop runder Bogen, Mobile kompakte Chip-Leiste.

**Antwort des Nutzers:** **A.**

### Q4 – Start-Screen im Detail

**Frage:** Wie soll der Start-Screen aufgebaut sein?

**Empfehlung des Agents:** A – Name optional, Bot-Anzahl 1/2/3, Schwierigkeit, Regeln, Start.

**Antwort des Nutzers:** **A.**

### Q5 – Startspieler

**Frage:** Wer beginnt eine Runde?

**Empfehlung des Agents:** A – zufälliger Startspieler, sichtbar angekündigt.

**Antwort des Nutzers:** **A.**

### Q6 – Testumfang

**Frage:** Was soll per Vitest abgedeckt werden?

**Empfehlung des Agents:** A – reine Spiellogik + Bot-Entscheidungen, UI manuell.

**Antwort des Nutzers:** **A.**

## Beschlüsse

1. **Bot-Schwierigkeiten:**
   - **Leicht:** wählt zufällig unter den legalen Karten; Wild-Farbe zufällig; stapelt immer, wenn möglich; ruft „Tres!“ automatisch.
   - **Mittel:** Spec-Heuristik: Sonderkarten bevorzugen, häufigste eigene Farbe halten, Wild = häufigste eigene Farbe; stapelt immer (Draw Two vor Wild Draw Four).
   - **Schwer:** Mittel plus taktische Entscheidungen nur mit öffentlichen Infos: Draw/Skip/Reverse gegen Spieler mit wenigen Karten, Wilds länger sparen, Wild Draw Four gezielt einsetzen, Farbwahl nach eigener Hand. Keine fremden Hände.
   - Default: **Mittel**.
2. **Kartendesign:** Maximal klassische Wirkung im erlaubten Rahmen — kräftige Rot-/Gelb-/Grün-/Blau-Nuancen, große Zentralziffer in einem hellen Badge **eigener Form** (kein UNO-Oval), Eckindizes, eigene Sonderkarten-Symbole, eigene Rückseite, eigene Typografie. Kein UNO-Name, kein UNO-Logo, keine 1:1-Mattel-Grafik.
3. **Layout:** Desktop/Tablet runder Tisch (1 Bot oben, 2 Bots oben links/rechts, 3 Bots links/oben/rechts), Stapel mittig, eigene Hand unten. Auf kleinen Screens kompakte Bot-Chip-Leiste am oberen Rand, darunter Stapel, unten Hand.
4. **Start-Screen:** Name optional (leer = „Du“, max. 20 Zeichen) → Bot-Anzahl 1/2/3 (Default 2) → Schwierigkeit (Default Mittel; Epic 3) → „Spielregeln“ → „Spiel starten“.
5. **Startspieler:** zufällig pro Runde, sichtbar angekündigt („Bot 2 beginnt“).
6. **Testumfang:** Vitest für Spiellogik und Bot-Entscheidungen; UI manuell. Keine Component-/E2E-Tests als Pflicht.
7. **„Tres!“:** 3-s-Countdown sofort nach der vorletzten Karte; nächster Bot wartet; Klick stoppt; Ablauf = 2 Strafkarten; Handänderung lässt den Button verschwinden.
8. **Epic-Zuschnitt:** Epic 1 bekommt einen minimalen Zufalls-Bot, damit die Runde nach Epic 1 vollständig spielbar ist; Epic 2 ersetzt ihn durch die Mittel-Heuristik und ergänzt „Tres!“, Accessibility und Design; Epic 3 ergänzt Leicht/Schwer und den Schwierigkeitswähler.

## Frontier / Nächste Runde

Die Frontier ist leer. Alle verbleibenden Punkte (exakte Farbpalette, Badge-Form, Symbolset, Bot-Scoring-Gewichte, normale Bot-Verzögerung, Animationsdetails, Angular-Dateinamen) sind Umsetzungsdetails und werden beim Bauen bzw. über den `design`-Skill entschieden. Die konsolidierte Umsetzungsgrundlage liegt in `spec4.md`.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grill-Runde 1: Stack, Umfang/Epic 3, Start, Regeln, „Tres!“-Timing, Visual | Antworten eingearbeitet |
| spec2.md | Grill-Runde 2: Epic-3-Feature, IP-Grenze, Layout, Name, Countdown-Details | Antworten eingearbeitet |
| spec3.md | Grill-Runde 3: Bot-Balance, Kartendesign, Responsive, Start-Screen, Startspieler, Tests | Antworten eingearbeitet |
