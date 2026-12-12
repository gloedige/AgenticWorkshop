# 0004 - „Tres!“-Fenster mit pausiertem nächsten Zug

## Status
Akzeptiert

## Kontext
Nach der vorletzten Karte soll die menschliche Person drei Sekunden Zeit haben, „Tres!“ zu rufen. Der nächste Spieler darf in dieser Zeit nicht handeln, und bei Ablauf müssen zwei Strafkarten gezogen werden. Die Engine soll dabei DOM-frei und testbar bleiben; echte Timer gehören nicht in die reine Logik.

## Entscheidung
Die Engine legt beim Legen der vorletzten menschlichen Karte ein `tresWindow` mit `playerId`, `startedAt`, `expiresAt` und `durationMs` an. Der `GameService` startet daraus einen UI-Countdown und **pausiert die Bot-Planung**, solange ein Fenster offen ist. `callTres` schließt das Fenster; `resolveTresTimeout` fügt bei Ablauf zwei Strafkarten hinzu (oder verwirft das Fenster, wenn die Hand nicht mehr bei einer Karte ist). Bots rufen automatisch über ein `tres-called`-Event; der Regeln-Button ist während des Fensters deaktiviert.

## Konsequenzen
- **Positiv:** Fairer, sichtbarer Countdown; keine schnelle Bot-Aktion kann das Fenster verkürzen.
- **Positiv:** Engine bleibt ohne Timer/DOM testbar; der Service besitzt die Echtzeit-Orchestrierung.
- **Negativ:** Der Service hält zusätzlichen Timer-Zustand und muss ihn bei Neustart/Destroy aufräumen.
- **Negativ:** Bei einem Tab-Wechsel kann das Fenster durch die Zeit trotzdem ablaufen; das entspricht dem bewussten Zeitdruck.
