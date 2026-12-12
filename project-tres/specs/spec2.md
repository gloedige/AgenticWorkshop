# Spec 2 – tres (Grill-Runde 2)

## Meta

- **Nummer:** 2
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `project-tres/specs/spec1.md`

## Ausgangslage

Runde 1 hat Stack (Angular + Vitest), den Epic-3-Wunsch, Start-Screen, Regelanzeige, „Tres!“-Timing und die visuelle Richtung geklärt. Runde 2 legt das Epic-3-Feature, die IP-Grenze, das Spielfeld-Layout, die Namenseingabe und das genaue Countdown-Verhalten fest.

## Design-Tree dieser Runde

### Q1 – Epic-3-Feature

**Frage:** Welches Feature soll Epic 3 werden?

**Empfehlung des Agents:** A – Bot-Schwierigkeitsgrade.

**Antwort des Nutzers:** **A.**

### Q2 – IP-Grenze & „angelehnt an UNO“

**Frage:** Wie nah soll das Kartendesign am Original sein?

**Empfehlung des Agents:** A – bunt-verspielt im Genre-Gefühl, aber eigenes Design.

**Antwort des Nutzers:** **B – so nah wie möglich am Original, im Rahmen der genannten Grenze.** Also: kräftige klassische Farbwirkung, große Zentralziffer, klare Sonderkarten — aber **eigenes Kartenlayout, eigene Form (kein UNO-Oval), eigene Typografie, eigene Symbole und eigene Rückseite**; kein UNO-Logo und keine 1:1-Mattel-Grafik.

### Q3 – Spielfeld-Layout

**Frage:** Wie sollen Bots, Stapel und eigene Hand angeordnet sein?

**Empfehlung des Agents:** A – Bots in einer Reihe oben, Stapel mittig, Hand unten.

**Antwort des Nutzers:** **B – rund um den Tisch.** Bots oben/links/rechts, Stapel mittig, eigene Hand unten.

### Q4 – Start-Screen: Namenseingabe

**Frage:** Soll die menschliche Person einen Namen eingeben?

**Empfehlung des Agents:** A – kein Namensfeld, Anzeige „Du“.

**Antwort des Nutzers:** **B – optionales Namensfeld**, das im Spiel und im Gewinn-Screen angezeigt wird.

### Q5 – „Tres!“-Countdown im Detail

**Frage:** Wie soll der 3-s-Countdown genau funktionieren?

**Empfehlung des Agents:** A – Start sofort nach der vorletzten Karte; nächster Bot wartet; Klick stoppt; Ablauf = 2 Strafkarten; Handänderung lässt den Button verschwinden.

**Antwort des Nutzers:** **A.**

## Beschlüsse

1. **Epic 3 = Bot-Schwierigkeitsgrade.** Drei Stufen sind vorgesehen; die genaue Ausgestaltung folgt in Runde 3.
2. **Visual:** „So nah wie möglich am Original“ bedeutet: klassische Farbwirkung und große Zentralziffer, aber **eigenes Kartenlayout** (kein weißes UNO-Oval), eigene Typografie, eigene Sonderkarten-Symbole und eigene Kartenrückseite. Kein UNO-Name, kein UNO-Logo, keine 1:1-Mattel-Grafik im Produkt.
3. **Layout:** Runder Tisch — Bots auf einem oberen Bogen (1 Bot oben, 2 Bots oben links/rechts, 3 Bots links/oben/rechts), Nachzieh-/Ablagestapel mittig, eigene Hand unten. Auf kleinen Screens wird daraus eine kompakte Bot-Leiste am oberen Rand.
4. **Start-Screen:** optionales Namensfeld (leer = „Du“), Bot-Anzahl 1/2/3, Schwierigkeitsgrad, „Spielregeln“, „Spiel starten“. Die genaue Reihenfolge/Default-Werte folgt in Runde 3.
5. **„Tres!“:** Nach der vorletzten Karte startet sofort ein sichtbarer 3-s-Countdown. Der nächste Bot wartet die vollen 3 s. Klick auf „Tres!“ stoppt den Countdown. Läuft er ab, gibt es 2 Strafkarten. Ändert sich die Handkartenzahl vorher durch eine Strafe, verschwindet der Button.
6. **Keine Persistenz** außerhalb einer Partie; Statistik/Sound sind nicht Teil von Epic 1–3 (Epic 3 ist die Bot-Schwierigkeit).

## Frontier / Nächste Runde

1. **Bot-Schwierigkeitsgrade:** genaue Definition von Leicht/Mittel/Schwer (Heuristik, Wild-Farbwahl, taktische Nutzung öffentlicher Infos).
2. **Kartendesign:** Bestätigung des sicheren „klassisch angelehnten“ Layouts (eigene Form, Farben, Symbole, Rückseite).
3. **Runder Tisch & Responsive:** genaue Bot-Positionen für 1–3 Bots; Verhalten auf Handy/Tablet.
4. **Start-Screen:** Reihenfolge, Default-Schwierigkeit, Namensfeld-Validierung.
5. **Startspieler:** zufällig, Mensch zuerst oder rotierend?
6. **Testumfang:** reine Logik-Tests per Vitest vs. zusätzliche Component-/E2E-Tests.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grill-Runde 1: Stack, Umfang/Epic 3, Start, Regeln, „Tres!“-Timing, Visual | Antworten eingearbeitet |
| spec2.md | Grill-Runde 2: Epic-3-Feature, IP-Grenze, Layout, Name, Countdown-Details | Antworten eingearbeitet |
