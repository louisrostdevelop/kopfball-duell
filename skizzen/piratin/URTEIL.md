# piratin: Wahl c

C (Käpt'n Welle) hat als einzige eine Idee, die man weitererzählt: Ihre Haare sind das Meer, und ihr Piratenhut ist das Schiff darauf. Die Stimmung färbt die ganze Figur (hellblau, grau, sturmblau) und ist deshalb auch klein lesbar. Bei 24 px bleiben rotes Segel, blaues Haar und Klappe klar getrennt. Das kräftige Seeblau ist in der Familie neu (Yuki ist nachtblau, Tina türkis), und ich sehe keine Nähe zu einer bekannten Figur oder Marke.

A ist sauber gezeichnet und bei 24 px am schnellsten als Piratin erkannt. Roter Hut, Klappe und Knochen sind aber die Standardpiratin. Der Haken am Zopf geht in der Silhouette unter, und der Super ist im Kern ein gerader Schuss mit Vorwarnung.

B hat Witz und den besten Super. Ich lehne den Kopf aber wegen der Ähnlichkeit ab: rotoranger Zopf, Sommersprossen, Zahnlücke und Piratenmotiv erinnern an Pippi Langstrumpf, und der Name 'Klabauta' mit roten Haaren erinnert an Pumuckl (Nachfahre der Klabauter). Dazu wird der dunkle Rumpf bei 24 px mit der Klappe zu einem dunklen Block.

Der Super von C ist neu, aber zu erklärungsbedürftig: Weg, Abtauchen, Kreuz und Sprung sind vier Schritte. Der Ball ist zeitweise nicht berührbar, und die Regel hängt an der Position des Gegners. Steht er am Tor, ist die Abwehr geschenkt; steht er nah am Schützen, bricht die Bahn. Die Welle aus B versteht man sofort, und sie passt besser zu C als zu B: Das Meer schwappt aus ihren Haaren, und ihr Hut-Schiff trägt den Ball.

## Noten
Reihenfolge Silhouette / 24 px / Ausdruck / Super-Idee / Handwerk.
a: 6 / 8 / 8 / 6 / 8
b: 7 / 6 / 9 / 9 / 8 (Abzug außerhalb der Noten: Nähe zu Pippi Langstrumpf und Pumuckl)
c: 6 / 8 / 7 / 7 / 8 (mit der Welle aus B: Super-Idee 9)

## Schwächen beheben
- Silhouette: Schwarz ausgefüllt ist es ein unruhiger Klumpen. Rumpf breiter und mit deutlich hochgezogenen Spitzen zeichnen (Umriss wie ein Zweispitz), Segel als ein klares Viereck, hinten genau eine große eingerollte Haarwelle. Die kleine Locke vorn weglassen oder ohne weiße Lücke anlegen.
- Höhe: 1,9 Radien über der Mitte ist zu viel, dadurch wird das Gesicht in Kacheln und bei 24 px winzig. Ziel: höchstens 1,7 oben und 1,45 hinten. Mast und Fahne kürzen, den Rumpf tiefer ins Haar setzen.
- Haare lesen sich vorn als blauer Helm. Mehr Meer zeigen: Schaumkrone als klare Wellenkante, zwei bis drei echte Wellenspitzen in der Stirnlinie, und das Schiff sinkt sichtbar ein.
- Wütend ist zu brav (zwei Hasenzähne). Zusammengebissene Zahnreihe mit Goldzahn, tiefe Braue, Schiff steil aufgebäumt. Traurig braucht eine Träne oder ein Leck und mehr Unterschied im Gesicht, nicht nur in der Farbe.
- Augenklappe: Braue und Klappe verschwinden halb unter dem Haar. Mehr Luft zur Stirnlinie lassen. Froh mit hochgeschobener Klappe muss man auch bei 40 px sehen.
- Blaues Haar steht im Menü auf blauem Grund: hellere Haartöne und der volle weiße Rand müssen es tragen. Auf beiden Untergründen prüfen.
- Das Segelkreuz etwas dicker zeichnen, damit es bei 24 px als X lesbar bleibt, und bei beiden Blickrichtungen gerade halten.
- Der Preis ist in keinem Blatt zu sehen. Er muss gezeichnet und im Spiel geprüft werden.
- Während des Supers trägt sie keinen Hut: Dieser Zustand (nur Meereshaar) muss gut aussehen, und das Schiff muss danach sichtbar zurückkehren, auch nach einer Abwehr.

## Aus den anderen übernehmen
- Ganzer Super 'Flut' aus B statt 'Kurs aufs Kreuz', mit C verschmolzen: Die Welle schwappt aus ihren Haaren, und statt der Planke trägt ihr Hut-Schiff den Ball auf dem Kamm. Der Ball bleibt immer ganz vor dem Segel sichtbar. Vorschlag für den Namen: 'Volle Welle'.
- Aus C behalten: rotes Schatzkarten-Kreuz auf dem Rasen am Brechpunkt vor dem Tor, sichtbar ab dem Schuss. Es ist nur Vorwarnung ohne Wirkung. Keine gestrichelte Bahn.
- Aus B: Das Tor läuft voll Wasser, ein Fisch springt heraus. Auf dem Rasen bleibt eine deutliche nasse Spur mit Schaumkante.
- Aus B: der Preis mit dem zappelnden Fisch auf dem Kopf (Funktion preis in b.js als Vorlage).
- Aus B: das heimliche Lugen unter der Augenklappe etwa alle 6 s, mit kerngesundem Auge darunter.
- Aus B für Meister: Der Hut fliegt vom Kopf, landet im Wasser und wird zum großen Schiff, dann springt sie an Bord. Danach Segel mit Kreuz und Goldregen aus C.
- Aus A: Fahne nach dem Tor kurz auf der Latte, hier mit dem Kreuz statt den Knochen (nur wenn das Bild nicht zu voll wird).
- Tor-Jubel aus C behalten: Das Schiff umsegelt einmal ihren Kopf.

## Super
Super 'Volle Welle' (Schlüssel z. B. wave): eine wachsende Welle trägt den Ball und bricht vor dem Tor. Alle Zahlen sind am Tisch gerechnet und im Spiel zu prüfen.

GRUNDWERTE: side = +1 für Spieler 0, -1 für Spieler 1. gl = Torlinie (W - GOAL_W bzw. GOAL_W). kipp = gl - side*150. Startpunkt x0,y0 = Ball nach dem Vorholen in fireSuper. D = max(0, (kipp - x0)*side). Schwerkraft 0. Ballposition je Schritt aus Phase und Zeit rechnen und über die Geschwindigkeit setzen (wie clone). Zusatzzustand nur x0, y0, Phase und Phasenbeginn.

PHASE 0, ANSCHWELLEN, 0,20 s: x bleibt x0, Ball gleitet von y0 auf den Kamm y = G - 55 - 34 = 551. Das Schiff springt vom Kopf unter den Ball, das Kreuz erscheint am Punkt kipp. (B hatte 0,14 s; länger wegen hoher Starts und besserer Vorwarnung.)

PHASE 1, SURFEN: Tempo v = clamp(D/1,25; 420; 800), gleichmäßig, Dauer D/v. s = Weg/D. Kammhöhe h = 55 + 130 * min(1, D/500) * s^1,5, Ball y = G - h - 34. Am Kipppunkt also höchstens h = 185, y etwa 421. Das ist bewusst niedriger als 205 bei B: Dort käme der Ball beim Brechen nur etwa 3 px unter der Latte durch. Bei anderer Torhöhe den Ball am Kipppunkt nie höher als barY + 6 legen.

PHASE 2, BRECHEN, 0,20 s: x gleichmäßig von kipp bis gl + side*52 (etwa 1010 px/s), y gleichmäßig auf 540. An der Torlinie liegt der Ball bei etwa y 500 und damit sicher unter der Latte (Unterkante 420). Bei D = 0 folgt Phase 2 direkt auf Phase 0, dann von der tatsächlichen Position aus. Endet der Lauf ohne Tor, endFx; Notbremse nach 2,6 s.

DAUER: aus normaler Entfernung etwa 1,65 s, vom eigenen Tor etwa 2,0 s, aus der Nähe mindestens 0,4 s.

ABWEHR: Ball berühren, jederzeit in allen Phasen. Etwa in der ersten Hälfte des Wegs reicht der stehende Kopf (Ball y über 508), danach muss man springen, beim Brechen vor der Linie reicht wieder der Kopf am Boden. Eine Berührung beendet den Super, die Welle fällt in sich zusammen. Die Welle selbst ist NUR Bild: kein Schieben des Verteidigers (B hatte bis 95 px; streichen, denn es wirkt unfair und kostet Zustand). Der Kopf des Verteidigers bleibt sichtbar: Welle dort auf etwa 45 % Deckkraft oder Kopf davor zeichnen.

PREIS 'Fisch auf dem Kopf': 1,2 s lang 35 % langsamer (Lauftempo mal 0,65), Springen und Schießen bleiben normal. Ein Fisch zappelt auf dem Kopf (höchstens 3-mal je Sekunde), Tropfen an den Schuhen. Eigener Timer (z. B. fishT) in state.js, player.js, rbfix.js und in der Tempo-Rechnung des Bots; Super in HURT eintragen, damit die Schutzblase den Preis abfängt.

PRÜFEN: Links und rechts spiegelgleich; Start vom Boden, aus der Luft (y 250), dicht vor dem Tor und vom eigenen Tor; kleine und große Tore; Hindernisse; keine Lattentreffer ohne Berührung.
