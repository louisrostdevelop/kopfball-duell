# Stand Lauf nacht2-welten

Code: `claude/nacht2-welten` (Grundlage `claude/inhalte-stand`, 1.1.0). Alles Neue ist auf Vorrat: auf der normalen Seite unsichtbar, voll spielbar im Labor (`npm run labor`) und lokal mit `/?inhalte=alle`. Freischalten: `npm run inhalte -- aktiv <art> <id>`.

Bilder: je Art `uebersicht.jpg` mit Nummer und Name, je Inhalt ein Ordner mit Einzelbildern in 1280x720 und 844x390 und `film.mp4`.

## Übernommen
- **Gerüst der Spielmodi** auf 1.1.0
- **Regelsätze** (`modi/`): Brause-Rausch, Kerzenknall, Tresorknacker, Schnarchriese, Kopfüber
- **Minispiele** (`modi/`): Hatschi!, Ringelschlange, Weck das Haus
- **Freunde-Serie** (`modi/hof`): Bis die Laterne angeht, erster mit fünf Siegen
- **Bosse** (`modi/`): Der Schrottkran, Das Gewitterschaf, Der rote Teppich
- **Arenen** (`arenen/`): Winterdorf, Kinderzimmer, Wolkenreich, Piratenschiff, Naschfabrik, Spukschloss, Raumstation, Zauberlabor
- **Köpfe** (`koepfe/`, `tore/`): Herr Tropf, Graf Schlürf, Opa Zwirbel, Happs, Frida Fährte, Königin Summ, je mit eigener Torexplosion

## Draußen
- nichts

## Geprüft am Endstand
- Unit-Tests: 2098 grün, Lint sauber; jeder Commit für sich geprüft
- Browser-Tests: 614 grün. Rot blieben vier, die auch auf der Grundlage rot sind (dreimal Captcha ohne Netz, einmal Startkarte auf Russisch an diesem Datum); sechs weitere fielen nur unter Last durch und sind einzeln grün

## Offen
- Töne nicht angehört, keine echten Handys, Texte in es, pt, uk, ru nicht von Muttersprachlern gelesen
- Bildzeit knapp über dem Ziel von 1,2: Brause-Rausch 1,28, Kopfüber 1,23
