# 0002 - Epic 1 erhält einen minimalen Zufalls-Bot

## Status
Akzeptiert

## Kontext
Der Plan ordnet Bots und die „Tres!“-Logik Epic 2 zu. Epic 1 soll aber nach dem Review bereits eine vollständige, spielbare Runde ermöglichen. Ohne einen Bot könnte die menschliche Person nach dem ersten Zug nicht weiterspielen.

## Entscheidung
Epic 1 bekommt in `bots.ts` einen minimalen, legalen Zufalls-Bot. Die Aktionsform (`play` / `draw` / `take-penalty`) bleibt stabil. Epic 2 ersetzt die Zufallsauswahl durch die Mittel-Heuristik und ergänzt „Tres!“, Accessibility und Design; Epic 3 ergänzt Leicht/Schwer und den Schwierigkeitswähler.

## Konsequenzen
- **Positiv:** Epic 1 ist end-to-end spielbar und reviewbar.
- **Positiv:** Die Bot-Schnittstelle bleibt über die Epics hinweg gleich.
- **Negativ:** Der Zufalls-Bot spielt in Epic 1 nicht „plausibel“ im Sinne des Endziels; das wird bewusst erst in Epic 2 erreicht.
