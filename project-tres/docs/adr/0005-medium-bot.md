# 0005 - Mittel-Bot-Heuristik nur mit öffentlichen Infos

## Status
Akzeptiert

## Kontext
Epic 1 hatte nur einen legalen Zufalls-Bot. Epic 2 verlangt einen plausibleren Mittel-Bot, ohne dass dieser fremde Hände sieht oder die Regeln verletzt. Leicht/Schwer und der Schwierigkeitswähler folgen in Epic 3.

## Entscheidung
`chooseMediumBotAction` bewertet nur legale Züge und ausschließlich öffentliche Informationen: eigene Hand, oberste Ablagekarte, aktuelle Farbe, Richtung und Handanzahlen. Sonderkarten — einschließlich Wilds — werden gegenüber Zahlen bevorzugt, die häufigste eigene Farbe wird gehalten und Wild-Farben werden nach der häufigsten eigenen Farbe gewählt. Bei offener Strafe wird die niedrigste ausreichende Draw-Karte gestapelt. Gegen Spieler mit wenigen Karten werden Draw-/Skip-/Reverse-Karten höher bewertet. Das gezielte Sparen von Wilds ist der Schwer-Heuristik in Epic 3 vorbehalten. `easy` bleibt zufällig; `hard` nutzt bis Epic 3 dieselbe Mittel-Heuristik.

## Konsequenzen
- **Positiv:** Der Bot spielt legal und spürbar taktischer als der Zufalls-Bot.
- **Positiv:** Keine versteckten Informationen; die Funktion bleibt gut testbar.
- **Negativ:** Die Bewertung ist bewusst einfach und keine starke KI; echte Schwierigkeitsunterschiede kommen erst in Epic 3.
