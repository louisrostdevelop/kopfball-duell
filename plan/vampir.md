# vampir: Graf Schlürf
Satz: Der Vampir liebt Tomatensaft und trägt die Tomate gleich als Hut.
Super-id: halm. Startwerte spd 1.07, jmp 1.10, pow 1.06. Selten.
Skizze: skizzen/vampir-1/bogen.png, Code skizzen/vampir-1/kopf.js (Super ist nur dort gezeichnet, nicht gerechnet)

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
3. 0,95 bis 1,15 s: Ball sitzt in der Mündung, sie bläht sich, Pfeifton.
4. 1,15 s: Schuss 1800 px/s auf (gl, by + 56), auf dem Standardfeld y 470, nicht schräg nach unten (sonst hält jeder auf der Torlinie). Ende spätestens 2,4 s. Probe mit dem echten Spiel (56 Starts je Fall, beide Seiten): immer Tor nach rund 1,3 s, auch gegen Stehende; Sprung vor dem Tor zwischen 0,6 und 1,0 s hält immer.
Nah: 260 <= L < 640 Mündung bei max(150, L*0,45) vor der Linie, ohne Kringel. L < 260 kein Halm: 0,35 s Ansaugen, dann direkt 1800 px/s auf dasselbe Ziel.
Bis zum Schuss berührt den Ball niemand, auch die Zeitblase bremst ihn dort nicht.

## Spur
Halm 46 px dick, dunkle Kontur, leicht durchscheinend, Ball als helle Beule. Mündung leuchtet weich, blitzt nicht. Danach kurzer Saftstrahl mit runden Tropfen. Kopf solange ohne Halm. Halm nie über Spielstand oder Anzeigen zeichnen; Weniger Bewegung: fertig einblenden.
Abgrenzung: Der Faden der Detektivin ist dünn, schräg und reagiert auf den Gegner. Die Leiterbahn des Roboters (Nachbarlauf) läuft auch oben entlang und vor dem Tor herunter, ist aber rechtwinklig, offen, überall berührbar und endet hoch oder tief. Hier: runder Trinkhalm mit Kringel, Ball unberührbar, feste Mündung, feste Uhr. Regel und Bild decken sich nicht, bleibt.

## Abwehr und Preis
A: vor die Mündung stellen und zum Schuss springen. Stehen allein reicht nicht.
B: ab 0,55 s von unten gegen das hängende Endstück springen (unterste 120 px über der Mündung, vy < 0). Halm knickt mit Quietschen und Klecks, Ball fällt an der Mündung heraus mit vx = -side*160, vy = 0, Parade, nie Richtung eigenes Tor.
Preis Saftschuhe: 0,8 s (A) oder 0,4 s (B) nur ein Fünftel Bodenhaftung: Er rutscht beim Bremsen und Wenden weit. Springen und Schießen normal. Pfütze unter den Schuhen, rudernde Pose.

## Bot
Einsatz über superValue, gern wenn der Gegner über 300 px von der Mündung weg ist. Abwehr: Mündung und Zeit stehen fest, 70 bis 120 px torseitig stellen und zum Schuss springen.
Das Knicken kennt der Bot nicht, bei Bedarf über bot(st, z, p, x, i) raten. Gemessen (Stufe Schwer): 50 % Siege, gegen Torwart 5 bis 8 %. Zu stark: Pause 0,30 s. Zu schwach: Schuss 2000 px/s.

## Meister (2,4 s) und Tor (1,6 s)
Meister: schlürft leer, Backen riesig, pustet zurück, Tomate springt größer auf und wird golden, gelber ruhiger Strahlenkranz.
Tor: Halm rollt sich zur Tröte, Konfetti, Tomate macht Salto, landet schief, Saftbart. Gegentor: Tomate sackt zusammen.

## Technik: Regel → Haken
- „Geführter Ball“ ohne Kern: flug setzt in fxP 0 und 1 jeden Schritt b.ghost = 0.02 (kein Spieler berührt ihn) und die Bahn nach Weglänge; boden(st, b) => b.fxP < 2. Der Halm endet 330 px vor der Linie, also keine Latte, Torwand oder Tor-Erkennung im Weg.
- super.start: fxBX/fxBY Start, fxTX Mündung x (L < 640: gl - side*max(150, L*0,45), sonst gl - side*330), fxTY 452, fxDX 1 = ohne Halm (L < 260). Kringel nur, wenn die Querstrecke mindestens 300 px lang ist.
- super.flug: fxP 0 Halm, 1 Mündung, 2 Schuss (ghost 0, b.x/b.y auf die Mündung, aim(b, gl, by + 56, 1800)), 3 geknickt: vx = -side*160 und true.
- schritt: Knick B ab 0,55 s bei q.vy < 0, |q.x - fxTX| < pr + 23 und Kopfoberkante zwischen fxTY - 120 und fxTY: Ball auf die Mündung, fxP = 3, b.lt = q.i, b.ltk = "head", q.vy = 0, ev save; ohne Blase (shielded(st, q)) q.wk = { k: "halm", t: 0.4 }.
- super.wirkung: { dauer: 0.8 } nur als Uhr; spieler setzt beim Getroffenen am Boden jeden Schritt p.slick = true (Haftung mal 0,2 im nächsten Schritt).
- Alles in js/inhalte/koepfe/vampir/ (daten, texte, bild, mechanik, ton, eigene *.test.mjs), kein Kern. daten.js: super: "halm" (so heißt b.fx). mechanik.js importiert nur ../../werkzeug.js.
- side = b.fxO ? -1 : 1, gl = b.fxO ? GOAL_W : W - GOAL_W, L = (gl - Start.x) * side, by = barY(st, b.fxO ? 0 : 1). W nie fest einbauen. Feste Bahn: b.vx = (x - b.x) / dt, b.vy = (y - b.y) / dt; schwerkraft weglassen (0). Die Zeitblase bremst so nur den freien Schuss.
- flug, boden und ende laufen auch in der Vorhersage, dort fehlt st.p (st.rules und barY gehen): nur b ändern. Was von Spielern abhängt, schreibt schritt (nur bei b.fx === "halm" && b.fxO === i) in ein b.fx-Feld. start darf st.p lesen, aber nur b ändern.
- Wand, Latte, Torwand und Doppelgänger beenden den Super von selbst (haelt weglassen), Bauteile durchfliegt er.
- p.wk = { k, t } ist die Uhr der wirkung; touch setzt sie nach preis und fragt vorher die Schutzblase. Solange p.wk.k === "halm", darf spieler am Getroffenen eingreifen.
- bild.js: spur liegt hinter den Spielern und bekommt den Ball als o.b (Felder fx…), dazu liegt direkt hinter dem Ball, wirkung am Getroffenen. texte.js: super.name, super.desc, super.treffer in sechs Sprachen.
- Geprüfte Rechenprobe (besteht den Vertrags-Test mit Rollback, als Start übernehmen): proben/vampir.mechanik.js
- Prüfen: links und rechts, Feld klein, Tor klein und groß, Mond, Eis, Tiefsee, Hindernisse, 568x320, „Weniger Bewegung“. Balance am Ende mit mindestens 600 Spielen.
