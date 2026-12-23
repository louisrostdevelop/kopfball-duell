# vampir: Graf Schlürf
Satz: Der Vampir liebt Tomatensaft und trägt die Tomate gleich als Hut.
Super-id: halm. Startwerte spd 1.04, jmp 1.06, pow 1.02. Selten.
Skizze: skizzen/vampir-1.png, Code skizzen/vampir-1.js (Super ist nur dort gezeichnet, nicht gerechnet)

## Farben
Leitfarbe Flieder #d8caf0 (Schatten #a98be0), Akzent und Super-Farbe Tomatenrot #f0432b, Blattgrün #3fa34d, Haar Pflaume #5a2f63 mit Glanz #9a6aa8, Ohr innen #f59ac0. Halm Tomatenrot/Creme #fff3dc.
Abgleich: KEIN Königslila (gehört der Bienenkönigin). Fliege daher Pflaume #5a2f63 mit hellem Rand statt Violett, Lider dunkles Flieder. Rot als große Fläche hat von den sechs nur er.

## Silhouette
Runder Kopf, schräge Tomate wie ein kecker Hut (10 bis 15 % größer als in der Skizze), Kringelhalm eng am Kopf zum Mundwinkel (höchstens 1,25 r nach vorn), großes Spitzohr hinten, tiefe Haarspitze, zwei Eckzähne, Fledermaus-Fliege, kein Umhang.
24 px: Kringel wird ein Bogen, 5 bis 6 Streifen, größere Augen, ein Eckzahn, Fliege als zwei Dreiecke.

## Stimmungen
- Normal: Genießer-Lider, Saft steigt sichtbar im Halm; ab und zu Gähnen.
- Froh: Lachen mit Eckzähnen, Fliege flattert, Tomate prall, Saftbart nach einem Tor.
- Traurig: Tomate runzlig, Ohr und Blattkrone hängen, Halm schlapp.
- Wütend: Tomate prall aufgebläht, Halm geknickt, Brauen tief.

## Super „Kringelhalm“
Der Ball saust unberührbar durch einen Riesenhalm und schießt vor dem Tor heraus.
1. 0 bis 0,25 s: Ball schwebt am Start, Halm fährt aus. Zielring an der Mündung ab dem ersten Bild.
2. 0,25 bis 0,95 s: Ball im Halm, immer 0,70 s. Weg: senkrecht hoch auf y = 215, waagerecht mit einem Kringel (Radius 70, hängt nach unten) in der Mitte, hinunter zur Mündung (gl - side*330, y 452). Bahn aus Geraden und Kreisbögen, nach Weglänge abgefahren.
3. 0,95 bis 1,25 s: Ball sitzt in der Mündung, sie bläht sich, Pfeifton.
4. 1,25 s: Schuss 1500 px/s auf (gl, by + 56), auf dem Standardfeld y 470. GEÄNDERT: nicht wie im Entwurf schräg nach unten, sonst hält jeder, der nur auf der Torlinie steht. Ende spätestens 2,2 s. Probe des Schusses (224 Starts, beide Seiten): immer Tor in 1,35 bis 1,5 s, auch gegen Stehende; Sprung zwischen etwa 0,9 und 1,2 s hält.
Nah: 260 <= L < 640 Mündung bei max(150, L*0,45) vor der Linie, ohne Kringel. L < 260 kein Halm: 0,35 s Ansaugen, dann direkt 1500 px/s auf dasselbe Ziel.
Felder: fxBX/fxBY Start, fxP 0 Halm, 1 Mündung, 2 Schuss. Alles andere folgt aus Start und side.
„Geführter Ball“ (fxP 0 und 1): ballPhysics überspringt Bewegung, Spieler, Boden, Wände, Latten, Torwand, Doppelgänger, Portal, Hindernisse und Tor-Erkennung. Gleiche Regel in ballStep der Vorhersage. Denselben Helfer braucht der Drache, einmal bauen. Diese Phase bremst auch die Zeitblase nicht.

## Spur
Halm 46 px dick, dunkle Kontur, leicht durchscheinend, Ball als helle Beule. Mündung leuchtet weich, blitzt nicht. Danach kurzer Saftstrahl mit runden Tropfen. Kopf solange ohne Halm. Halm nie über Spielstand oder Anzeigen zeichnen; Weniger Bewegung: fertig einblenden.
Abgrenzung zum Roten Faden der Detektivin: dick, rund, gestreift und immer am selben Ort; der Faden ist dünn, eckig und hängt vom Gegner ab.

## Abwehr und Preis
A: vor die Mündung stellen und zum Schuss springen. Stehen allein reicht nicht.
B: ab 0,55 s von unten gegen das hängende Endstück springen (unterste 120 px über der Mündung, vy < 0). Halm knickt mit Quietschen und Klecks, Ball fällt an der Mündung heraus mit vx = -side*160, vy = 0: endFx, Ereignis save, nie Richtung eigenes Tor.
Preis Saftschuhe: slipT 0,8 s (A) oder 0,4 s (B). Bodenhaftung mal 0,18, aber nie unter 0,08; Springen und Schießen normal. Pfütze unter den Schuhen, rudernde Pose. P_MAX slipT 0,8. Auch slipAcc (bot/world.js) muss ihn kennen.

## Bot
Einsatz über superValue, gern wenn der Gegner über 300 px von der Mündung weg ist. Abwehr: Mündung und Zeit stehen fest, 70 bis 120 px torseitig stellen und zum Schuss springen; schwere Stufen knicken von der Feldseite. Leichte Stufen reagieren erst ab 0,8 s.
Zu stark: Mündungspause auf 0,35 s. Zu schwach: Schuss 1650 px/s.

## Meister (2,4 s) und Tor (1,6 s)
Meister: schlürft leer, Backen riesig, pustet zurück, Tomate springt größer auf und wird golden, gelber ruhiger Strahlenkranz.
Tor: Halm rollt sich zur Tröte, Konfetti, Tomate macht Salto, landet schief, Saftbart. Gegentor: Tomate sackt zusammen.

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
