# biene: Königin Summ
Satz: Ihre Frisur ist ein Bienenkorb, und darin wohnt ihre Hofbiene.
Super-id: honig. Startwerte spd 1.02, jmp 1.05, pow 1.05. Episch.
Skizze: Kopf skizzen/biene-2/bogen.png und kopf.js; Super, Farben, Honigpony skizzen/biene-1/bogen.png, kopf.js, super.js (Rolle, Teppich und Bienchen übernehmen; Bahn und Rampe dort sind überholt)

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

## Super „Honigteppich“ (UMGEBAUT: Teppich wegziehen statt Rampe)
Grund: Rampe, Absprung und Bogen ins Tor sind genau der „Schanzenschlitten“ des Yetis im Nachbarlauf. Neu und eigen ist der alte Streich mit dem weggezogenen Teppich. Merksatz: „Spring, wenn die Bienen ziehen!“
1. 0 bis 0,35 s: Fanfare. Der Ball steigt am Ort auf y = by + 56 (Standard 470) und schwebt dort als gestreiftes Bienchen (6 px auf und ab).
2. Ab 0,35 s rollen zwei Hofbienen die Honigrolle mit 1600 px/s aus, vom Start bis 330 px vor die Torlinie (Länge L - 330).
3. Liegt sie, packen die Bienen am Anfang des Teppichs an: 0,2 s Falten und Summton als Ansage.
4. Zug, 0,3 s: Wer als Gegner auf dem Teppich am Boden steht, rutscht mit 620 px/s vom eigenen Tor weg (rund 180 px). Im selben Augenblick fliegt das Bienchen los: gerade mit 1300 px/s auf Höhe y 470 ins Tor, über Stehende hinweg, unter der Latte durch.
L < 450: kein Teppich, 0,35 s Schweben, dann derselbe Schuss. Ende spätestens 2,9 s.
Probe mit dem echten Spiel (56 Starts je Fall, beide Seiten): Gegner fern oder irgendwo stehend immer Tor nach 1,2 bis 2,3 s; springende Gegner vor dem Tor halten 32 bis 48 von 56.

## Kleben auf dem Teppich
Nur Gegner, nur am Boden zwischen Start und Rollenkante: höchstens 280 px/s statt rund 505. Springen geht normal und befreit auch vom Zug. Mit Schutzblase wirkt der Teppich nicht (sie wird dabei nicht verbraucht). Die letzten 330 px bleiben trocken und sind hell markiert.

## Spur
Goldene Waben, tropfender Rand mit dunkler Kontur, lila Fransen am Anfang. Beim Zug wellt sich der Teppich und schnurrt in 0,3 s zur Königin zurück, danach 0,3 s Honigtropfen. Gepunktete waagerechte Linie vom Bienchen ins Tor ab dem ersten Bild. Auch auf Sand und Gelb durch Kontur abgesetzt.

## Abwehr und Preis
Beim Zug hochspringen (man bleibt stehen und kommt an den Ball) oder vorher auf den trockenen Streifen laufen und dort zum Ball springen. Wer nah dran ist, pflückt das schwebende Bienchen im Sprung.
Preis Klebeschuh, 0,6 s: Laufen mal 0,3 (der Vertrag verbietet ganz festhalten), Schießen und Köpfen gehen, der erste Sprung (mal 0,75) reißt sofort los. Anders als Wolle (kein Sprung) und Fisch der Piratin (länger, nur langsam).

## Bot
Einsatz: Gegner auf der Strecke des Teppichs. Die Bahn kennt er über flug, Zug und Bremse nicht; bei Bedarf rät bot(st, z, p, x, i) dem Gegner { spring: true } im ersten Zehntel des Zugs. Gemessen (Stufe Schwer): 46 % Siege, gegen Torwart 15 %, wie die anderen Köpfe. Zu stark: Schuss 1150. Zu schwach: 1450.

## Meister (2,4 s) und Tor (1,1 bis 1,6 s)
Meister: Verbeugung, Hofbienen lüften die Krone, Honiglicht aus dem Korb, Wabenthron wächst dahinter, Zwinkern.
Tor: Turm staucht sich und schnellt hoch, Hofbiene schießt heraus, fängt die Krone, setzt sie schief auf. Gegentor: Loch leer, Biene lugt vorsichtig.

## Technik: Regel → Haken
- super.start: b.fxBX/fxBY = Start, fxTX = Teppichlänge (L < 450 ? 0 : L - 330), fxDX = Zeitpunkt des Zugs (0,35 + fxTX/1600 + 0,2; ohne Teppich 0,35), fxTY = by + 56, Tempo 0.
- super.flug: fxP 0 schweben auf (fxBX, fxTY), ab fxDX fxP 1 mit aim(b, gl + side*60, fxTY, 1300); true ab 2,9 s. Teppich und Rolle folgen ganz aus diesen Feldern und fxT.
- spieler: für den Gegner bei onG, shieldT 0 und 0 <= u <= min(fxTX, 1600*(fxT - 0,35)), u = (p.x - fxBX)*side: im Zug (fxDX bis fxDX + 0,3) p.vx = -side*620, sonst p.vx auf ±280 klemmen.
- super.wirkung: { dauer: 0.6, tempo: 0.3, sprung: 0.75 }; spieler löscht p.wk, sobald der Getroffene abspringt (!onG, vy < 0, jHeld).
- Alles in js/inhalte/koepfe/biene/ (daten, texte, bild, mechanik, ton, eigene *.test.mjs), kein Kern. daten.js: super: "honig" (so heißt b.fx). mechanik.js importiert nur ../../werkzeug.js.
- side = b.fxO ? -1 : 1, gl = b.fxO ? GOAL_W : W - GOAL_W, L = (gl - Start.x) * side, by = barY(st, b.fxO ? 0 : 1). W nie fest einbauen. Feste Bahn: b.vx = (x - b.x) / dt, b.vy = (y - b.y) / dt; schwerkraft weglassen (0). Die Zeitblase bremst so nur den freien Schuss.
- flug, boden und ende laufen auch in der Vorhersage, dort fehlt st.p (st.rules und barY gehen): nur b ändern. Was von Spielern abhängt, schreibt schritt (nur bei b.fx === "honig" && b.fxO === i) in ein b.fx-Feld. start darf st.p lesen, aber nur b ändern.
- Wand, Latte, Torwand und Doppelgänger beenden den Super von selbst (haelt weglassen), Bauteile durchfliegt er.
- p.wk = { k, t } ist die Uhr der wirkung; touch setzt sie nach preis und fragt vorher die Schutzblase. Solange p.wk.k === "honig", darf spieler am Getroffenen eingreifen.
- bild.js: spur liegt hinter den Spielern und bekommt den Ball als o.b (Felder fx…), dazu liegt direkt hinter dem Ball, wirkung am Getroffenen. texte.js: super.name, super.desc, super.treffer in sechs Sprachen.
- Geprüfte Rechenprobe (besteht den Vertrags-Test mit Rollback, als Start übernehmen): proben/biene.mechanik.js
- Prüfen: links und rechts, Feld klein, Tor klein und groß, Mond, Eis, Tiefsee, Hindernisse, 568x320, „Weniger Bewegung“. Balance am Ende mit mindestens 600 Spielen.
