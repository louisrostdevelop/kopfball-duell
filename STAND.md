# Stand nacht2-feinschliff: fertig

- **Ausliefern:** `claude/nacht2-fertig`, alles auf Vorrat, einzeln freigebbar (`docs/inhalte.md`, „Freigeben“)
- **Anspielen:** `claude/nacht2-vorschau`, derselbe Stand, alles freigeschaltet: `npm run serve`, `http://localhost:8765`
- **Auswählen:** `AUSWAHL.md` mit den Bögen `1-arenen.jpg` bis `9-rahmen.jpg`

## Übernommen
8 Arenen, 6 Köpfe samt Meister-Tor, 12 Spielmodi (5 Regelsätze, 3 Minispiele, 3 Bosse, 1 Serie), 24 Toranimationen, 14 Bälle, 16 Schuhe, 12 Emotes, 12 Gesichter, 12 Rahmen.

## Nicht enthalten
`claude/nacht2-glanz` (neu gezeichnete alte Köpfe, Arenen, Power-ups, Wetter) ändert Vorhandenes und steht getrennt zur Wahl, Bilder in `claude/bilder-nacht2-kosmetik`.

## Nach zwei Spielrunden verbessert
- Lobby: Anpfiff immer im Bild, Spielmodi erklärt, gesperrte Arenen sagen warum, Kopfwahl des Gasts gilt
- Serie: Ziel in der Anzeige, das Ende feiert die Serie
- Ausrüstung und Shop: Gesperrtes ansehen, Gekauftes gleich tragen, Emotes tauschen die Plätze, feste Reiter
- Endbild: ganze Namen, Eigentore des Gegners erklärt
- Hatschi! belohnt Mitspielen, Ringelschlange zeigt den Weg und nimmt keine Ringe mehr weg
- Steuerungshinweis lesbar, online heißt die Pause „Menü“

## Geprüft
Unit 2327 von 2327, Datenbank 34 von 34, Rollback 3000 Spiele gleich, 2910 Kombinationen aus Bühne, Kopf und Super ohne Fehler, beide Builds, gebaute Seite mit allem freigeschaltet. Browser-Suite: alles grün bis auf die drei Captcha-Tests, die einen hier gesperrten fremden Server brauchen; sieben Zeitfehler unter Last waren einzeln wiederholt grün.
