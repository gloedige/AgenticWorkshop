# Spec 1 – tres (Grill-Runde 1)

## Meta

- **Nummer:** 1
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `projektbeschreibung/tres-plan.md` (roher Plan aus `/plan`)

## Ausgangslage

Der Plan beschreibt ein Shedding-Kartenspiel mit 1–3 Bots, vollständigen Sonderkarten-Regeln, Stapeln von Draw-Karten, „Tres!“-Ruf und optionalem Epic 3 (Ausgangsidee Multiplayer). Die Regeln sind bereits verbindlich beschrieben; offen waren Stack, Epic-3-Umfang, Spielstart, Regelanzeige, „Tres!“-Timing und die visuelle Richtung.

## Design-Tree dieser Runde

### Q1 – Stack

**Frage:** Womit soll Tres gebaut werden?

**Empfehlung des Agents:** A – HTML/CSS/JS ohne Build.

**Antwort des Nutzers:** **C – Angular + Vitest.** Angular CLI 21.2.11 ist global vorhanden; `ng test` nutzt laut Angular-Dokumentation Vitest als Standard-Runner. Die Spiellogik wird als reine, DOM-freie State-Machine geplant und per Vitest getestet.

### Q2 – Umfang & Epic 3

**Frage:** Nur Epic 1 + 2 oder Epic 3 mitplanen?

**Empfehlung des Agents:** A – nur Epic 1 + 2, Epic 3 später über `/plan-custom-epic`.

**Antwort des Nutzers:** **B – Epic 3 jetzt mitplanen.** Welches Feature Epic 3 genau wird, ist noch offen (Runde 2).

### Q3 – Spielstart & Bot-Anzahl

**Frage:** Wie soll die Partie starten?

**Empfehlung des Agents:** A – Start-Screen mit 1/2/3 Bots (Default 2).

**Antwort des Nutzers:** **A.**

### Q4 – Spielregeln im Produkt

**Frage:** Sollen die Regeln angezeigt werden?

**Empfehlung des Agents:** A – „Spielregeln“-Button mit Kurzreferenz-Overlay, Tooltips als Stretch.

**Antwort des Nutzers:** **A.**

### Q5 – „Tres!“-Fenster

**Frage:** Wie viel Zeit hat man für den „Tres!“-Ruf?

**Empfehlung des Agents:** A – ca. 2 s Bot-Verzögerung, Button bis zum nächsten Zug aktiv.

**Antwort des Nutzers:** **B – fester 3-s-Countdown mit sichtbarem Timer, danach automatisch 2 Strafkarten.** Das ersetzt das in der Spec formulierte „bis der nächste Spieler seinen Zug beginnt“ durch ein klar sichtbares Zeitfenster.

### Q6 – Visuelle Richtung

**Frage:** Wie soll der Spieltisch wirken?

**Empfehlung des Agents:** A – moderner dunkler Spieltisch, neutrale Karten.

**Antwort des Nutzers:** **C – bunt-verspielt, „angelehnt an original UNO“.**

> **IP-Leitplanke (verbindlich):** Übernommen werden darf die **Spielidee/Mechanik** (Farben/Zahlen matchen, Sonderkarten), nicht die geschützte Marke „UNO“ oder die konkrete Mattel-Kartengrafik. Das Produkt heißt „tres“, verwendet ein **eigenes Kartenlayout, eigene Farbtöne, eigene Symbole/Typografie, eigene Kartenrückseite** und kein UNO-Logo. Die genaue Grenze wird in Runde 2 bestätigt.

## Beschlüsse

1. **Stack:** Angular (CLI 21.2.11, global vorhanden) + **Vitest** für Unit-Tests. Spiellogik in einer eigenen Datei ohne DOM-/Angular-Abhängigkeit als reine State-Machine.
2. **Umfang:** Epic 1 + 2 werden umgesetzt; **Epic 3 wird mitgeplant**. Das konkrete Epic-3-Feature wird in Runde 2 festgelegt.
3. **Start-Screen:** Bot-Anzahl 1, 2 oder 3 (Default 2), danach „Spiel starten“. Kein direktes Losspielen ohne Auswahl.
4. **Regeln:** Ein „Spielregeln“-Button öffnet ein barrierefreies Kurzreferenz-Overlay (Ziel, Matching, Sonderkarten, Stapeln, „Tres!“, Rundenende). Sonderkarten-Tooltips sind Stretch.
5. **„Tres!“:** Nach der vorletzten Karte erscheint der Ruf-Button zusammen mit einem **sichtbaren 3-s-Countdown**. Wird innerhalb von 3 s nicht geklickt, gibt es **2 Strafkarten**. Der nächste Spieler beginnt erst nach Ablauf des Countdowns.
6. **Visual:** Bunt-verspielt, im Genre-Gefühl an klassische Farbkarten-Spiele angelehnt — aber **eigenes Kartendesign** ohne 1:1-UNO-Optik, ohne UNO-Logo und ohne Mattel-Markenbezug im Produkt.
7. **Keine Persistenz:** Nur Einzelrunden; kein Fortschritt über Sitzungen (außer ggf. einem späteren Epic-3-Feature).
8. **Sprachregel:** Sichtbare Texte Deutsch, Code/Bezeichner Englisch.

## Frontier / Nächste Runde

1. **Epic-3-Feature:** Multiplayer, Bot-Schwierigkeitsgrade, Statistik, Sound/Tooltips oder eigenes Feature? Davon hängt ab, ob ein Backend/Hosting nötig wird.
2. **IP-Grenze bestätigen:** Bunt-verspielt mit eigenem Kartendesign (kein 1:1-UNO-Look) — Zustimmung oder Präzisierung.
3. **Layout:** Gegner oben in einer Reihe vs. rund um den Tisch; Stapel mittig, eigene Hand unten; responsive auf Handy.
4. **Start-Screen-Details:** Spielername ja/nein, „Spielregeln“-Button dort, Bot-Schwierigkeit (falls Epic 3).
5. **„Tres!“-Details:** Countdown-Start, Verhalten bei Handkarten-Änderung, Sichtbarkeit des Buttons, Bot-Timing.
6. **Angular-Setup:** Standalone Components, Signals, Angular-Version 21, Vitest-Konfiguration, Projektstruktur.
7. **Teststrategie:** Welche Logik wird per Vitest abgedeckt (Matching, Sonderkarten, Stapeln, Ruf, Nachmischen, Rundenende).
8. **Regel-Overlay-Inhalt:** Umfang der Kurzreferenz und Tooltips.
9. **Kartendesign:** Vier Farben + Symbole/Kürzel, eigenes Layout, Kartenrückseite, Kontrast.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grill-Runde 1: Stack, Umfang/Epic 3, Start, Regeln, „Tres!“-Timing, Visual | Antworten eingearbeitet |
