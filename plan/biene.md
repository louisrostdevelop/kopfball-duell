# biene: Königin Summ
Satz: Ihre Frisur ist ein Bienenkorb, und darin wohnt ihre Hofbiene.
Super-id: honig. Startwerte spd 1.02, jmp 1.05, pow 1.05. Episch.
Skizze: Kopf skizzen/biene-2.png und kopf.js; Super, Farben, Honigpony skizzen/biene-1.png, kopf.js, super.js (Bahn dort ist überholt, es gilt dieses Blatt)

## Farben
Leitfarbe Honiggold #ffc93d (Schatten #e07a00), Super-Farbe #ffb31f, Zweitfarbe Königslila #8b3fe0 (Fühlerkugeln, Kronenstein, Lider, Schuh, Fransen). Braun #6b3a1a nur als Schattenringe, Pink nur am Mund, Flügel Hellblau #d9f4ff. Königslila hat von den sechs nur sie.

## Silhouette
Gestufter Korb mit geraden Rändern (nie weiche Spirale oder Kuppe, auch ohne Krone nicht), schiefes Krönchen, bogenförmiges Flugloch (ein Drittel breiter), Wabenflügel wie ein Kragen, zwei lange Fühler frei neben dem Korb. Glänzender Honigpony statt brauner Balken. Größere Waben am unteren Gesichtsrand. Höhe höchstens 2,2 r über der Mitte.
24 px: Krone mit drei Zacken, 2 bis 3 Korbstreifen, Flugloch als heller Punkt, Flügel ohne Linien, kein Schönheitsfleck.

## Stimmungen
- Normal: von oben herab, schiefes freches Lächeln, eine Braue hoch; Hofbiene mit ganzen Augen im Loch.
- Froh: Lachen, Krone hüpft, Hofbiene lacht mit.
- Traurig: Turm sackt, Krone rutscht, Fühler hängen, Honigträne.
- Wütend: Korb breiter, Zickzack-Fühler, Krone nach vorn.
Krone wippt beim Laufen nach.

## Super „Honigteppich“ (UMGEBAUT)
Grund: Im Entwurf glitt der Ball flach bis kurz vors Tor. Wer klebte und dastand, hielt ihn automatisch. Jetzt springt er über eine Rampe im Feld über die Klebenden hinweg.
1. 0 bis 0,35 s: Fanfare, Schatten auf der ganzen Strecke. Ab 0,35 s rollen zwei Hofbienen die Honigrolle mit 1600 px/s bis 330 px vor die Torlinie (front = min(L - 330, 1600*(t - 0,35))).
2. 0 bis 0,55 s: Ball hüpft am Ort (Bogen 120 px) auf y 602, verkleidet als gestreiftes Bienchen.
3. Ab 0,55 s: gleitet mit 1300 px/s bis zur Rampe, die D vor der Linie steht: D = clamp(L - 140, 260, 620). Letzte 110 px steigt er quadratisch auf y 546.
4. Absprung: Parabel mit g = 2600 aus y 546 über Scheitel yP bis y 470 an der Torlinie (by + 56). yP = 300, für D < 500 gleitend bis 400 bei D = 260. Flugzeit bei D = 620 etwa 0,8 s, waagerecht knapp 780 px/s.
L < 300: kein Teppich, 0,35 s Fanfare, dann 1450 px/s auf target(). Ende spätestens 2,9 s.
Felder: fxBX/fxBY Start, fxP 0 bis 3. Teppich folgt ganz aus Start, side und fxT, kein neuer Feldzustand. Mit dem Super endet auch das Kleben, das Trocknen (0,5 s) ist nur Bild.
Probe in einer Kopie der Spielphysik (224 Starts je Fall, beide Seiten): freies Feld 224 Tore, Zeit bis 2,0 s; Gegner steht bei 1300: 176 Tore; steht bei 900 im Weg: 96; Sprung vor dem Tor etwa zwischen 1,1 und 1,3 s hält (Start x 486).

## Kleben auf dem Teppich
Nur Gegner, nur am Boden (onG) zwischen Start und front: Lauf mal 0,55, Absprung mal 0,75. Aus Lage und b berechnet, kein Zähler. Die letzten 330 px bleiben trocken und sind hell markiert.

## Spur
Goldene Waben, tropfender Rand mit dunkler Kontur, lila Fransen am Anfang. Rampe als Honigschnecke, wippt 0,2 s vor dem Absprung. Gepunkteter Bogen von der Rampe ins Tor ab 0,55 s. Auch auf Sand und Gelb durch Kontur abgesetzt.

## Abwehr und Preis
Über die Rolle springen oder zum trockenen Streifen laufen, dort zum fallenden Ball springen. Wer vor der Rampe im Weg steht, hält auch.
Preis Klebeschuh: glueT 0,6 s, Füße stehen fest (Laufen 0), Schießen und Köpfen gehen, jeder Sprung reißt sofort los (glueT = 0, Absprung mal 0,75). Kein Gummiband. P_MAX glueT 0,6. Anders als Wolle (kein Sprung) und Regenwolke (langsam).

## Bot
Einsatz: Gegner am Boden zwischen Rampe und Mittelfeld. Abwehr: Rolle erreicht ihn bei 0,35 + Abstand/1600; springen oder gleich in den trockenen Streifen, dann den Bogen abpassen. runSpeed und Sprungprofil müssen das Kleben kennen. Zu stark: yP 330 oder Flugzeit länger (g 2200).

## Meister (2,4 s) und Tor (1,1 bis 1,6 s)
Meister: Verbeugung, Hofbienen lüften die Krone, Honiglicht aus dem Korb, Wabenthron wächst dahinter, Zwinkern.
Tor: Turm staucht sich und schnellt hoch, Hofbiene schießt heraus, fängt die Krone, setzt sie schief auf. Gegentor: Loch leer, Biene lugt vorsichtig.

## Technik (gilt für alle sechs Köpfe)
- Maße absolut in Welt-px, G = 640, HR 54, Ballradius 24; W und GOAL_W aus config, nie 1763 fest einbauen. side = b.fxO ? -1 : 1, gl = Torlinie des Gegners, L = (gl - Start.x) * side, by = barY(st, Gegnerseite). Mit kleinem Tor (Regel) rutschen Zielhöhen über by mit.
- Nur + - * /, Math.sqrt und dmath (dhypot, dsin, dcos), kein Math.hypot/sin, kein Zufall. Feste Bahn wie bei clone: b.vx = (x - b.x) / dt, b.vy = (y - b.y) / dt, Bahn aus b.fxT und den b.fx-Feldern. fxGravity = 0, solange die Bahn vorgegeben ist.
- fireSuper darf NUR b beschreiben (und ev/stats/hs/slow), nie p, st-Listen oder Gegner: superValue zündet auf einer flachen Kopie mit den echten Spielern.
- superStep liest in der Vorhersage ein kleines S ohne Spieler. Braucht der Super Spieler: `p: st.p` an allen drei Stellen ergänzen, an denen dieses Objekt entsteht (ballEnv und superValue in bot/world.js, goesIn in sim/ball.js), nur lesend. Super in PHASED aufnehmen.
- Eigene Berührung: Der Schütze trifft seinen Ball sonst nach 0,25 s wieder. Solange die Bahn vorgegeben ist, den Schützen in hitPlayer überspringen.
- Weicht der Ball mehr als 30 px von der vorgegebenen Bahn ab (Hindernis, Torwand, Doppelgänger, Zeitblase am Tempolimit), endet der Super mit endFx.
- fxT höchstens 4 (rbfix B_MAX). Neue Spielerzeiten: mkPlayer = 0, Abbau in movePlayer, P_MAX in js/core/rbfix.js, Nullen in jumpProfile (bot/world.js). Kopie und Prüfsumme laufen dann von selbst; mit Rollback-Zufallsprüfung belegen.
- Preis über HURT und blockFx (Schutzblase fängt ihn ab). Balance: 47 bis 53 % Siege aus mindestens 600 Spielen; als Bot-Schütze etwa 20 bis 36 % Super-Tore (Stufe 2 und 3).
- Bietet der Baukasten (docs/inhalte.md) dafür eigene Haken, diese benutzen. Prüfen: links und rechts, Feld klein/groß, Tor klein/Riesentor, Mond, Eis, Tiefsee, Hindernisse, 568x320, „Weniger Bewegung“.
