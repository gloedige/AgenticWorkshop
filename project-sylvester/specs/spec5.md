# Spec 5 – Nachtrag: Batterie als 3D-Draufsicht

## Meta

- **Nummer:** 5
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen
- **Quelle:** Nutzer-Update nach Epic 2

## Ausgangslage

Die bisherige vertikale Stufenliste (zwölf horizontale Balken) wirkte nicht wie eine klassische Sylvester-Batterie. Der Nutzer wünschte eine Ansicht aus zwölf Röhren, auf die man von oben schaut — mit 3D-Wirkung in Anlehnung an die 4×3-Variante.

## Design-Tree dieser Runde

### Q1 – Anordnung

**Frage:** Wie sollen die 12 Röhren angeordnet sein?

**Antwort des Nutzers:** **4×3 quer** — vier Spalten, drei Reihen; Stufe 1 unten links, Stufe 12 oben rechts.

### Q2 – Optik

**Frage:** Wie realistisch soll die Batterie wirken?

**Antwort des Nutzers:** **Stilisiert-realistisch** — Gehäuse mit runden Röhrenöffnungen, Goldrand, Schatten und klaren Zuständen.

### Q3 – Finale-Röhre

**Frage:** Wie soll Stufe 12 hervorgehoben werden?

**Antwort des Nutzers:** **Gleiche Optik, nur Label** — keine größere oder goldene Sonder-Röhre.

### Q4 – 3D

**Frage (Nachtrag):** Geht auch eine 3D-Ansicht?

**Entscheidung:** Ja, als **CSS-Perspektive** (`rotateX`), ohne WebGL/Three.js oder externe Assets — passend zu „3D in Anlehnung an die 4×3-Variante".

## Beschlüsse

1. **Layout:** 4 Spalten × 3 Reihen. Stufe 1 unten links, Stufe 4 unten rechts, Stufe 5 mittig links, Stufe 8 mittig rechts, Stufe 9 oben links, Stufe 12 oben rechts. Die Reihenfolge bleibt von unten nach oben lesbar.
2. **Darstellung:** Die Batterie ist ein schräg von oben betrachteter Kasten mit zwölf runden Röhrenöffnungen. Die 3D-Wirkung entsteht rein per CSS (`perspective`, `rotateX`, Metallverläufe, Innen-/Außenschatten, Bodenplatte).
3. **Zustände:**
   - *verriegelt:* Röhre mit geschlossener Kappe und Schloss-Icon,
   - *bereit:* offene Röhre mit glühender, pulsierender Lunte,
   - *gezündet:* ausgebrannte Röhre mit Emberschein und Funken-Icon.
4. **Stufe 12:** gleiche Röhrenoptik wie alle anderen; nur das Label trägt zusätzlich den Badge **„Finale"**. Keine Sondergröße, kein Goldring.
5. **Unverändert:** Quiz-/Mini-Game-Logik, sequenzielle Freischaltung, Belohnungen, Persistenz, Countdown-Gate, Reset und Mitternachts-Finale.
6. **Accessibility:** Die Röhre ist die sichtbare Fokusfläche; `aria-label` nennt Lunte, Stufe, ggf. „Finale" und den Zustand. Die Zahl ist zusätzlich sichtbar.
7. **Responsive:** 4×3 bleibt auch auf 320 px erhalten; Labels werden kleiner, das Finale-Label bricht dort zweizeilig (Lunte 12 / FINALE).

## Konsequenzen

- **Positiv:** Die Ansicht liest sich jetzt als klassische 12-Schuss-Batterie von oben; alle Stufen sind auf einen Blick sichtbar.
- **Positiv:** Keine externen 3D-Bibliotheken oder Bild-Assets; weiterhin per Doppelklick lauffähig.
- **Negativ:** Die perspektivische Darstellung verkleinert die obere Reihe leicht; Labels sind dort kleiner. Bei sehr schmalen Geräten wird das Finale-Label zweizeilig.
- **Negativ:** Die frühere vertikale Liste entfällt; der Hinweis „Beginne unten bei Lunte 1" bleibt aber korrekt, weil Stufe 1 in der unteren Reihe liegt.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec5.md | Nachtrag: 3D-Draufsicht mit 4×3-Röhren, Stufe 12 nur per Label | Abgeschlossen |
