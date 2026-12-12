# 0001 - Klassische Scripts ohne Build-Schritt

## Status
Akzeptiert

## Kontext
Die App muss per Doppelklick auf `index.html` unter `file://` laufen (Entscheidung aus der gehärteten Spec). Dort werden ES-Module und `fetch` blockiert. Gleichzeitig sollen die Stufendaten getrennt von der UI-Logik liegen und die Kernlogik mit Node-Bordmitteln testbar sein. Optionen waren: (a) Bundler/Server, (b) ES-Module mit lokalem Server, (c) klassische Scripts mit globalen Namespaces.

## Entscheidung
Klassische Scripts, per `defer` in fester Reihenfolge geladen: `config.js`, `stages.js`, `game-logic.js`, `app.js`. Daten als `window.STAGES`, Konfiguration als `window.SYLVESTER_CONFIG`, Logik als `window.SylvesterLogic`. `game-logic.js` bleibt DOM-frei und exportiert zusätzlich über `module.exports`, wenn es unter Node geladen wird.

## Konsequenzen
- **Positiv:** Kein Build, keine Installation, offline- und doppelklickfähig; Kernlogik ohne DOM testbar.
- **Negativ:** Keine Import/Export-Struktur; globale Namespaces brauchen Disziplin.
- **Negativ:** Neue Skripte müssen in `index.html` in der richtigen Reihenfolge ergänzt werden.
