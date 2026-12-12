# Spec 3 – Sylvester-Feuerwerk-Batterie (Grill-Runde 3)

## Meta

- **Nummer:** 3
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `project-sylvester/specs/spec2.md`

## Ausgangslage

Runde 2 hat die technische Basis festgelegt (Doppelklick-Start, klassische Scripts, `config.js`, Aufgabenverteilung, Node-Tests). Drei Punkte sind noch offen: der Widerspruch in der Finale-Dauer, das Ton-Verhalten und der Umgang mit falschen Antworten.

## Design-Tree dieser Runde

### Q1 – Finale-Dauer

**Frage:** Laufen die vollen ~15 s und das Overlay schließt danach, oder ist das Finale insgesamt ~5 s kurz?

**Empfehlung des Agents:** A – volle ~15 s Animation, danach automatisch schließen (passt zur „Wow"-Entscheidung aus Runde 1).

**Antwort des Nutzers:** **A.**

### Q2 – Ton im Finale

**Frage:** Soll das Finale Ton haben, und wie wird er geschaltet?

**Empfehlung des Agents:** A – Ton-Schalter im Finale, Standard aus, Einstellung gemerkt, per Web Audio generiert (keine Audiodateien).

**Antwort des Nutzers:** **A.**

### Q3 – Falsche Antworten

**Frage:** Wird die richtige Lösung je verraten, oder bleibt es bei unbegrenzten Retries?

**Empfehlung des Agents:** A – nie die Lösung verraten, unbegrenzte Retries, nur freundlicher „Blindgänger"-Hinweis.

**Antwort des Nutzers:** **A.**

## Beschlüsse

1. **Finale-Dauer:** Volle ~15 s Animation (mehrere Salven, Farbverläufe, Countdown-Einblendung, Gruß), danach schließt das Overlay automatisch. Kein „Weiter"-Button.
2. **Ton:** Sichtbarer Ton-Schalter im Finale, Standard **aus**, Einstellung wird in `localStorage` gemerkt. Geräusche werden per Web Audio erzeugt (keine Audiodateien).
3. **Falsche Antworten:** Die Lösung wird nie verraten. Unbegrenzte Retries mit freundlichem „Blindgänger"-Hinweis; kein Hinweis-System, keine automatische Auflösung.

## Frontier / Nächste Runde

Die Frontier ist leer. Alle verbleibenden Punkte (Farbpalette, genaue Grid-Anordnung, Symbolauswahl für `memory`, konkrete Fragentexte, Dateiaufteilung) sind Umsetzungsdetails und werden beim Bauen bzw. über den `design`-Skill entschieden. Die Umsetzungsgrundlage liegt konsolidiert in `spec4.md`.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grill-Runde 1: Stack, Umfang, Batterie-Optik, Finale, Aufgabentypen, Inhalte, Reset, `speedclick` | Antworten eingearbeitet |
| spec2.md | Grill-Runde 2: App-Start, Dev-Toggle, Finale-Details, `memory`, `speedclick`, Verteilung, Verifikation | Antworten eingearbeitet |
| spec3.md | Grill-Runde 3: Finale-Dauer, Ton, Umgang mit falschen Antworten | Antworten eingearbeitet |
