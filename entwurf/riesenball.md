# riesenball: Kerzenknall (Torten-Party)
Ihr spielt auf einer riesigen Geburtstagstorte: Jede Berührung zündet eine Kerze an und macht den Ball dicker, und bei der zehnten Kerze platzt er in Konfetti.
Bild: ./skizzen/riesenball/a.png

Andere Skizzen: Boing! (Pool-Party) ./skizzen/riesenball/b.png; Tanzboden (Disco-Party) ./skizzen/riesenball/c.png

## Warum
Kerzenknall trägt den Namen „Riesenball-Party“ am besten: Kerzen zählen, Ball wächst, Knall. Das versteht man sofort, und alle paar Sekunden gibt es einen kleinen Höhepunkt. Boing hat das fröhlichste Einzelbild, aber der Dreh hebt die Köpfe aus der Bildmitte in die Anzeige, und die Sprungkräfte müssten aufwendig abgestimmt werden. Beim Tanzboden sieht man 15 % Tempo kaum, der Boden schluckt die Spieler in Teamfarbe, und wer führt, wird noch schneller.

Zwei Fehler stecken in allen drei Skizzen, beide im Code nachgestellt:
1. Ein Ball ab Radius 70 kann heute kein Tor erzielen. Die Wand stoppt die Ballmitte bei x = r, das Tor verlangt x + 0,6r < 112 (js/core/sim/ball.js, Zeile 148). In der Probe zählte Radius 68, Radius 72, 86, 96 und 102 nicht. Der Entwurf ändert deshalb die Torlinie für große Bälle.
2. rules.win = 10 hält die Uhr an (js/core/sim/match.js, Zeile 104), das Spiel liefe also nicht 90 s. Es braucht ein eigenes Feld „cap“.

Drei Änderungen gegenüber der Skizze: acht statt zehn Kerzen (größer am Handy, öfter Knall), Endradius 86 statt 102, und der Knall belohnt den Auslöser. In der Skizze wäre die letzte Berührung eine Strafe, beide würden vor dem Ball warten. Aus Boing stammen die mitschaukelnde Deko und das Ballonhafte, aus dem Tanzboden die Welle vom Tor aus beim Jubel.

## Entwurf
NAME: Kerzenknall

REGELN: 90 s, Golden Goal wie bisher. rules.win bleibt 0 (sonst steht die Uhr); neu rules.cap = 10: Schluss nach dem Jubel bei 10 Toren. Physik „stadion“, Tore, Schwerkraft, Supers, Power-ups normal, keine Hindernisse, kein mod.
Ballradius 30 + 8 × Kerzen (30 bis 86). Jede neue Berührung zündet eine Kerze: mindestens 0,25 s nach der letzten Zählung und 0,1 s ohne Kontakt. Während eines Supers zählt nichts.
Achte Berührung = KNALL: Radius sofort 30, Kerzen 0. Der kleine Ball springt nach vorn oben, Richtung gegnerisches Tor (vx 260, vy −bv(900), ghost 0,2 s). Steht der Gegner näher als 300, rutscht er mit 300 weg, ohne Betäubung. Alle wollen also die letzte Kerze, auch als Rettung vorm eigenen Tor.
Tor: Kerzen 0.
Torlinie: statt 0,6r gilt min(0,6r, 102 − r), sonst zählt ab Radius 70 kein Tor. Radius höchstens 90, auch beim Riesen-Super.

SPIELSTAND: st.kz = { n: 0–7, cd: 0–0,25 s, by: −1/0/1 }. by merkt den Auslöser; der Knall läuft nach der Spielerschleife desselben Schritts. Kein Zufall.

COMPUTER: gleiche Torlinie und Radiusgrenze in bot/world.js (gemeinsame Funktion); nach eigener Berührung mit r + 8 rechnen. Bei n = 7 zählt sein Schuss als Knall: hinlaufen statt zielen. Stufe 0 ignoriert das.

STIMMUNG: Geburtstagstorte im abendlichen Zimmer. Wand #12354A bis #1F6F78, Guss #FF9CC8, Kante #FF6FAE, Sahne #FFF6E8, Schoko #6B3A24, Flamme #FFC43D, Kontur #0A1230. Jede Kerze macht das Zimmer wärmer. Vier große Partygäste schauen dem Ball nach; beim Knall pusten sie alle Kerzen aus, Rauchkringel, Konfetti.
Anzeige: acht dicke Kerzen am Tortenrand, die nächste gestrichelt. Ab n = 5 Pflaster und Risse, bei n = 7 zittert der Ball, „LETZTE KERZE!“. Beim Tor läuft eine Lichtwelle vom Tor aus.

TON: Kerze „tick“, je Kerze höher; n = 7 „crack“; Knall „puPop“ + „pop“ + „ohh“; Schub „puPuff“.

WENIGER BEWEGUNG: kein Zittern, Wackeln, Konfettiregen; Kerzen wechseln ohne Flackern, Knall als ruhiger Ring, Schrift bleibt.

NIEDRIGE GRAFIK: Hintergrund, Gäste als fertiges Bild, nur Augen beweglich; Lichtschein als ein Verlauf, halbes Konfetti. Kerzen und Risse bleiben immer.

PRÜFEN: Tor bei Radius 86, Klemmen zwischen Köpfen und auf der Latte, Rollback-Gleichheit, 200 Bot-Spiele gegen Servergrenzen.

## Beim Bau besser
- Die Gäste sind größer und kräftiger als die Spielfiguren und stehlen ihnen die Schau. Ein Drittel kleiner, hinter dem Tortenrand halb verdeckt, abgedunkelt, mit warmem Kerzenlicht nur von unten und ohne weiße Außenkontur (die gehört den Spielern).
- Kerzen und Flammen liegen über Mund und Kinn der Gäste und sind dadurch schlecht zu zählen. Kerzen vor eine ruhige dunkle Fläche setzen, acht statt zehn, doppelt so dick, unangezündete deutlich grau.
- Bei 568x320 muss man brennende und nicht brennende Kerzen auf einen Blick trennen: Flamme mindestens 14 px hoch, die nächste Kerze mit dicker gestrichelter Flamme.
- Der Ball liegt am oberen Rand vor Sahne und Kerzen und verschwimmt dort. Feste dunkle Kontur und weicher Schatten am Boden, damit er auch in der Luft immer das Auffälligste ist.
- Der Ball sieht nach Lutscher aus Stein aus. Er soll prall wie ein Ballon wirken: Glanzlicht, Knoten oder Ventil, beim Aufprall flach gedrückt, mit wachsender Größe dünnere und hellere Haut.
- Das Wachsen muss man am Ball selbst sehen: Bei jeder Berührung kurz über die Zielgröße hinausfedern, dazu ein Ring in der Farbe des Berührenden.
- Die rosa Fläche ist leer und flach. Zuckerguss mit Glanz, leichten Wellen, Spritztüllen-Rosetten als Mittellinie und Schatten unter Toren und Figuren; Streusel weniger und nur am Rand, sonst verwechselt man sie mit Konfetti.
- „NOCH 1!“ steht mitten im Spielfeld und verdeckt den Weg zum Tor. Kleiner an die letzte Kerze setzen, nach 1 s ausblenden und als „LETZTE KERZE!“ schreiben.
- Oben ist es überladen: Wimpel, Hutspitzen und Ballons stoßen an die Anzeige. Hinter der Anzeige freie dunkle Fläche lassen, Wimpel nur links und rechts.
- Die Zuckerstangen-Tore wirken gegen Rosa blass. Kräftigeres Rot, Netz heller, innen dunkler, damit das Ziel sofort erkennbar ist.
- Der Knall fehlt in der Skizze und ist der wichtigste Moment: Ballonfetzen, Konfettikranz, Gäste mit Pustebacken, Rauch aus acht Dochten, danach kurz kühleres Zimmerlicht ohne Blitz.
- Das Licht muss mit der Kerzenzahl wirklich wandern: null Kerzen kühles Petrol, sieben Kerzen goldenes Zimmer.
