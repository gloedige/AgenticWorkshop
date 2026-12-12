# Spec 2 – Sylvester-Feuerwerk-Batterie (Grill-Runde 2)

## Meta

- **Nummer:** 2
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `project-sylvester/specs/spec1.md`

## Ausgangslage

Runde 1 hat Stack (Vanilla, kein Backend), Umfang (Epic 1–2), Batterie-Optik, Finale-Stärke, Aufgabentypen und die Reset-Grundsatzentscheidung geklärt. Runde 2 klärt die daraus abhängigen technischen und inhaltlichen Details: App-Start, Dev-Toggle, Finale-Ablauf, `memory`, `speedclick`, Aufgabenverteilung und Verifikation.

## Design-Tree dieser Runde

### Q1 – App-Start & Datenquelle

**Frage:** Wie wird die App gestartet, und wie werden die Stufen geladen?

**Empfehlung des Agents:** A – `stages.json` + dependency-freier Static-Server im Projektordner.

**Antwort des Nutzers:** **B.** Also: Doppelklick auf `index.html`, kein Server; Daten als klassisches `stages.js` (`window.STAGES`), keine `fetch`-/ES-Modul-Abhängigkeit.

### Q2 – Form des Dev-Toggles

**Frage:** Wie wird `COUNTDOWN_ENABLED` geschaltet?

**Empfehlung des Agents:** A – Konstante in `config.js`.

**Antwort des Nutzers:** **A.**

### Q3 – Finale-Ablauf im Detail

**Frage:** Wie läuft das Finale nach „schließt sich selbst" konkret ab?

**Empfehlung des Agents:** A – ca. 15 s Animation, sichtbarer „Weiter"-Button, Auto-Schließen am Ende, Ton-Schalter (Standard aus).

**Antwort des Nutzers:** **B.** Also: Animation ca. 15 s, Overlay schließt nach 5 s automatisch, kein Button.

> **Offener Punkt:** „15 s Animation" und „schließt nach 5 s" widersprechen sich (die Animation würde abgebrochen). Wird in Runde 3 gezielt geklärt.

### Q4 – `memory`-Details

**Frage:** Wie groß soll das Paar-Finden werden?

**Empfehlung des Agents:** A – 6 Paare (12 Karten), kein Zeitlimit.

**Antwort des Nutzers:** **B.** Also: 8 Paare (16 Karten), kein Zeitlimit.

### Q5 – `speedclick`-Mechanik

**Frage:** Welche konkrete Aufgabe steckt hinter dem Geschicklichkeitstyp?

**Empfehlung des Agents:** A – 6 nummerierte Ziele, in aufsteigender Reihenfolge, 15 s, „Ohne Zeitdruck"-Schalter.

**Antwort des Nutzers:** **A.**

### Q6 – Verteilung der 12 Aufgaben

**Frage:** Wie sollen sich die Typen über die Batterie verteilen?

**Empfehlung des Agents:** A – 7× `mc`, 2× `text`, 1× `speedclick`, 1× `memory`, Stufe 12 = `mc`.

**Antwort des Nutzers:** **B.** Also: 5× `mc`, 3× `text`, 2× `speedclick`, 1× `memory`, Stufe 12 = `mc` (Summe 12).

### Q7 – Verifikation

**Frage:** Wie soll die Umsetzung nachweislich geprüft werden?

**Empfehlung des Agents:** B – Node-Bordmittel-Tests für die Kernlogik + manuelle Browser-Prüfung.

**Antwort des Nutzers:** **B.**

## Beschlüsse

1. **App-Start:** Die App läuft per **Doppelklick** auf `project-sylvester/index.html` (`file://`). Kein Server, kein `npm start` nötig.
2. **Skript-Strategie:** Alle Skripte sind **klassische Scripts** (keine ES-Module, kein `fetch`), damit sie unter `file://` laufen. Die Stufendaten liegen in `stages.js` als `window.STAGES`, getrennt von der UI-Logik. Die Kernlogik wird so gekapselt, dass sie auch von Node-Tests geladen werden kann (Export-Shim).
3. **Dev-Toggle:** `countdownEnabled` als Konstante in `config.js`; Umschalten durch Ändern einer Zeile.
4. **Finale:** ca. 15 s Animation, Overlay schließt nach 5 s automatisch, kein „Weiter"-Button. Der Widerspruch (Animation vs. Schließen) wird in Runde 3 aufgelöst. Ton ist noch nicht abschließend geklärt.
5. **`memory`:** 8 Paare (16 Karten), kein Zeitlimit; gelöst, sobald alle Paare gefunden sind.
6. **`speedclick`:** 6 nummerierte Ziele an zufälligen Positionen, in aufsteigender Reihenfolge, 15 s; Fehlklick = Blindgänger mit Retry; „Ohne Zeitdruck"-Schalter.
7. **Aufgabenverteilung:** 5× `mc`, 3× `text`, 2× `speedclick`, 1× `memory`, Stufe 12 = `mc` (Finale-Zünder).
8. **Verifikation:** Node-Bordmittel-Tests (`node --test`, keine Abhängigkeiten) für die reine Kernlogik (Freischaltung, Text-Normalisierung, Countdown-Gate, Reset) + manuelle Browser-Prüfung der UI und des Finales.
9. **`localStorage` unter `file://`:** Wird mit `try/catch` gekapselt; falls der Browser Speicherung verweigert, läuft das Spiel im Speicher weiter und zeigt einen dezenten Hinweis (kein Absturz).

## Frontier / Nächste Runde

1. **Finale-Dauer:** Laufen die vollen 15 s und schließt danach, oder ist das Finale insgesamt 5 s kurz?
2. **Ton im Finale:** Ton-Schalter (Standard aus, gemerkt), gar kein Ton, oder Ton standardmäßig an?
3. **Falsche Antworten:** Wird die richtige Lösung je verraten (und nach wie vielen Fehlversuchen), oder bleibt es bei unbegrenzten Retries ohne Lösungshinweis?

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grill-Runde 1: Stack, Umfang, Batterie-Optik, Finale, Aufgabentypen, Inhalte, Reset, `speedclick` | Antworten eingearbeitet |
| spec2.md | Grill-Runde 2: App-Start, Dev-Toggle, Finale-Details, `memory`, `speedclick`, Verteilung, Verifikation | Antworten eingearbeitet |
