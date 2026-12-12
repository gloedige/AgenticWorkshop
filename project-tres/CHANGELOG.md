# Changelog – tres

## [2026-12-12]

- Projekt-Spec in drei Grill-Runden gehärtet; Umsetzungsgrundlage in `specs/spec4.md` abgeschlossen.
- Epic 1 umgesetzt: Angular-21-Grundgerüst mit Vitest und reine Spiel-Engine für Deck, Matching, Sonderkarten, Stapeln, Ziehen, Nachmischen und Rundenende.
- Start-Screen mit optionalem Namen, 1–3 Bots und Spielregeln; runder Spieltisch mit eigener Hand, Bot-Sitzplätzen und Stapeln.
- Spielbare Runde gegen Zufalls-Bots inklusive Farbwahl, Strafen, Gewinn-Screen und „Neue Runde“.
- Eigenes, klassisch angelehntes Kartendesign mit Farb-Symbolen und eigener Kartenrückseite.
- 27 Unit-Tests für Spiellogik und Bot-Entscheidungen; Produktions-Build erfolgreich.
- Epic 2 umgesetzt: Mittel-Bot-Heuristik mit Sonderkarten-Priorität, Farbstrategie, Wild-Farbwahl und Stapeln der niedrigsten ausreichenden Strafe — nur mit öffentlichen Infos.
- „Tres!“-Ruf mit sichtbarem 3-Sekunden-Countdown, automatischem Fokus auf den Ruf-Button, pausiertem nächsten Zug und 2 Strafkarten bei Ablauf.
- Spielregeln um den „Tres!“-Ruf ergänzt; Sonderkarten haben erklärende Tooltips.
- Accessibility-Politur: Tastaturfokus, `aria-live`-Hinweise, Farb-Symbole, Kontrast und Reduced Motion.
- Tests auf 39 erweitert; Produktions-Build erfolgreich.
- Projektabschluss: Epic 1 + 2 sind umgesetzt und verifiziert; Epic 3 bleibt als optionales eigenes Feature offen.
