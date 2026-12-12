# Spec 4 – Sylvester-Feuerwerk-Batterie (gehärtete Umsetzungs-Spec)

## Meta

- **Nummer:** 4
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen – Umsetzungsgrundlage
- **Quelle:** `spec1.md`, `spec2.md`, `spec3.md` (Grill-Runden 1–3)

## Ausgangslage

Der rohe Plan (`projektbeschreibung/sylvester-plan.md`) ist in drei Grill-Runden vollständig gehärtet. Die Frontier ist leer: Stack, Umfang, Optik, Finale, Aufgabentypen, Datenquelle, Dev-Toggle und Verifikation sind entschieden. Diese Datei konsolidiert alle Beschlüsse zu einer einzigen Arbeitsgrundlage für `/implement-spec`.

## Zielbild

Ein digitales Sylvester-Spiel im Browser: Eine vertikale Feuerwerks-Batterie mit **12 Stufen** wird von unten (Stufe 1) nach oben (Stufe 12) gezündet. Jede Stufe stellt eine Sylvester-/Neujahrs-Aufgabe; eine richtige Lösung lässt den Funken zur nächsten Lunte springen, eine falsche erzeugt einen Blindgänger mit Retry. Stufe 12 löst das große Mitternachts-Finale aus. Fortschritt und Ton-Einstellung überleben einen Reload; ein Footer-Reset startet eine neue Runde.

## Verbindliche Entscheidungen

### Stack & Start

- **Vanilla HTML/CSS/JS**, kein Framework, kein Build-Schritt, keine externen Libraries, keine externen Fonts/Bilder/Audiodateien.
- Die App läuft per **Doppelklick** auf `project-sylvester/index.html` (`file://`). Kein Server, kein `npm start`.
- Deshalb: **keine ES-Module und kein `fetch`** – alle Skripte sind klassische Scripts. Die Stufendaten liegen in `stages.js` als `window.STAGES`.
- Kein Backend, keine Profile (Epic 3 ist **nicht** im Scope).
- UI-Texte Deutsch, Code/Bezeichner Englisch.

### Umfang

- **Epic 1:** Batterie-Ansicht, Zustände, sequenzielle Freischaltung, Quiz-Kern (`mc` + `text`), Belohnung, Persistenz, Reset.
- **Epic 2:** `speedclick`, `memory`, `COUNTDOWN_ENABLED`-Datumslogik, robuste Persistenz, großes Finale inkl. Ton.
- `sequence` ist **nicht** im Scope.

> **Hinweis zum Epic-Zuschnitt:** Der Plan ordnet `text` Epic 2 zu. Für eine lückenlos spielbare Batterie wird `text` bereits in Epic 1 umgesetzt (beide Quiz-Typen sind einfach und teilen die Antwort-Logik); Epic 2 ergänzt die interaktionslastigen Typen und das Finale. Das ist eine bewusste Härtungs-Anpassung.

### Batterie & Zustände

- 12 Stufen, vertikal von unten (Stufe 1) nach oben (Stufe 12), wie eine echte Batterie.
- Stufe 12 ist golden, größer und trägt eine Mitternachts-Krone; sie ist eine echte `mc`-Aufgabe und löst bei Lösung das Finale aus.
- Drei Zustände:
  - **verriegelt:** dunkel, Schloss-Icon, nicht anklickbar (`disabled` + `aria-label`).
  - **bereit:** glühende, pulsierende Lunte, anklickbar.
  - **gezündet:** Funken-/Ember-Spur nach oben, erloschene Lunte.
- Zustände werden **nie nur über Farbe** unterschieden, sondern zusätzlich über Icon und `aria-label` („verriegelt", „bereit", „gezündet").
- Optik stilisiert, mit CSS/SVG; keine Bild-Assets. Farbwelt: Mitternachtsblau + Gold/Orange (Feinjustierung über `/design`).

### Aufgaben & Daten

- Aufgabentypen: `mc`, `text`, `speedclick`, `memory`.
- Verteilung (Vorschlag, verbindlich): **6× `mc`** (inkl. Stufe 12), **3× `text`**, **2× `speedclick`**, **1× `memory`**.
  - `mc`: Stufen 1, 2, 4, 6, 9, 12
  - `text`: Stufen 3, 7, 10
  - `memory`: Stufe 5
  - `speedclick`: Stufen 8, 11
- Der Agent schreibt 12 deutsche Sylvester-/Neujahrs-Fragen (Bräuche, Feuerwerk, Traditionen weltweit, Vorsätze, Countdown, Glücksbringer). Inhalte bleiben in `stages.js` leicht editierbar.
- Platzhalter sind erlaubt, aber echte Inhalte sind gewünscht.

### `stages.js`-Datenmodell

```js
window.STAGES = [
  {
    stage: 1,
    type: "mc",
    question: "…",
    options: ["…", "…", "…", "…"],
    correctIndex: 2,
    reward: "✨ Funke gezündet — Stufe 1 brennt!",
    fuseLabel: "Lunte 1"
  },
  {
    stage: 3,
    type: "text",
    question: "…",
    answer: "Bleigießen",
    acceptedAnswers: ["Bleigießen", "Bleigiessen"],
    reward: "…",
    fuseLabel: "Lunte 3"
  },
  {
    stage: 5,
    type: "memory",
    pairs: 8,
    reward: "…",
    fuseLabel: "Lunte 5"
  },
  {
    stage: 8,
    type: "speedclick",
    targetCount: 6,
    timeLimitMs: 15000,
    reward: "…",
    fuseLabel: "Lunte 8"
  }
];
```

- `stage` 1–12, eindeutig und lückenlos.
- Felder je nach `type`; gemeinsame Felder: `stage`, `type`, `question` (bei `memory`/`speedclick` optional), `reward`, `fuseLabel`.
- `text` vergleicht normalisiert: trim, Kleinschreibung, Leerraum vereinheitlichen, Umlaute/ß tolerant (ä→ae, ö→oe, ü→ue, ß→ss). `acceptedAnswers` optional.

### Spielablauf

1. Beim Laden wird der Fortschritt gelesen und die Batterie gerendert.
2. Genau die nächste ungelöste Stufe ist **bereit**; alle späteren sind **verriegelt**, bereits gelöste **gezündet**.
3. Klick/Enter/Space auf eine bereite Stufe öffnet die Aufgabe in einem modalen Dialog (bevorzugt natives `<dialog>` mit Fokus-Falle und Escape).
4. **Richtig/gelöst:** Stufe wird gezündet, Belohnung erscheint (Text/Emoji, ca. 2,5 s, `aria-live`), die nächste Stufe wird bereit. Stufe 12 löst das Finale aus.
5. **Falsch/nicht gelöst:** „Blindgänger — versuch's noch mal!" erscheint (`aria-live`), die Stufe bleibt bereit, die nächste bleibt verriegelt, Retry ist möglich.
6. Die richtige Lösung wird **nie** verraten; unbegrenzte Retries, kein Hinweis-System.
7. Bei komplett gelöster Batterie bleibt Stufe 12 gezündet; ein Reload zeigt den Endzustand **ohne** erneutes Finale (kein Replay).
8. Footer-Reset (immer sichtbar, mit Sicherheitsabfrage) löscht Fortschritt und setzt die Batterie zurück.

### `speedclick`

- 6 nummerierte Ziele (1–6) erscheinen gleichzeitig an zufälligen Positionen.
- In aufsteigender Reihenfolge anklicken; Zeitlimit 15 s.
- Fehlklick (falsche Zahl) oder Zeitablauf = Blindgänger mit Retry.
- Sichtbarer Schalter **„Ohne Zeitdruck"** hebt das Zeitlimit auf (gleiche Aufgabe, keine Uhr).
- Tastaturbedienung über fokussierbare Ziele (Tab/Enter/Space).

### `memory`

- 8 Paare (16 Karten), kein Zeitlimit.
- Gelöst, sobald alle Paare gefunden sind; Fehlpaare werden kurz aufgedeckt und wieder umgedreht.
- Symbole aus dem Sylvester-Set (z. B. Rakete, Glücksschwein, Kleeblatt, Sektglas, Uhr, Feuerwerk, Hufeisen, Stern).
- Karten sind Buttons mit `aria-label`; der Zustand „aufgedeckt/verdeckt/gefunden" ist auch für Screenreader erkennbar.

### `COUNTDOWN_ENABLED`

- Konstante in `config.js`: `window.SYLVESTER_CONFIG = { countdownEnabled: false };`
- **AUS (Standard/Workshop):** rein sequenziell spielbar, unabhängig vom Datum; Finale sofort nach Lösung von Stufe 12.
- **AN:** Die Batterie ist am **31.12. und 1.1. ganztägig** spielbar (lokale Gerätezeit), Stufen der Reihe nach inkl. Nachhol-Logik. Finale erscheint sofort nach Lösung von Stufe 12, unabhängig von der Uhrzeit (auch z. B. um 14:30).
- Außerhalb 31.12./1.1. (und Toggle AN): Batterie komplett verriegelt, Hinweis „Zu früh dran — das Sylvester-Feuerwerk startet erst am 31.12./1.1.!".
- Die Datumsprüfung ist eine reine Funktion (injizierbares `now`) und dadurch testbar.

### Persistenz & Reset

- `localStorage`-Key z. B. `sylvester.progress.v1`, Inhalt: `{ solvedStages: [1, 2, …], completed: boolean }`.
- Beim Laden sanitisieren: nur Stufen 1–12, Duplikate entfernen, Lücken abschneiden (nur lückenloser Präfix zählt).
- `localStorage`-Zugriffe sind mit `try/catch` gekapselt. Falls Speicherung verweigert wird: Spiel läuft im Speicher weiter, dezenter Hinweis, kein Absturz.
- Ton-Einstellung separat, z. B. `sylvester.sound.v1` (`"on"`/`"off"`), Standard aus.
- Reset entfernt beide Spiel-Keys (Fortschritt; Ton-Einstellung darf erhalten bleiben) und rendert neu.

### Finale

- Wird ausgelöst, wenn Stufe 12 **neu** gelöst wird.
- Canvas-/CSS-Animation, ca. **15 s**: 4–5 Salven, Farbwechsel/-verläufe, Countdown-Einblendung „3–2–1", danach „Frohes Neues Jahr!".
- Danach schließt das Overlay **automatisch**; kein „Weiter"-Button, kein Replay.
- Ton: sichtbarer Schalter im Finale, **Standard aus**, Einstellung gemerkt, per **Web Audio** erzeugt (keine Dateien); AudioContext erst nach Klick.
- `prefers-reduced-motion`: keine bewegte Animation; statische Glückwunschkarte für ca. 3 s, danach automatisch schließen. Ton-Schalter bleibt verfügbar.
- Performance: begrenzte Teilchenzahl, `requestAnimationFrame`, keine externen Assets; auch auf älteren Tablets flüssig.

### Accessibility (WCAG 2.1 AA)

- Alle Stufen und Antworten per Tastatur bedienbar (sichtbarer Fokus, Enter/Space).
- Zustände über Icon + `aria-label`, nicht nur Farbe.
- Rückmeldungen (richtig/falsch, Belohnung) über `aria-live`.
- Jede Eingabe hat ein `<label>` bzw. `aria-label`.
- Kontrast mindestens 4.5:1 für Fließtext.
- `speedclick`: faires Zeitlimit + „Ohne Zeitdruck"-Alternative; `memory` ohne Zeitlimit.
- Animationen respektieren `prefers-reduced-motion`.
- Modaler Dialog: Fokus gefangen, Escape schließt, Fokus kehrt zur auslösenden Stufe zurück.

### Verifikation

- **Node-Bordmittel-Tests** (`node --test`, keine Abhängigkeiten) für die reine Kernlogik:
  - initiale Freischaltung (nur Stufe 1 bereit),
  - richtige/falsche Antwort verändert den Fortschritt korrekt,
  - Text-Normalisierung (Groß/Klein, Leerraum, Umlaute),
  - Countdown-Gate (31.12./1.1. spielbar, andere Tage gesperrt, injizierbares Datum),
  - Persistenz-Serialisierung/Sanitisierung und Reset.
- Zusätzlich **manuelle Browser-Prüfung** der UI, aller Aufgabentypen, des Finales und von Reload/Reset.
- Die Kernlogik wird so gekapselt, dass sie in Browser (klassisches Script) und in Node (`module.exports`-Shim) ladbar ist.

## Vorgeschlagene Dateistruktur

```
project-sylvester/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── config.js        # window.SYLVESTER_CONFIG
│   ├── stages.js        # window.STAGES (12 Aufgaben)
│   ├── game-logic.js    # reine Logik + Node-Export-Shim
│   ├── finale.js        # Canvas-Animation + Web Audio
│   └── app.js           # UI, Rendering, Dialoge, Persistenz
├── tests/
│   └── game-logic.test.js
├── specs/
│   ├── spec1.md … spec4.md
├── docs/adr/            # ADRs während der Umsetzung
└── CHANGELOG.md
```

Skript-Reihenfolge in `index.html`: `config.js` → `stages.js` → `game-logic.js` → `finale.js` → `app.js`.

## Epics & Akzeptanzkriterien

### Epic 1 – Batterie & Quiz-Kern

- Vertikale 12-Stufen-Batterie mit den drei Zuständen; Stufe 12 hervorgehoben.
- Nur Stufe 1 ist initial bereit; verriegelte Stufen sind nicht anklickbar.
- `mc`- und `text`-Aufgaben öffnen sich im Dialog; richtige Lösung zündet die Stufe, Belohnung erscheint, nächste wird bereit; falsche Antwort erzeugt einen Blindgänger und lässt den Fortschritt unverändert.
- Lückenloses Durchspielen 1–12 möglich; Stufe 12 zeigt in Epic 1 zunächst eine einfache Abschlussmeldung (Finale folgt in Epic 2).
- Fortschritt überlebt Reload; Footer-Reset setzt sauber zurück.
- Kernlogik-Tests laufen mit `node --test` durch.

### Epic 2 – Mini-Games, Countdown & Finale

- `speedclick` auf Stufe 8 und 11 (6 Ziele, Reihenfolge, 15 s, „Ohne Zeitdruck"-Schalter).
- `memory` auf Stufe 5 (8 Paare, kein Zeitlimit).
- `COUNTDOWN_ENABLED` in `config.js`; AUS = sequenziell, AN = 31.12./1.1. ganztägig, außerhalb gesperrt mit Hinweis.
- Großes Finale (Canvas, ~15 s, Salven, Countdown, Gruß, Auto-Schließen), Ton-Schalter (Standard aus, gemerkt), Reduced-Motion-Fallback.
- Robuste Persistenz (Sanitisierung, Fallback) und Reset.
- Tests um Countdown-Gate und Persistenz erweitert; alle Tests grün.

## Offene Umsetzungsdetails (Agent entscheidet beim Bauen)

- Exakte Farbpalette, Abstände, Typografie (über `/design`).
- Genaues Grid-Layout für `memory` auf verschiedenen Bildschirmbreiten.
- Konkrete Symbol- und Fragenauswahl.
- Interne Dateiaufteilung/Function-Namen.
- Ob der Reset-Dialog nativ (`confirm()`) oder als eigener Dialog umgesetzt wird.
- ADR-Pflicht nur bei großen, folgenreichen Entscheidungen (z. B. abweichender Epic-Zuschnitt, Persistenzschema).

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grill-Runde 1: Stack, Umfang, Batterie-Optik, Finale, Aufgabentypen, Inhalte, Reset, `speedclick` | Antworten eingearbeitet |
| spec2.md | Grill-Runde 2: App-Start, Dev-Toggle, Finale-Details, `memory`, `speedclick`, Verteilung, Verifikation | Antworten eingearbeitet |
| spec3.md | Grill-Runde 3: Finale-Dauer, Ton, Umgang mit falschen Antworten | Antworten eingearbeitet |
| spec4.md | Konsolidierte, gehärtete Umsetzungs-Spec | Abgeschlossen |
