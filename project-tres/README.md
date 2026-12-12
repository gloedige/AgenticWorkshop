# tres

Ein digitales Shedding-Kartenspiel: 1 menschliche Person gegen 1–3 Bots. Wer zuerst alle Handkarten loswird, gewinnt die Runde. Sonderkarten, Stapeln von Draw-Karten und ein eigener neutraler Karten-Look — kein UNO-Markenbezug.

## Entwicklung

```bash
npm install
npm start        # http://localhost:4200
npm run build
npm test         # Vitest
```

## Stand

- **Epic 1:** Spiel-Kern, Start-Screen, spielbare Runde gegen Zufalls-Bots, Regeln, Gewinn/Neue Runde.
- **Epic 2:** Mittel-Bot-Heuristik, „Tres!“-Ruf mit 3-s-Countdown, Accessibility- und Design-Politur.
- **Epic 3 (optional, nicht umgesetzt):** Bot-Schwierigkeitsgrade Leicht/Schwer und Schwierigkeitswähler — kann später über `/plan-custom-epic` ergänzt werden.

**Projektstand:** Epic 1 + 2 sind abgeschlossen, getestet und gebaut. Das Projekt ist damit für den Workshop-Umfang fertig.

Specs: `specs/spec1.md`–`spec4.md` · Architektur-Entscheidungen: `docs/adr/`.
