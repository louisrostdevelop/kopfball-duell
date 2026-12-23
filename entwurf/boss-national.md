# boss-national: Das Gewitterschaf
Wenn das Riesenschaf zur Stachelkugel wird, musst du springen, denn gleich flitzt Bolts Funke durchs Gras.
Bild: ./skizzen/boss-national/c.png

Andere Skizzen: Stecker raus! ./skizzen/boss-national/a.png; Ampelstart ./skizzen/boss-national/b.png

## Warum
Das Gewitterschaf ist sofort verständlich: Schaf plustert sich auf, Funke kommt, springen. Springen kann jedes Kind schon, ein halber Sprung reicht, und Bolts Stillstand macht jede Vorwarnung zur Schusschance. Der Riesenkopf mit Stachelsilhouette trägt auch bei 568x320. Baubar ist es mit ganzen Schrittzählern, vorhandenem stun und einer waagerechten Bewegung; Tore, Supers und Spieldauer bekommen keine neue Quelle, die Servergrenzen bleiben also unberührt. „Stecker raus!“ hat den besten Gag und passt am stärksten zu Bolt, aber der Spieler muss den Ball passiv nahe am eigenen Tor halten, die Linie wirkt nur manchmal, und Bolt legt sich oft selbst lahm. „Ampelstart“ ist klar lesbar, zieht aber den Blick vom Ball weg, misst Reaktion statt Fußball und benachteiligt langsamere Kinder und Geräte. Übernommen: aus A die Lampen, die nacheinander angehen (hier drei Fellstufen als Anzeige), und Bolts trauriges Gesicht als Belohnung; aus B der gelbe Strich im Auftritt.

## Entwurf
NAME: Das Gewitterschaf

AUFTRITT 3,5 s, Tippen überspringt, vor dem Countdown: Bolt saust als gelber Strich herein, reibt sich am Schaf, „puff“: Stachelkugel. Schild „Boss: Bolt, frisch geladen“.

REGELN
national.4, bolt, Stärke 2, 60 s, brutal bleiben. Physikwerte von neon bleiben, nur die Bühne ist neu.
1. Pause: erstmals 7 s, danach 6,5 bis 8,5 s (st.rng) ab Funkenende. Etwa 5 Funken je Spiel.
2. Start nur, wenn Bolt frei am Boden steht und kein Super läuft; sonst warten.
3. Vorwarnung 1,2 s: Bolt steht, darf nur schießen. Schaf wächst alle 0,4 s eine Stufe.
4. Funke: 620 px/s am Boden bis zur Spielerwand, 60 px hoch.
5. Treffer: Abstand unter 50 px und Spieler auf dem Rasen: stun 0,5 s, einmal je Funke. In der Luft oder auf der Latte nichts. Wer eingefroren, betäubt oder eingewickelt ist, bleibt verschont.
6. Ball unter 70 px Höhe: einmal vy = min(vy, -500). Nicht bei Super, Magnetball oder im Torraum.
7. Tor, Anstoß: Funke weg, Pause mindestens 3 s.
Ausgewichen: Schaf kippt staunend um, Bolt schaut traurig.

ZUSTAND st.boss (ganze Schritte, 1/120 s)
ph 0 Pause, 1 Vorwarnung, 2 Funke; n 0 bis 1020; x 0 bis W; dir -1/1; hit 0/1; ball 0/1. Zählt nur in ph „play“.
Ereignisse: bossWarn (Stufe 1 bis 3), bossGo, bossHit, bossMiss.

COMPUTER
In Phase 1 nur Schuss, Plan verwerfen; nach Ballhüpfer neu planen. Der Botlab-Spieler springt 0,15 s vor Ankunft, je Stufe gestreut. Siegquote wie heute, ±5 Punkte; Regler: Vorwarnung 0,9 bis 1,2 s, Stun 0,3 bis 0,5 s. Alles ungemessene Startwerte.

STIMMUNG
Himmel #1F4E63 zu #8FB07A, Hügel #2F9A5F, Rasen #4DBB62, Wolle #FFF6E0, Gesicht #4A3A5C, Funke #FFE14D/#FF9F1C, Kontur #0B1230. Licht vom Schaf, warm bei Stufe 3. Zaun, kleine Schafe machen mit. Himmelsblitz blendet weich, höchstens einer je 2 s. „SPRING!“ nur bei den ersten zwei Funken. Bolt trägt Ohrenschützer aus Wolle.

TON
Stufen: puPuff, steigend. Start: zap. Treffer: puBoing. Ausgewichen: ohh, dann pop. Auftritt: slide, puPuff, whistle1.

WENIGER BEWEGUNG
Stufen als harte Bildwechsel, kein Wackeln, keine Himmelsblitze, Auftritt als Standbild 1,5 s. Funke und Warnung bleiben.

NIEDRIGE GRAFIK
Schaf als drei vorgezeichnete Bilder, Gras starr, zwei kleine Schafe, Spur ohne Leuchten.

## Beim Bau besser
- Das echte Feld ist 1763 breit, nicht 1280 wie in der Skizze: Schaf, Zaun und Hügel dafür neu aufteilen und bei 568x320 prüfen. Das Schafgesicht darf nie unter der Anzeige oder dem Daumenbereich liegen.
- Die Stacheln wirken wie ein gleichmäßiger schwarzer Kamm. Besser wollige Büschel in drei Längen, unregelmäßig, mit hellem Innenrand und Schattenseite, damit es Fell bleibt und nicht Igel.
- Die drei Ladestufen müssen sich in der Silhouette klar unterscheiden: flauschig rund, zerzaust, Stachelkugel. Im Bild ist nur die letzte zu sehen.
- Der Funke ist zu groß und überdeckt den Bodenring des Spielers. Höchstens 60 px hoch zeichnen, damit das Bild genau der Trefferhöhe entspricht, mit klarer Laufrichtung und nach hinten auslaufender Spur.
- Die Zickzack-Spur reicht starr bis zu Bolt und liest sich wie eine Feder oder ein Seil. Auf etwa 250 px kürzen und ausdünnen; sie darf nicht gefährlich aussehen, wo sie nicht mehr trifft.
- Die Himmelsblitze sind flache Aufkleber mit derselben Form und Farbe wie der Funke. Weiter nach hinten, blasser und weicher, damit nur der Funke als Gefahr gelesen wird.
- Der gelbe Lichtschein unter dem Spieler verwischt die Szene. Licht vom Schaf auf Rasen, Zaun und Köpfe legen (helle Kante) und die Mitte ruhig halten.
- Yuki braucht sichtbar zu Berge stehende Haare statt gelber Striche, die wie ein Jubel wirken. Bei Helm- und Mützenköpfen steigen Funkenhärchen am Rand auf.
- Bolts Ohrenschützer decken die Kopfseiten zu und wirken wie Watte. Kleiner, mit Bügel, sodass Irokese und Blitz an der Schläfe erkennbar bleiben.
- Mehr Tiefe: Wolkenschichten, ferne Berge, Dunst zwischen den Hügeln. Der braune Balken unten braucht Erde, Steine und Grasbüschel statt eines glatten Verlaufs.
- Der Ball vor hellem Rasen und Kreislinie geht leicht unter. Bodenschatten und Hüpfbogen kräftiger zeichnen, sobald der Funke ihn anhebt.
