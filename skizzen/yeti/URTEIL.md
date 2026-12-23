# yeti: Wahl b

b (Bibber) hat die stärkste Figur: "der Yeti, dem immer kalt ist". Das versteht man sofort und erzählt es weiter. Zähneklappern, Eiszapfen an der Nase und die viel zu kleine Mütze sagen alle dasselbe. Die Stimmungen sind am deutlichsten verschieden: wütend stehen Stacheln ab und er dampft, traurig wird er blau und weint Eiswürfel. Auch das Meister-Bild mit der Kakao-Badewanne im Pokal ist das beste der drei.

Der Super "Schanzenschlitten" erzählt eine kleine Geschichte: Berg, Abfahrt, Absprung, Segeln. Er zeigt seine Bahn vorher und hat zwei klare Abwehrpunkte. Eine solche Bahn (Tal, dann Sprung) gibt es noch nicht, und sie ist reine Funktion von Startpunkt und Zeit.

Ähnlichkeit zu bekannten Figuren:
- a: weißes Fell, blaues Gesicht, zwei Hörner und Zähnchen von unten liegen zu nah an bekannten Schneemonstern. Gemeint sind der Yeti aus "Die Monster AG" (weiß, gehörnt) und der Schneemensch aus dem alten Rudolph-Film (weiß, blaues Gesicht). Das verletzt die Vorgabe "kein bekanntes Filmdesign".
- b: Minzfell, violettes Gesicht, pinke Nase und orange Mütze ergeben keine mir bekannte Figur.
- c: ebenfalls eigenständig.

a hat den besten Einzelgag (Mütze auf dem Horn) und die beste Silhouette. Die Rollkugel liegt aber zu nah an Riesenball und Steinschlag. Sie rollt außerdem immer am Boden, also stoppt sie jeder, der einfach stehen bleibt.

c ist originell und schön, liest sich aber als Berg oder Erdbeere mit Fahne statt als Yeti. Der Skifahrer verschwindet in Spielgröße. Der Riesenfuß verdeckt Tribüne und Platz, und man sieht den Ball unter dem Zeh schlecht.

## Noten
Reihenfolge: Silhouette / 24 px / Ausdruck / Super-Idee / Handwerk.
a: 9 / 8 / 8 / 6 / 9 (Abzug bei der Wahl: Ähnlichkeit zu Filmfiguren).
b: 6 / 7 / 9 / 9 / 8 (mit Horn und Mütze aus a wird die Silhouette etwa 8 bis 9).
c: 6 / 5 / 7 / 7 / 8 (eigenständig, liest sich aber als Berg statt als Yeti).

## Schwächen beheben
- Silhouette: Schwarz gefüllt ist b nur ein Zottelball mit Bommelmütze. Zwei kurze, kräftige Hörner ergänzen, die schräg nach außen über das Fell ragen. Farbe nicht hornbraun, sondern Apricot mit pinken Ringen, damit der Abstand zu Filmfiguren bleibt. Minzfell, violettes Gesicht und pinke Nase unbedingt behalten, nie Weiß mit Blau.
- 24 px: Eiszapfen und Zähne verschwinden. Zapfen etwa 1,4-mal so groß und heller zeichnen, Zahnreihe als ein klarer heller Block mit höchstens drei Zacken. Unter 40 px die Fellstriche im Inneren weglassen.
- Neutral wirkt durch die gefletschten Zähne leicht ängstlich oder grimmig. Brauen in der Mitte höher und Mundwinkel etwas nach oben, damit er freundlich bibbert. Das Zittern klein halten (höchstens 0,02 r) und bei reduzierter Bewegung abschalten.
- Das Gesicht ist dunkel und auf dunklen Flächen schwach. Violett oben links aufhellen und den hellen Fellrand am Gesicht verstärken.
- Höhe: Mit Mütze etwa 1,7 r. Mütze flacher setzen oder schräg aufs Horn hängen, Ziel höchstens 1,55 r über der Kopfmitte. In Karten, Banner und Anzeigetafel auf Beschnitt prüfen.
- Super nah am Tor: Die Rampe wird gestaucht. Berghöhe und Zeiten müssen mit der Strecke schrumpfen (Formeln im superUrteil).
- Der Schneeberg darf Spieler und Ball nicht verdecken und nicht wie ein Hindernis wirken: hinter den Spielern zeichnen, nach dem Absprung in 0,45 s schmelzen lassen, auf Schnee-Arenen bläulicher Ton mit dunkler Kontur.
- Der Preis (Schneemann) fehlt im Super-Ablauf. Er muss im Spiel auf dem Kopf des Blockers zu sehen sein. Die gespiegelte Richtung ist noch nicht angesehen worden.
- Mütze, Schal und Schlitten am Ball sind in Spielgröße viel Kleinkram: Der Ball muss als Ball erkennbar bleiben, Trefferkreis bleibt r 24.

## Aus den anderen übernehmen
- Aus a: Die zu kleine Bommelmütze sitzt schief auf EINEM Horn, das andere Horn ist frei und friert (mit etwas Reif an der Spitze). Das ist der beste Gag der drei und löst zugleich das Silhouettenproblem von b. Traurig hängt sie herunter, wütend steht sie steil, beim Tor fliegt sie hoch und landet wieder auf dem Horn.
- Aus a: die ausgearbeitete Schneemann-Zeichnung für den Preis (Export preis in a.js, mit Karottennase und Blecheimer) als Vorlage für den Zustand des Blockers.
- Aus a: Wer früh abwehrt, zahlt weniger. Im Tal abgefangen ist der Preis kürzer als im Segelflug.
- Aus c: eine Ankündigung am Boden. Während Berg und Abfahrt zeigt ein weicher Schatten oder eine gepunktete Schneespur, wo der Ball abspringt und wo er im Tor landet.
- Aus c: ein Abdruck im Netz als kleiner Toreffekt, hier Schlittenspur und Pulverschnee, der langsam verblasst.
- Nicht übernehmen: Schneelawine (zu nah an Riesenball und Steinschlag) und Riesenfuß (verdeckt zu viel, Ball schlecht sichtbar).

## Super
Der Super bleibt "Schanzenschlitten" aus b. Ball-Ort und Tempo werden jeden Schritt aus Startpunkt (fxBX, fxBY), Seite und fxT gesetzt, Schwerkraft 0, wie bei der Stachelkugel. Alle x-Werte gelten von links und werden für rechts gespiegelt. Kein Zufall.

Grundwerte:
- D = Abstand vom Start bis zum Zielpunkt (Tormitte wie target(): W - 0,45 * GOAL_W).
- m = clamp(D / 1200, 0,35, 1).
- Schneehöhen in y: Gipfel G - 236 * m (nie tiefer als G - 98), Tal G - 34, Lippe G - 98. Die Ballmitte liegt 40 darüber.

Phase 0, Berg:
- 0,30 s, immer gleich lang.
- x bleibt fest, y geht weich vom Startpunkt auf Gipfel - 40, aus der Ferne y 364. Ein hoch gestarteter Ball sinkt stattdessen auf den Gipfel.
- Das ist die Vorwarnung: Schneewall und Absprungpunkt sind schon zu sehen.

Phase 1, Abfahrt:
- 0,85 s * m, mindestens 0,40 s.
- Strecke 0,49 * D, Fortschritt u = k hoch 1,35 (wird schneller).
- Tal bei u = 0,72 mit Ballmitte y 566, dann hinauf zur Lippe mit Ballmitte y 502.
- Tempo waagrecht am Ende etwa 930 px/s.
- hoch 1,35 muss über die feste Mathe laufen (dmath). Fehlt dort pow, stattdessen u = 0,65 * k + 0,35 * k * k nehmen.

Phase 2, Segeln:
- 0,70 s * m, mindestens 0,35 s. Waagrecht gleichmäßig, aus der Ferne etwa 875 px/s.
- Parabel mit d = 0,51 * D, s = 0,75 * d, y = 502 - s * k + (46 + s) * k * k. Ziel ist y 548.
- Aus x0 = 512: Scheitel y 398 bei x etwa 1380, an der Torlinie y etwa 498, also klar unter der Latte (414).
- Für kleine Tore und andere Lattenhöhen: Liegt die Ballmitte an der Torlinie höher als Latte + BAR_T / 2 + r + 6, s verkleinern. Das Ziel-y folgt target().

Gesamt: 1,85 s aus der Ferne, etwa 1,05 s aus der Nähe. Bei D unter 200 kein Berg: 0,30 s Schlitten aufsetzen als Vorwarnung, dann gerader Schuss mit 1300 px/s. Notende mit endFx bei 2,4 s.

Schnee, Rampe und Schlitten sind nur Bild. Spieler laufen hindurch, getroffen wird nur der Ball mit r 24. Der Schütze lenkt den Ball nicht ab.

Abwehr: Jede Berührung durch den Gegner in jeder Phase stoppt den Super (endFx, zählt als Parade).
- Früh: ins Tal laufen und den Ball auf Kopfhöhe ohne Sprung nehmen (y 540 bis 585).
- Spät: unter dem Segelflug springen (Ballmitte y 398 bis etwa 500). Je näher am Tor, desto tiefer kommt der Ball. Wer in der Mitte nur stehen bleibt, wird überflogen.

Preis "Schneemann" (neuer Zustand, z. B. snowT):
- Der Blocker steckt mit Karottennase und Eimer im Schnee, kann laufen (70 % Tempo) und schießen, aber nicht springen.
- In Phase 0 und 1 abgefangen: 0,5 s. Im Segelflug: 1,0 s.
- Kein Wegstoßen, kein Betäuben. Der Zustand beginnt in der Luft sofort, der Spieler fällt normal.
- Schutzblase verhindert den Preis (in HURT aufnehmen).

Vor der Freigabe in der Simulation prüfen: links und rechts spiegelgleich, Tor aus x0 = 200, 512, 900, 1300 und 1500, kein Kontakt mit der Latte, Abwehrquote ähnlich wie Flex und Rizz. Ist er zu schwer, zuerst s auf 0,70 * d senken.
