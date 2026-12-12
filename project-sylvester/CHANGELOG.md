# Changelog – Sylvester-Feuerwerk-Batterie

## [2026-12-12]

- Spec in drei Grill-Runden gehärtet; Umsetzungsgrundlage in `specs/spec4.md` abgeschlossen.
- Epic 1 umgesetzt: Die Feuerwerksbatterie zeigt zwölf Lunten von unten nach oben; nur die nächste Stufe ist zündbar, gelöste Stufen brennen.
- Multiple-Choice- und Texteingabe-Fragen mit Blindgänger-Feedback, Belohnung und automatisch freigeschalteter nächster Lunte.
- Fortschritt übersteht einen Reload; der Footer-Reset startet eine neue Runde.
- Kernlogik durch automatisierte Tests abgesichert.
- Epic 2 umgesetzt: Geschicklichkeitsspiel (sechs Raketen in Reihenfolge, 15 Sekunden, optional ohne Zeitdruck) und Memory (acht Paare).
- `COUNTDOWN_ENABLED` ergänzt: am 31.12. und 1.1. ganztägig spielbar, außerhalb mit Hinweis verriegelt.
- Großes Mitternachts-Finale mit Countdown, mehreren Feuerwerkssalven, Gruß, optionalem Ton und ruhiger Reduced-Motion-Variante.
- Das Finale erscheint sofort nach der letzten Lunte; der Footer-Reset startet weiterhin eine neue Runde.
- Batterie-Ansicht auf eine 3D-Draufsicht umgestellt: zwölf runde Röhren in einem 4×3-Block, Stufe 1 unten links bis Stufe 12 oben rechts.
- Stufe 12 bleibt optisch eine normale Röhre und trägt nur das zusätzliche Label „Finale".
