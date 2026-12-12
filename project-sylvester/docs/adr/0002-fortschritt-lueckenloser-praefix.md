# 0002 - Fortschritt als lückenloser Präfix

## Status
Akzeptiert

## Kontext
`localStorage`-Daten können veraltet oder korrupt sein (manuell editiert, alte Version, doppelte Einträge). Die Freischaltung ist strikt sequenziell; gespeicherter Fortschritt darf nie eine spätere Stufe freischalten, wenn eine frühere fehlt. Ein Reset muss den Zustand sauber zurücksetzen.

## Entscheidung
Schema `sylvester.progress.v1`: `{ "version": 1, "solvedStages": [...], "completed": false }`. Beim Laden wird auf den lückenlosen Präfix ab Stufe 1 sanitisiert: nur Stufen 1..N, Duplikate und unbekannte Werte werden ignoriert, bei einer Lücke wird abgeschnitten. `completed` wird aus der Länge abgeleitet. Der Reset entfernt den Key; eine separate Ton-Einstellung (Epic 2) bleibt davon unberührt.

## Konsequenzen
- **Positiv:** Korrupte Daten können keine Stufen überspringen.
- **Positiv:** Schema ist versioniert und damit später migrationsfähig.
- **Negativ:** Keine Historie, Timestamps oder Fehlversuche pro Stufe — für das Spiel nicht nötig.
- **Negativ:** Ein bewusst manipulierter `localStorage` kann trotzdem alle Stufen als gelöst setzen; das ist bei einem lokalen Spiel ohne Sicherheitsanspruch akzeptabel.
