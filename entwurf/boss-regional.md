# boss-regional: Der Schrottkran
Magnus hat einen Kran mit Riesenmagnet, der dir den Ball klaut, aber du kannst ihn hochspringen und wieder herunterköpfen!
Bild: ./skizzen/boss-regional/a.png

Andere Skizzen: Magnus der Zauberer ./skizzen/boss-regional/b.png; Kopfüber an der Decke ./skizzen/boss-regional/c.png

## Warum
Der Schrottkran passt am besten zu Magnus (Magnet) und hat die stärkste Silhouette: Ein Riesenmagnet klaut den Ball, du köpfst ihn frei. Der Ball bleibt immer sichtbar und spielbar, der Zustand sind wenige Zahlen. Skizze 2 nimmt den Ball alle 15 s für 1,8 s aus dem Spiel und passt kaum zu Magnus. Skizze 3 ist witzig, braucht aber Deckenlauf und eine neue Bot-Steuerung und schenkt dem Spieler leere Tore. Korrigiert an Skizze 1: (a) Hängehöhe 344 ist zu hoch: Im Test mit der echten Physik springt Bolt nur 161 px und braucht dort 164, deshalb 380. (b) 1,6 s Fahrt wäre auf 1763 px Feldbreite schneller als jeder Kopf, deshalb höchstens 420 px/s. (c) „w5, sonst 120 s“ stimmt nicht: Bei „Erster bis 5“ läuft keine Uhr, die 900-s-Grenze braucht also eine eigene Regel. (d) Harte Schüsse reißen sich los, damit kein sicheres Tor gestohlen wird. Aus Skizze 2 übernommen: kein Griff in Tornähe.

## Entwurf
NAME: Der Schrottkran

RAHMEN: regional.4, magnus, Stärke 2, w5, Arena-Physik stadion, obs "off", Power-ups normal. Neue Regel kran:1, nur hier.

AUFTRITT 3,5 s vor dem Countdown, Tippen überspringt: Magnet senkt Magnus ab, plumps, Helm rutscht über die Brille, Lampe an.

ABLAUF (nur Phase play)
0 Pause: 8 s nach Anpfiff, sonst 12 s; nach Anstoß mindestens 4 s. Wartet, solange Super fliegt, Ball am Magnetschuh klebt oder näher als 300 px an einem Tor ist.
1 Warnung 1,5 s: Kreis (Radius 200) folgt dem Ball mit 200 px/s, steht die letzten 0,5 s.
2 Griff 0,5 s: Ballmitte im Kreis und Tempo unter 900: Ball schwebt auf y=380. Sonst hängt Schrott dran, zurück zu 0.
3 Fahrt mit höchstens 420 px/s, höchstens 2 s, Richtung x=fw(430); dann fällt er ohne Tempo.
Gegenmittel: wegschießen, hart schießen oder hochspringen und köpfen. Jede Berührung in 2/3 löst sofort, Tempo ×1,2 (Deckel maxBall). Gilt für beide.

ZUSTAND st.kr (nur Zahlen): z 0–3; t 0–12 s; x 0–W; bx, by Ballstart beim Griff; n Einsätze 0–99. Kein Zufall. Tor: z=0.

SERVERGRENZEN: Torjubel frühestens nach 1,5 s überspringbar (Minimum etwa 18 s). Ab st.el 600 endet das Spiel bei Führung, sonst goldenes Tor; bei 800 Schluss.

COMPUTER: Die Ballvorhersage (world.js) rechnet Griff, Fahrt und Fall mit. In 2 steht Magnus 0,5 s still (Fernsteuerung). Botlab stellt Pause (10–16 s) und Stillstand (0–1 s) ein, bis die Siegquote höchstens 5 Punkte vom heutigen Spiel abweicht.

STIMMUNG: Sonnenuntergang #3B1E6D, #B03A7E, #FF8A4C, Sonne #FFE9A3; Rasen #8DB04A, Kran #FFC22E, Magnet #E5304A, Strahl #FF4FD8, Kontur #0A1230. Gegenlicht von links. Autowürfel, Blechroboter, Katze im Führerhaus. Anzeige: Schild „Boss“, kein Text im Spiel. Roboter jubeln; bei Tor gegen Magnus klebt sein Helm am Magneten.

TON: Warnung count (2-mal), Griff gfx-ufo leise, Fehlgriff wallhit, Befreien head plus bumper, Auftritt gfx-katze.

WENIGER BEWEGUNG: Auftritt als Standbild 1,5 s, Lampe dauerhaft an, kein Pendeln, kein Wackeln; Kreis und Fahrt bleiben.

NIEDRIGE GRAFIK: Kulisse als ein Standbild, vier Roboter, Strahl als eine Fläche ohne Verlauf, kein Kleinschrott. Kreis, Magnet und Lampe immer.

## Beim Bau besser
- Der Magnet ragt oben fast in die Anzeige, der Ausleger läuft dahinter durch: Magnet kleiner (etwa 150 breit), Unterkante knapp über dem hängenden Ball, Ausleger unterhalb der Anzeige oder klar abgeblendet.
- Ball und Magnet hängen in der Skizze nicht sichtbar zusammen: Ball direkt unter die Pole setzen, zwei kräftige Feldlinien dazwischen, damit Klauen in einer Sekunde lesbar ist.
- Der pinke Strahl verschwimmt mit dem rosa Himmel: Himmel hinter der Feldmitte dunkler, Strahlkanten hell mit dunkler Kontur, Bodenkreis dick (mindestens 3 px bei 568x320) und mit dunklem Rand.
- Warnung, Griff und Fehlgriff brauchen drei klar verschiedene Bilder: gestrichelter Kreis, voller Kreis mit Ball am Magneten, Schrott am Magneten mit enttäuschter Katze.
- Der Kran verdeckt rechts den Torbereich und das gelbe Führerhaus zieht den Blick vom Tor ab: weiter nach hinten, kühler und dunkler, Torrahmen davor hell.
- Die Katze ist nur eine flache orange Form ohne Ausdruck: größer, mit Pfoten am Hebel und Blick zum Ball, Schreck bei Befreiung.
- Magnus' Fernsteuerung und Helm sind am Handy zu klein: Helm mit großem Hufeisenzeichen, Fernsteuerung mit einer Antenne, die nur beim Einsatz leuchtet. Trefferfläche des Kopfs bleibt unverändert.
- Der Rasen wirkt flach und die braunen Flecken wie Fehler: Ölpfützen mit Himmelsspiegelung, Reifenspuren, langes Gegenlicht und Schatten von Magnet und Ball auf dem Boden.
- Die Autowürfel haben zu gleichförmige Risse: Scheinwerfer, Kennzeichen ohne Text, Stoßstangen und Falten unterschiedlich zeichnen, hintere Reihe blasser für Tiefe.
- Echte Feldbreite 1763 statt 1280 zeichnen: Alles erscheint am Handy kleiner, deshalb bei 568x320 prüfen. Die Punktlinie der Flugbahn ist nur Skizze und kommt nicht ins Spiel.
