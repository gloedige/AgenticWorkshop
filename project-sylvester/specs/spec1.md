# Spec 1 – Sylvester-Feuerwerk-Batterie (Grill-Runde 1)

## Meta

- **Nummer:** 1
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `projektbeschreibung/sylvester-plan.md` (roher Plan aus `/plan`)

## Ausgangslage

Der rohe Plan beschreibt eine digitale Feuerwerks-Batterie mit 12 Stufen, sequenzieller Zündung, Quiz-/Mini-Game-Aufgaben, Persistenz über `localStorage`, optionaler Datums-Logik (`COUNTDOWN_ENABLED`) und einem Mitternachts-Finale. Offene Punkte im Plan (Optik der Lunten, Stärke des Finales) sowie alle Stack-/Scope-Fragen wurden in Runde 1 geklärt.

## Design-Tree dieser Runde

### Q1 – Stack & Projektumfang

**Frage:** Welcher Stack, und wird das optionale Epic 3 (Profile/Backend) mitgebaut?

**Empfehlung des Agents:** A – Vanilla HTML/CSS/JS + statisches `stages.json`, kein Backend, nur Epic 1–2.

**Antwort des Nutzers:** **A.**

### Q2 – Stufenanzahl & Finalstufe

**Frage:** Wie viele Stufen, und ist die letzte Stufe selbst eine Aufgabe?

**Empfehlung des Agents:** A – 12 Stufen (Mitternachts-Bezug); Stufe 12 ist eine normale Aufgabe, deren Lösung das Finale auslöst.

**Antwort des Nutzers:** **A.**

### Q3 – Optik der Batterie & Zustände

**Frage:** Wie sollen Stufen/Lunten aussehen und die Zustände unterschieden werden?

**Empfehlung des Agents:** A – stilisiert: vertikale Batterie aus 12 Röhren mit Lunte, Nummer und Label; verriegelt = dunkel + Schloss-Icon, bereit = glühende/pulsierende Lunte, gezündet = Funke/Ember-Spur + erloschene Lunte; Stufe 12 golden, größer, mit Mitternachts-Krone; CSS/SVG ohne Bild-Assets.

**Antwort des Nutzers:** **A.**

### Q4 – Stärke des Finales

**Frage:** Wie opulent soll das Mitternachts-Finale werden?

**Empfehlung des Agents:** B – „Wow"-Finale, aber workshop-tauglich (Canvas/CSS, keine Libraries, Reduced-Motion-Fallback, Sound nur nach bewusstem Klick).

**Antwort des Nutzers:** **B.**

### Q5 – Mini-Game-Umfang

**Frage:** Welche Aufgabentypen werden umgesetzt?

**Empfehlung des Agents:** A – nur Pflicht-Typen (`mc`, `text`, `speedclick`).

**Antwort des Nutzers:** **B.** Also: `mc`, `text`, `speedclick` **und** `memory`. `sequence` bleibt außerhalb des Scopes.

### Q6 – Frageinhalte

**Frage:** Wer liefert die 12 Sylvester-Fragen?

**Empfehlung des Agents:** A – Agent recherchiert und schreibt 12 passende deutsche Fragen in `stages.json`.

**Antwort des Nutzers:** **A.**

### Q7 – Nach dem Finale & Reset

**Frage:** Wie verhält sich das Spiel nach dem Finale, und wo sitzt der Reset?

**Empfehlung des Agents:** A – Finale als Overlay mit „Nochmal spielen"; zusätzlich dezenter Footer-Reset mit Sicherheitsabfrage.

**Antwort des Nutzers:** **C.** Also: Reset ausschließlich über einen Footer-Link; das Finale verschwindet nach einigen Sekunden von selbst.

### Q8 – `speedclick`-Fairness & Accessibility

**Frage:** Wie wird der Geschicklichkeitstyp fair und zugänglich?

**Empfehlung des Agents:** A – 6 Ziele in 15 s, sichtbarer Schalter „Ohne Zeitdruck", Fehlversuch nie endgültig.

**Antwort des Nutzers:** **A.**

## Beschlüsse

1. **Stack:** Vanilla HTML/CSS/JS. Kein Backend, keine Frameworks. Epic 3 (Profile/Familien-Modus) ist **nicht** Teil dieses Projekts. Daten liegen getrennt von der UI-Logik in einer Datendatei.
2. **Umfang:** Epic 1 und Epic 2 aus dem Plan. `sequence` ist explizit außerhalb des Scopes; `memory` gehört dazu.
3. **Batterie:** 12 Stufen, vertikal von unten (Stufe 1) nach oben (Stufe 12). Stufe 12 ist eine echte Aufgabe und löst bei Lösung das Finale aus. Stufe 12 golden, größer, mit Mitternachts-Krone.
4. **Zustände:** *verriegelt* (dunkel, Schloss-Icon), *bereit* (glühende, pulsierende Lunte), *gezündet* (Funken-/Ember-Spur, erloschene Lunte). Zustände zusätzlich über Icon und `aria-label`, nicht nur über Farbe.
5. **Optik:** Stilisierte Batterie aus 12 Röhren mit Lunte, Nummer und Label. Umsetzung mit CSS/SVG, keine externen Bild-/Animations-Assets.
6. **Finale:** Mehrphasige „Wow"-Animation (ca. 12–15 s, 4–5 Salven, Farbverläufe, Countdown-Einblendung „3–2–1", „Frohes Neues Jahr!"). Canvas/CSS ohne externe Libraries; `prefers-reduced-motion` reduziert auf statisches Bild + Text. Ton optional über sichtbaren Schalter (kein Autoplay).
7. **Aufgabentypen:** `mc`, `text`, `speedclick`, `memory`. `sequence` entfällt.
8. **Fragen:** Der Agent schreibt 12 deutsche Sylvester-/Neujahrs-Fragen (Mix aus den Typen) in die Datendatei; Inhalte bleiben leicht editierbar.
9. **Nach dem Finale:** Kein „Nochmal spielen"-Button im Finale. Das Finale-Overlay schließt sich nach einigen Sekunden selbst. Reset ausschließlich über einen Footer-Link mit Sicherheitsabfrage.
10. **`speedclick`:** 6 Ziele in 15 s; sichtbarer Schalter „Ohne Zeitdruck" (unbegrenzte Zeit, gleiche Aufgabe); Fehlversuch führt zum Blindgänger mit erneutem Versuch.
11. **Persistenz:** Fortschritt lokal (localStorage), Reload-fest. Reset löscht den Fortschritt sauber.
12. **`COUNTDOWN_ENABLED`:** Standard AUS (Workshop). Bei AUS alles sequenziell spielbar; Finale sofort nach Lösung von Stufe 12. Bei AN ist die Batterie am 31.12. und 1.1. ganztägig spielbar; außerhalb verriegelt.

## Frontier / Nächste Runde

Diese Entscheidungen hängen von den heutigen Antworten ab und werden in Runde 2 geklärt:

1. **App-Start & Datenquelle:** `stages.json` + lokaler Static-Server vs. Doppelklick-Variante (`stages.js`) vs. json-server.
2. **Form des Dev-Toggles:** Konstante in `config.js` vs. URL-Parameter vs. UI-Schalter.
3. **Finale-Ablauf im Detail:** Dauer bis Auto-Schließen, Schließen-Button, Ton-Standard und Merken der Ton-Einstellung.
4. **`memory`-Details:** Anzahl Paare, Zeitlimit, Grid.
5. **`speedclick`-Mechanik:** gleichzeitig sichtbare Ziele vs. Reihenfolge vs. Reaktion.
6. **Verteilung der 12 Aufgaben** auf die Typen.
7. **Verifikation/Tests:** manuelle Checkliste vs. Node-Tests für die Kernlogik.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grill-Runde 1: Stack, Umfang, Batterie-Optik, Finale, Aufgabentypen, Inhalte, Reset, `speedclick` | Antworten eingearbeitet |
