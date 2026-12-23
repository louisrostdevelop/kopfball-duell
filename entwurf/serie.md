# serie: Bis die Laterne angeht
Wir kicken im Hof, bis es dunkel wird, und wer zuerst den fünften Strich quer durch seine vier Kreidestriche zieht, hat gewonnen.
Bild: ./skizzen/serie/a.png

Andere Skizzen: Wer fliegt zum Mond? ./skizzen/serie/b.png; Unser Comic ./skizzen/serie/c.png

## Warum
Der Hof trägt die Serie als einziger Entwurf durch jedes Spiel: Es wird sichtbar später, und beim 4:4 brennt nur noch die Laterne. Eine Strichliste versteht jedes Kind sofort. Große Kreidestriche bleiben auch bei 568x320 lesbar. Licht und Striche folgen allein aus dem Serienstand, die Physik bleibt unberührt. Die Rakete hat das stärkste Siegerbild, passt thematisch aber weniger zum Kicken, und der Verlierer bleibt am Boden zurück. Das Comicheft ist ein schönes Andenken, hat am kleinen Handy aber neun zu kleine Bilder, braucht viele Motive und bringt erst im Finale Stimmung ins Spiel. Übernommen: der kleine Datensatz je Spiel und die Teilen-Karte aus dem Comic, der freundliche zweite Platz aus der Rakete.

## Entwurf
NAME: „Bis die Laterne angeht“ (Lobby: „Bis 5 Siege“)

REGELN: Erster mit 5 Siegen, 5–9 Spiele. Hofkulisse über Arena „stadion“ (gleiche Physik), Lobbyregeln gelten, golden=true. Abbruch oder Gleichstand zählt nicht, Spiel wird wiederholt. Kopfwechsel zwischen Spielen erlaubt.

Mauer: Host links orange, Gast rechts türkis; Siege 1–4 senkrecht, Sieg 5 quer.
Licht nach gespielten Spielen n: 0–1 Mittag, 2–3 Nachmittag, 4–5 Abendgold, 6–7 Dämmerung, 8 Nacht mit Laterne.

ZWISCHENSTAND: 3 s, antippbar. Mauer groß, Sieger zieht Strich, Ergebnis darunter; dann „Nächstes Spiel“ (Host) und „Kopf wechseln“.
MATCHBALL (4 Siege): ein gestrichelter Querstrich, Band „Matchball!“ 2 s beim Anstoß.
FINALE (4:4): Lichtkegel, Nachbarköpfe in Fenstern, Katze schaut zum Ball, Band „Letztes Spiel. Dann geht's heim!“ 2 s. Jedes Tor: ein Fenster geht an, Trikots hüpfen.
SIEGERBILD (5 s): Querstrich, alle Fenster hell, beide Köpfe auf der Mauer, Sieger mit Dosenpokal, Endstand groß. Teilen-Karte, „Neue Serie“.

ZUSTAND (Sitzung, nicht st; Host führt, beide speichern auf dem Gerät):
serie = { id: Text, siege: [0–5, 0–5], spiele: höchstens 9 × { key, s: [Tore, Tore], ch: [Kopf, Kopf] }, fertig: ja/nein }
n = spiele.length; siege stets aus spiele berechnen. Je matchKey einmal werten, vor der Karte speichern. In welcome/start mitsenden; gleiche id: längere gültige Liste gewinnt, sonst Host. Eingehendes prüfen. Münzen und Meldung unverändert.

COMPUTER: Keiner in der Serie; der Bot muss nichts wissen.

STIMMUNG:
Mittag #7CCBF2, Nachmittag #F7C873, Abend #F58A4B, Dämmerung #6B4C93, Nacht #1B1B4B. Mauer #B98A78, Nacht #57427F; Kontur #0B1030; Laterne #FFE9A0; Kreide #FF8A3D/#35D6F0. Tiefe: Himmel, Häuser, Mauer, Asphalt. Hintergrund je Tageszeit einmal vorzeichnen. Anzeige wie gewohnt, darunter „Serie 4:4“.

TON: Strich = „grind“ kurz und leise, dann „count“; Matchball „full“; Laterne „tick“, danach „puFloat“; Fenster „pop“; Serienende „win“ für beide, dazu Jubel.

WENIGER BEWEGUNG: Strich sofort fertig, keine Kamerafahrt, Motten, Hüpfer; Fenster blenden weich.
NIEDRIGE GRAFIK: Flacher Lichtkegel, keine Motten und kein Kreidestaub, vier Nachbarn stehend.

## Beim Bau besser
- Der gestrichelte Matchball-Strich wirkt wie verstreute Krümel. Er muss eine klare Diagonale durch alle vier Striche sein, heller und breiter, auch bei 568x320 sofort erkennbar.
- Die orangen Striche verschwimmen im warmen Lichtkegel. Mauer dahinter dunkler und ruhiger, Kegel schmaler oder hinter die Kreide legen, Striche mit dunklem Rand.
- Die Strichlisten müssen als Zahl lesbar sein: Striche etwas dicker und enger gruppiert, dazu klein der Stand in Kreide.
- Ball und Laternenmast liegen übereinander, der Ball verliert seine Silhouette. Mast hinter dem Spielfeld dünner und dunstiger zeichnen, Ball mit klarem Rand und ohne goldenen Dauerschweif.
- Ziegel, Fenster, Trikots und Katze sind fast so kontrastreich wie die Spielfiguren. Kulisse abdunkeln und entsättigen, damit Köpfe, Ball und Tore klar vorn stehen.
- Die echten Tore, Feldmaße und Bodenhöhe des Spiels verwenden (G = 640, Latte etwa 435). Die Skizze zeigt Boden und Tore in einer anderen Perspektive, Mittelkreis und Schatten passen nicht zur Seitenansicht.
- Das Band unten liegt am Handy unter den Daumen. Es gehört in die Mitte über das Feld und verschwindet 2 s nach dem Anstoß.
- Am schmalen Handy schneidet der Rand Fenster und Nachbarn ab, die Anzeige verdeckt die Laterne. Laternenkopf unter die Anzeige setzen, wichtige Fenster nach innen rücken.
- Alle fünf Tageszeiten brauchen ein eigenes starkes Bild mit wandernden Schatten und Himmelsfarbe, nicht nur eine Tönung der Nachtfassung.
- Das Laternenlicht muss die Figuren erreichen: warme Kante oben auf Köpfen, Ball und Latte, Schatten vom Licht weg. Bisher wirken sie aufgeklebt.
- Zwischenstand und Siegerbild fehlen in der Skizze und sind die Bilder, die geteilt werden: große Köpfe, Kreide in der Hand, Dosenpokal mit starker Silhouette, der Zweite gleich groß und freundlich.
