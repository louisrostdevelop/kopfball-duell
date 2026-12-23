# verkehrt: Kopfüber
Alle paar Sekunden kippt die Schwerkraft, und Spieler, Ball und Schafe plumpsen an die Decke, wo die Nachtwiese mit eigenen Toren hängt und das Spiel einfach weitergeht.
Bild: ./skizzen/verkehrt/a.png

Andere Skizzen: Wer trifft, schrumpft ./skizzen/verkehrt/b.png; Rückwärtsgang ./skizzen/verkehrt/c.png

## Warum
Kopfüber trifft „Verkehrte Welt“ am direktesten: Alles plumpst an die Decke, das versteht jedes Kind sofort und erzählt es weiter. Jeder Wechsel mischt die Lage neu, links und rechts bleiben gleich, und die Höhenspiegelung lässt die Physik fast unverändert. Die Skizze passt aber nicht aufs Handy: Bei 600 Einheiten Deckenabstand liegt die obere Wiese bei 844x390 am Bildschirmrand, unter Anzeige und Knöpfen. Mit 480 passt sie. Zu ändern sind außerdem Steigflug-Supers, Torraum und Latte beim Fallen; das regelt der Entwurf. „Wer trifft, schrumpft“ ist am billigsten zu bauen, bestraft aber das Toreschießen und ist eher ein Größen-Regler als eine verkehrte Welt. „Rückwärtsgang“ nimmt Kindern den Ball weg, braucht die meisten Ausnahmen und den größten Eingriff beim Computer-Gegner. Übernommen: die Vorwarnung mit dreimal Ticken. Die Werte sind aus dem Code berechnet, nicht im Spiel getestet.

## Entwurf
**KOPFÜBER**

**Regeln:** Standard, 90 s, Feld 1, Hindernisse aus. Golden Goal höchstens 120 s, dann Unentschieden. Jubel frühestens nach 2 s überspringbar (Torgrenze).
Decke y=160, Boden 640. Erster Dreh nach 8 s Spielzeit, danach alle 12–16 s (st.rng), 2 s Vorwarnung. Zeit läuft nur in „play“; nach Anstoß mindestens 4 s. Seite bleibt beim Anstoß.
Dreh wartet, solange Ball x<330 oder >W-330, Super aktiv/scharf oder Ball am Magnetschuh; nach 6 s entfällt er.

**Dreh** (Anfang von step, vor `was`): Spieler, Ball, Kugeln, Portal: y→800-y; vy→-vy; jy→-jy; Effet 0. Grätsche, Bombe, Schwung beenden; onG=false, stompImm≥1. Spieler fallen etwa 0,5 s, Ball bis 0,9 s, steuerbar. Fallende ignorieren Latten bis zur Landung.
Balldecke 160 in ball.js und world.js; nur meteor/stone behalten -260. Spielerkopf stoppt bei 160.
Springen = weg von der eigenen Wiese, Unten = zu ihr hin; Knopfpfeile drehen mit.

**Zustand:** st.kopf={side:0|1, t:0–16, w:0–6}; p.fl:0|1. Ereignisse kippWarn, kipp.

**Computer:** rechnet normal im gespiegelten Raum. Bei Seitenwechsel Plan verwerfen; bei t<0,5 weder Sprung noch Bombe. Stufe 3 läuft in der Vorwarnung zwischen Ball und eigenes Tor.

**Bild:** Beide Wiesen fest gezeichnet; Spieler, Ball, aktive Tore und Effekte bei side=1 an y=400 gespiegelt, Schrift und Anzeige nie. Bildmaßstab ≤(Höhe-Band-56)/480. Zwischen Zuständen verschiedener Seite nicht interpolieren.

**Stimmung:** Tag #5FC95A/#3FA84C, Erde #8A4B2E; Nacht #3C5BC0/#26347F, Erde #2A1A55; Himmel #FFC56B→#FF7A7A→#6A3FA0; Kontur #0A1230. Sonne unten, Glühwürmchen oben. Häuser, hängendes Dorf, drei Schafe. Ballon hinter dem Spiel dreht sich als Vorwarnung, Halme heben ab. Übliche Leiste oben. Verlassene Tore klappen flach.

**Ton:** dreimal „tick“, dann „puFloat“; Landung „land“, Schafe „puBoing“ leise.

**Weniger Bewegung:** kein Purzeln, Wackeln oder Schweben; Ballon zeigt Pfeil und Füllring, Figuren fallen aufrecht und wechseln bei Landung die Lage.

**Niedrige Grafik:** Hintergrund als ein Bild, keine Teilchen, Schafe wechseln ohne Flug; Ballon, Tore, Schatten bleiben.

## Beim Bau besser
- Die beiden Wiesen müssen als Spielfläche klar vor dem Himmel stehen. In der Skizze konkurrieren Häuser, Tannen, Mühle, Schafe und Konfetti mit Köpfen und Ball. Hintergrund heller, kontrastärmer und ohne dicke Kontur zeichnen.
- Der Ballon ist zu groß und zu kräftig und steht genau in der Ballbahn. Beim Bau etwa halb so groß, blasser, hinter dem Spiel und ohne Spielstand; er ist nur die Uhr für den Dreh.
- Vier volle Tore gleichzeitig verwirren. Nur die zwei aktiven Tore stehen auf, die anderen liegen als flacher Rahmen an der Wiese. Die aktive Wiese leuchtet, die andere ist gedämpft.
- Der Ball geht vor den Wolken und Tannen fast unter. Er braucht einen hellen Rand, eine kurze Spur und einen Schatten auf der Wiese, zu der er fällt.
- Die Decke muss tiefer hängen als gezeichnet. Bei 568x320 und 844x390 dürfen Leiste, Pause- und Emote-Knopf weder hängende Tore noch Köpfe verdecken.
- Im Spiel sind die Köpfe viel kleiner als in der Skizze. Die Richtung des Fallens muss auch dann lesbar sein: Purzeln in einer klaren halben Drehung, Windstriche, Farbring in Rot oder Blau.
- Die Vorwarnung fehlt im Bild. Halme, Blüten und Schafe müssen sichtbar abheben, bevor es kippt, und die Zielwiese muss heller werden.
- Die obere Wiese wirkt wie ein blauer Teppich. Sie braucht hängende Halme, Mondlicht und Blüten, damit man sie sofort als zweite Wiese erkennt.
- Die Landung braucht Gewicht: Grasbüschel, gestauchter Kopf und ein kurzes Nachfedern der Wiese.
