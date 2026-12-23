# opa: Opa Zwirbel
Satz: Wer zuerst springt, verliert.
Super-id: zwirbel. Startwerte spd 1.02, jmp 1.06, pow 1.17. Legendär.
Skizze: skizzen/opa-2/bogen.png, kopf.js, super.js (Zeichnung und geprüfte Werte SCH)

## Farben
Leitfarbe Cognac-Leder #a8562a (abgewetzt dunkler #6e3216), Bart Reinweiß #ffffff mit Kontur, Akzent Flaschengrün #1f6b46 (Mützenknopf, Schirmunterseite, Flicken) passend zu grünen Augen, Garn Creme #ffe9bd. Super-Farbe Cognac-Hell #d98a4a, Ansage und Schweif Creme mit Cognac-Kontur (nicht Honiggold, das gehört der Biene).
Keine Fliege: die trägt schon der Vampir.

## Silhouette
Schiebermütze aus seinem ersten Lederball: Streifenfelder wie beim alten Ball, kleine Schnürung mit Schleife (nicht American Football), Schürfstellen, ein grüner Flicken. Schirm weit vorn und höher, klar getrennt vom Kringel. Weißer Schnauzer breiter als der Kopf mit offenen Kringeln. Kein Monokel, kein Schal.
24 px: Bart reinweiß ohne Strähnen, dicke Kontur, offene Löcher, 3 bis 4 Schnürstriche, Augen größer. Neben dem Brezelkopf prüfen.

## Stimmungen
- Normal: ein Auge prüft halb zu, Kringel ruhig.
- Froh: Spitzen rollen hoch.
- Traurig: Bart hängt, spitz auslaufend, kürzer als in der Skizze.
- Wütend: Bart wie zwei Hörner.
- Ohne Bart (im Super): pfiffig verdutzt, klare Oberlippe, eine Braue hoch. Nie hilflos, kein Witz übers Alter.

## Super „Zwirbelschleuder“
1. fxP 0, Finte 0 bis 0,42 s: Ball schnellt am Bart vor und zurück, x = Start + side*a*sin(pi*t/0,42), a = clamp(Abstand zum Gegner - 160, 60, 290).
2. fxP 1, Spannen 0,42 bis 0,54 s: Ball 190 px hinter dem Start auf y 602, höchstens bis eigene Torlinie + side*40 (nie im eigenen Tor). Danach warten bis 0,80 s (statt 0,94).
3a. Gegner ab 0,54 s mehr als 50 px über dem Boden und noch steigend (vy < 0) oder über 90 px: sofort flach, 2000 px/s auf y 602, unter ihm durch.
3b. Sonst fxP 2 ab 0,80 s Ansage oben, IMMER gleiche Zeit: Ball hebt sich in 0,26 s auf y = max(470, by + 50). Schuss fxP 3 bei 1,06 s waagerecht mit 2000 px/s über Stehende hinweg, unter der Latte durch.
Nach der Ansage wird nicht mehr umentschieden. Ende spätestens 2,6 s. L < 260: ohne Finte, Ansage sofort (0,40 s), Schuss auf dieselbe Höhe.
Unterschied zum Roboter im Nachbarlauf (hohes oder tiefes Ende je nach Stand): Hier entscheidet nicht der Ort beim Zünden, sondern ob der Gegner auf die Finte hereinfällt und springt. Das bleibt.
Der Ball zieht durch Opa hindurch, ohne ihn zu berühren.
Probe mit dem echten Spiel (56 Starts je Fall, beide Seiten): Stehende nie gehalten (Tor nach 1,5 bis 1,9 s); wer bei 0,6 s springt, verliert immer; wer zur Ansage bei 1,0 bis 1,2 s springt, hält immer.

## Spur
Zwei weiße Haarbänder mit Kontur und Strähnen von der Lippe zum Ball, Kringel greifen ihn; beim Spannen dünner, leichtes Zittern. Untere Punktlinie kräftig weiß = flach möglich. Obere Ansage dick mit laufenden Pfeilen und Ton, Ball hebt sich sichtbar. Im Schuss Ball groß und frei vorn, Bart quer davor wie ein Gesicht, kurze Kringel dahinter. Kein Text „ruhig bleiben“, keine Nahaufnahmen.

## Abwehr und Preis
Ruhig bleiben, bei der Ansage springen (0,26 s plus Flugzeit). Oder mit kurzem Hopser den flachen Schuss locken, landen, blocken. Ganz nah: Ball bei der Finte von der Leine pflücken. Nur dastehen kostet das Tor.
Preis „Schwebebart“ (NEU, 1,1 s): Der Bart klebt am Blocker und flattert wie zwei Flügel. Springt oder fällt er, sinkt er nur noch mit 170 px/s: Ein voller Sprung dauert 1,3 statt 0,7 s, solange ist der freie Ball für Opa da. Laufen, Schießen, Köpfen normal, die Bombe bricht das Schweben ab. Danach hüpft der Bart zu Opa zurück. Bart an Kaktus, Brezel, Kapuze prüfen.
Grund: „Hatschi“ mit Hüpfer ist im Nachbarlauf Name, Bild und Preis der Köchin. Der Schwebebart passt auch besser zum Satz: Wer springt, bleibt oben hängen.

## Bot
Einsatz ab 450 px Abstand zum Gegner. Die Vorhersage rechnet mit dem Gegner, wie er jetzt ist; ab der Ansage stimmt sie genau. Gemessen (Stufe Schwer): 42 % Siege, gegen Torwart 9 bis 20 %: eher schwach, zuerst WARTE auf 0,72 s, dann Tempo bis 2200. Die Ansage nie unter 0,24 s.
Hoher Schuss darf nie die Latte treffen (kleines Tor: by + 50 hat Vorrang).

## Meister (2,4 s) und Tor (1,6 s)
Meister „Der alte Trick“: Bartspitze zieht die Mütze, sie plustert sich mit deutlicher Zwischenform zum Ball auf, tanzt von Spitze zu Spitze, plopp, wieder Mütze, Zwinkern.
Tor: Bart schlägt wie Flügel, Opa hebt lachend ab, landet mit schiefer Mütze. Gegentor: Bart fällt lang, er zwirbelt ihn wieder hoch. Kringel federn beim Laufen nach; Weniger Bewegung: ruhig.

## Technik: Regel → Haken
- super.start: fxBX/fxBY Start, fxTX = a (liest den Gegner), fxTY = max(470, by + 50), fxDY = Spannpunkt clamp(Start - side*190, GOAL_W + 40, W - GOAL_W - 40). L < 260: gleich fxP 2, fxDX = 0,40.
- schritt: jeden Schritt b.fxK = 1, wenn der Gegner h = G - footH(q) - q.y über 50 und steigend (vy < 0) oder über 90 ist, sonst 0. Dazu b.ghost = 0.02, solange der Ball näher als pr + r + 14 an Opa ist (kein Kern, keine Eigenberührung).
- super.flug: fxP 0 Finte und Spannen (dsin(Math.PI*fxT/0,42)), fxP 1 warten: fxK 1 → fxP 3 flach; ab 0,80 s → fxP 2 Ansage mit fxDX = fxT + 0,26 und ev obs k „ansage“, dann fxP 3 waagerecht mit 2000 px/s. true ab 2,6 s.
- super.wirkung: { dauer: 1.1 } nur als Uhr; spieler begrenzt beim Getroffenen p.vy auf 170, außer bei p.bomb.
- Alles in js/inhalte/koepfe/opa/ (daten, texte, bild, mechanik, ton, eigene *.test.mjs), kein Kern. daten.js: super: "zwirbel" (so heißt b.fx). mechanik.js importiert nur ../../werkzeug.js.
- side = b.fxO ? -1 : 1, gl = b.fxO ? GOAL_W : W - GOAL_W, L = (gl - Start.x) * side, by = barY(st, b.fxO ? 0 : 1). W nie fest einbauen. Feste Bahn: b.vx = (x - b.x) / dt, b.vy = (y - b.y) / dt; schwerkraft weglassen (0). Die Zeitblase bremst so nur den freien Schuss.
- flug, boden und ende laufen auch in der Vorhersage, dort fehlt st.p (st.rules und barY gehen): nur b ändern. Was von Spielern abhängt, schreibt schritt (nur bei b.fx === "zwirbel" && b.fxO === i) in ein b.fx-Feld. start darf st.p lesen, aber nur b ändern.
- Wand, Latte, Torwand und Doppelgänger beenden den Super von selbst (haelt weglassen), Bauteile durchfliegt er.
- p.wk = { k, t } ist die Uhr der wirkung; touch setzt sie nach preis und fragt vorher die Schutzblase. Solange p.wk.k === "zwirbel", darf spieler am Getroffenen eingreifen.
- bild.js: spur liegt hinter den Spielern und bekommt den Ball als o.b (Felder fx…), dazu liegt direkt hinter dem Ball, wirkung am Getroffenen. texte.js: super.name, super.desc, super.treffer in sechs Sprachen.
- Geprüfte Rechenprobe (besteht den Vertrags-Test mit Rollback, als Start übernehmen): proben/opa.mechanik.js
- Prüfen: links und rechts, Feld klein, Tor klein und groß, Mond, Eis, Tiefsee, Hindernisse, 568x320, „Weniger Bewegung“. Balance am Ende mit mindestens 600 Spielen.
