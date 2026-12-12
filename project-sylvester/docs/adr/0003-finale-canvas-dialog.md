# 0003 - Mitternachts-Finale als modaler Canvas-Dialog mit Web Audio

## Status
Akzeptiert

## Kontext
Das Finale muss rund 15 Sekunden laufen, mehrere Salven und Farbwechsel zeigen, automatisch schließen, optional Ton anbieten, ohne externe Assets unter `file://` funktionieren und `prefers-reduced-motion` respektieren. Optionen waren CSS-Animationen, Canvas oder externe Animations-/Audio-Bibliotheken.

## Entscheidung
Ein eigenes `<dialog>` mit vollflächigem Canvas und einem kleinen Partikelsystem (`requestAnimationFrame`, Teilchen-Cap). Der Dialog wird per `showModal()` geöffnet, fokussiert den Ton-Schalter und schließt nach 15 Sekunden automatisch; Escape schließt ihn ebenfalls. Ton wird per Web Audio synthetisiert, ist standardmäßig aus und die Präferenz wird in `localStorage` gemerkt. Bei `prefers-reduced-motion` erscheint statt der Animation eine statische Glückwunschkarte für rund 3 Sekunden.

## Konsequenzen
- **Positiv:** Keine externen Abhängigkeiten oder Assets; offline- und doppelklickfähig.
- **Positiv:** Native Modal-/Fokus-Semantik durch `<dialog>`.
- **Negativ:** Animation, Timer und `AudioContext` müssen im `close`-Handler selbst aufgeräumt werden.
- **Negativ:** Der Ton ist synthetisch und klingt nicht wie ein echtes Feuerwerk — für den Workshop ausreichend.
