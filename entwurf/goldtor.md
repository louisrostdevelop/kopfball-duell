# goldtor: Tresorknacker
Beide Tore sind mit Tresortüren verschlossen, die langsam im Boden versinken, und wer als Erster durch den Spalt trifft, gewinnt sofort.
Bild: ./skizzen/goldtor/c.png

Andere Skizzen: Königssand ./skizzen/goldtor/a.png; Schlag Mitternacht ./skizzen/goldtor/b.png

## Warum
Tresorknacker löst den Auftrag am ehrlichsten: Das erste Tor gewinnt wirklich, und vor 15 s Spielzeit kann keins fallen. Es wird ohne Umdeutung 1:0 gemeldet.

„Tür sinkt, Licht kommt heraus, oben drüber treffen“ versteht man ohne Text. Jede Runde stellt eine neue Frage: erst Lupfer und Kopfball, später jeder Schuss. Die Runden sind kurz und laden zu „Noch mal“ ein.

Technisch ist die Tür eine Torwand mit tieferer Oberkante. Dafür gibt es schon Kollision, Trefferzählung und Bot-Vorausrechnung.

Königssand hat das schönste Gefühl, zählt aber Treffer, die keine Tore sein dürfen, und das erklärt man Kindern schlecht. Zwei Uhren und die Krone sind zudem mehr als ein kleiner Dreh. Bei Schlag Mitternacht fühlen sich 40 s ohne Wertung nach Vorspiel an, und wer besser war, kann trotzdem mit einem Zufallstor verlieren.

Übernommen aus Schlag Mitternacht: der Lichtwechsel und der goldene Ball im Moment der Öffnung.

Korrekturen am Entwurf:
- Das Tor ist im Code 226 px hoch, nicht 205, daher neue Türstufen.
- Statt wachsender Tore dient das vorhandene Riesentor als Notbremse.
- Es fehlte ein sicheres Ende, wenn niemand trifft; jetzt endet es nach 240 s Spielzeit 0:0.

## Entwurf
NAME: Tresorknacker. „Erstes Tor gewinnt!“

REGELN (Standard, Supers an, win 1, Leiste startet bei 50; Power-ups ohne Torwand und Riesentor)
- 0 bis 15 s Spielzeit: Türen zu, kein Tor möglich (zusätzlich in der Torprüfung sperren). Ein Türtreffer des Gegners ab Balltempo 900 knackt einen Riegel, höchstens 2 je Tür.
- 15 s: Türen starten auf Stufe 1 + Riegel und sinken alle 6 s eine Stufe. Spalt unter der Latte: 64/95/126/157/188 px, Stufe 6 offen.
- Türtreffer: 1 Stufe tiefer, Super 2; danach 2 s Sperre je Tür. Eigene Treffer zählen nicht.
- 60 s: beide Tore Riesentor (bigGoal = 999).
- 240 s: Ende 0:0, in der Serie kein Punkt.
- Tür = Torwand-Kollision mit Oberkante barY + 6 + Spalt; ruhende Bälle rollen ins Feld.

ZUSTAND st.tresor
- t: 0 bis 240, zählt nur in „play“
- stufe [0..6, 0..6], 0 = zu
- riegel [0..2, 0..2]
- cd [0..2 s, 0..2 s]
Kein Zufall. Ereignisse: tresorTreffer, tresorAuf, tresorStufe.

COMPUTER
ballEnv und Ballbahn kennen Türkante und Sperre. Verriegelt: harte Schüsse auf die Tür lohnen sich. Bis Stufe 2 Lupfer und Kopfball bevorzugen, sonst normal zielen. Verteidigen nur oberhalb der eigenen Türkante.

STIMMUNG
Palette: Petrol #0B3B47 / #176B78, Stahl #B9CDD6 / #5E7F8C, Gold #FFC933 / #F29A1F, Lichtkern #FFF1B0, Kontur #0E1430, Rasen #1F7A55.
Zuerst dunkler Tresorraum, die Rundtür hinten ist zu. Bei 15 s schwingt sie auf: Pokal, Barren, warmes Licht, goldener Schein um den Ball. Aus jedem Spalt fällt ein Strahl, breiter je Stufe. Siegtor: Tür kracht herunter, Barren rutschen heraus.
Anzeige: 0:0, dazwischen Schloss mit Sekunden bis 15, dann „1. gewinnt“. Kurzrufe: „Tresor auf!“, „Riesentore!“

TON
Türtreffer wallhit + post, Riegel crack, letzte 3 s tick, Öffnen whistle1 + roar, Stufe leise slide, knapp vorbei ohh, Siegtor shatter + coin zum normalen Torjubel.

WENIGER BEWEGUNG
Stufen und Rundtür wechseln per Überblendung (0,2 s). Kein Wackeln, Strahlen stehen, Barren liegen sofort da.

NIEDRIGE GRAFIK
Hintergrund als zwei fertige Bilder (zu/offen), Strahl als eine Fläche, keine Teilchen. Türkante und Spaltlicht bleiben immer.

## Beim Bau besser
- Die Türen sind das Spiel, wirken aber klein. Das echte Feld ist etwa 1763 breit; bei 568x320 bleibt eine Tür rund 36 px breit. Handrad größer, Kante als dicker gelb-schwarzer Balken, sonst nichts auf der Tür.
- Die sechs Lämpchen je Tür sind am Handy unlesbar. Weglassen: Türhöhe und Lichtspalt zeigen die Stufe. Nur in der verriegelten Phase zwei große Riegel zeigen, die sichtbar abspringen.
- Der Spalt muss das Hellste im Bild sein. In der Skizze gewinnen Pokal und Rundtür; den Hintergrund eine Stufe dunkler und kontrastärmer zeichnen.
- Die Lichtstrahlen sind matte, grünliche Flächen. Warm und additiv zeichnen, hell an der Türkante, weich auslaufend, mit Lichtfleck auf dem Rasen.
- Die gezackte Türoberkante sieht nach Sägeblatt aus und lässt offen, wo der Ball abprallt. Gerade Kante genau auf der Kollisionslinie.
- Das Schließfachraster links und rechts wirkt wie Kacheln im Bad. Unterschiedliche Größen, einige offene Fächer mit Goldschimmer, zum Rand dunkler, dazu eine Mittelebene mit Rohren oder Gitter für Tiefe.
- Die Rundtür ist nur ein Ring. Es fehlt das dicke, aufgeschwungene Türblatt mit Bolzen und Scharnier; erst dann liest man „Tresor“ und spürt das Öffnen bei 15 s.
- Der Pokal sitzt halb hinter Anzeige und Rufzeile. Pokal und Rundtür tiefer setzen und den Ruf nur etwa 1 s zeigen.
- Kopf und goldener Hintergrund überlagern sich in der Mitte. Köpfe und Ball brauchen überall klaren Abstand in der Helligkeit, der Ball zusätzlich einen dunklen Rand trotz Goldschein.
- Kein Publikum, dadurch wirkt der Raum leblos. Zum Beispiel Sparschweine auf den Barren, die bei Türtreffern hüpfen und beim Siegtor jubeln.
- Die gelben Pfeile neben den Toren sehen nach Bedienhilfe aus. Weglassen und das Sinken mit Staub und einem kurzen Lichtstoß an der Kante zeigen.
