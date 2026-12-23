# schneemann: Herr Tropf
Satz: In seinem Eimer ist ein Loch, und darin wohnt ein Untermieter.
Super-id: eimer. Startwerte spd 0.99, jmp 1.02, pow 1.14. Selten.
Skizze: skizzen/schneemann-0/bogen.png, kopf.js (Super dort überholt: super.js nicht verwenden)

## Farben (GEÄNDERT)
Leitfarbe und Super-Farbe Kobaltblau #2f6fe0: Emaille-Eimer mit weißem Rand, weißen Sprenkeln und abgeplatzter Stelle. Schnee #f7fbff mit bläulichem Schatten #c4d9f2, Karotte #ff8a1f, schmaler Schal Signalrot #e23b3b mit Creme, Kohle #1a2036.
Grund: Rote Tomate (Vampir), himbeerroter Drache und roter Eimer waren drei rote Köpfe. Kein Eisblau, kein Fell (Yeti im Nachbarlauf).

## Silhouette
Runder Schneekopf, hoher nach hinten gekippter Eimer mit Rillen, Beule und Henkel, der nachschwingt; lange Karotte (Ansatz etwas höher, Mund bleibt frei); ein wehendes Schalende. Höchstens drei Schmelznasen, die den Mund nie berühren. Wenige große Kohlen.
Loch 25 bis 30 % größer, einfacher Zackenrand, zwei große weiße Augen und eine kleine Karottenspitze des Kleinen.
24 px: Eimer, zwei Augen im Loch, Karotte, Schal; keine Schmelznasen.

## Stimmungen
- Normal: keck, der Kleine schaut mit.
- Froh: der Kleine platzt jubelnd durchs Loch.
- Traurig: Karotte biegt sich schlapp, Eimer rutscht, der Kleine schaut nach unten.
- Wütend: Eimer tief in der Stirn, Karotte waagerecht wie eine Lanze, Dampf, der Kleine kneift die Augen zu.
Er schmilzt immer ein wenig (Tropfen).

## Super „Eimerpost“ (UMGEBAUT aus „Kullerkumpel“)
Grund: Ein wachsender Schneeball ist die naheliegendste Idee für den Yeti im Nachbarlauf und nahe am Riesenball. Außerdem hielt ihn jeder, der nur im Weg stand. Es bleibt der Kern: zurück an den Absender. Neu: Der Ball rutscht im Blecheimer, der Kleine lenkt darin.
1. 0 bis 0,2 s: Eimer stülpt sich über den Ball, der Kleine springt hinein, alles sinkt auf den Rasen. Ballgröße 1,4 (b.grow = 1,4, Radius etwa 34, Trefferfläche = Bild).
2. Ab 0,2 s: scheppert am Boden aufs Tor, in 0,2 s von 0 auf 860 + 130*n px/s (n = Zahl der Rückgaben), y = G - r - 2, vy = 0. Unter der Latte immer frei.
3. Wer ihn mit Schuss oder Grätsche trifft, schickt ihn zurück: b.fxO = b.lt = Kicker, b.ltk = "super", fxK = n + 1, fxT = 0, wieder 0,2 s Anfahrt (Reaktionszeit). Höchstens 4 Rückgaben, dann fällt der Boden heraus: endFx, Ball frei.
4. Wer ihn nur mit dem Körper trifft, tritt hinein und hat den Eimer am Fuß: Der Ball macht einen festen Hüpfer über ihn (0,45 s, side*480 px/s, Scheitel 135 px, unberührbar, unter der Latte geklemmt), landet rund 200 px hinter ihm und kullert als normaler Ball mit vx = side*360 weiter. Kein Rückstoß auf den Spieler. Umdrehen und einholen ist möglich, dicht vor dem Tor nicht.
Ende spätestens 2,9 s nach dem letzten Tritt.
Als Tritt zählt jede Berührung, während das Bein hochschwingt (oder bis 0,08 s danach), in der Grätsche oder als Bombe, auch wenn der Kopf zuerst dran ist. Ein nur hochgehaltenes Bein und ein Kopfball zählen als Körper.
Probe mit dem echten Spiel (56 Starts je Fall, beide Seiten): leeres Feld immer Tor nach 1,0 bis 1,9 s; wer vor dem Tor nur steht oder springt, verliert immer; im Mittelfeld rollt der Ball hinter ihm aus. Vier Tritte hin und her laufen spiegelgleich, danach ist der Ball frei, kein Eigentor.

## Spur
Zwei Schlittenspuren mit bläulichem Schatten und Funkensternchen vom Blech, schmilzt in 0,4 s. Der Kleine schaut in Fahrtrichtung aus dem Loch: erst fröhlich, je Rückgabe schwindliger (Augen drehen ruhig). Bei Rückgabe dreht er sich erschrocken um, großes Plopp, Eimerrand in der Farbe des neuen Besitzers. Der Große rutscht solange ohne Eimer mit Glatze herum und schaut besorgt.

## Abwehr und Preis
Rechtzeitig treten: kein Preis, er kommt zurück. Merksatz: „Tritt ihn, sonst hast du den Eimer am Fuß!“
Preis „Eimer am Fuß“ (NEU), 1,2 s: Ein Schuh steckt im Blecheimer, es scheppert. Springen nur mal 0,6, Laufen mal 0,85, Schießen und Köpfen normal. Eimer unten am Schuh zeichnen (nie auf dem Kopf), kippelt beim Laufen, der Kleine schaut heraus. Schutzblase: Eimer prallt ab und der Super endet als normale Abwehr.
Grund: Ein Eimer auf dem Kopf des Blockers ist im Nachbarlauf doppelt vergeben (Yeti: Schneemann mit Eimer, Roboter: Blechkasten).

## Bot
Einsatz: Gegner 350 bis 900 px entfernt oder gerade gelandet. Als Gegner tritt er ohnehin gern nach dem Ball, das reicht als Abwehr; einen eigenen Plan nur für Tritte gibt es ohne Kern nicht. Die Rückgabe sieht er erst, wenn sie passiert. Gemessen (Stufe Schwer): 48 % Siege, gegen Torwart 2 bis 3 % (er tritt sicher; Kaktus und Oma liegen auch dort). Zu schwach: Tempo 900 (springt auf rund 20 %). Zu stark: Anfahrt nach Rückgabe 0,3 s, Hüpfer langsamer (vx 320).

## Meister (2,4 s) und Tor (1,6 s)
Meister: Eimer fliegt hoch, dreht sich schnell und wird sichtbar zum goldenen Pokal mit zwei Henkeln, der Kleine plumpst hinein und jubelt.
Tor: Beim Jubelsprung fliegen die Teile ab und landen falsch, der Kleine rückt sie zurecht. Gegentor: schmilzt zur Pfütze, der Kleine winkt mit der Karotte (letztes Bild mindestens 0,6 s).

## Technik: Regel → Haken
- super.groesse: 1.4 (wächst und schrumpft von selbst), boden: () => true. start: fxBY = Höhe, Tempo 0. flug: fxP 0 Eimer, y = G - b.r - 2; fxP 1 Hüpfer ab fxTY mit b.ghost = 0.02, am Ende vx = side*360 und true.
- schritt (ohne Prüfung auf i, der Besitzer wechselt): b.fxDX = 1, wenn der Gegner von b.fxO gerade tritt (lgS === 1, lgS === 3 mit lgT < 0,08 und lgBl 0, slide > 0 oder bomb), sonst 0. Ist er näher als pr + r + 60: q.pushCD = max(q.pushCD, 0.02), dann schubst ihn hitPlayer nicht.
- super.schon: b => b.fxDX === 1: Beim Tritt gibt es keinen Preis, und die Schutzblase bleibt ihm erhalten.
- super.beruehrt(st, p, b, sicher): fxP 1 → true. Tritt: ab fxK 4 false (Super endet), sonst b.fxO = b.lt = p.i, b.ltk = "super", b.ltx = p.x, fxK + 1, fxT = 0, fxDX = 0, nhT = 0, true. Körper mit Blase: false. Körper: fxP = 1, fxTY = fxT, true (b.lt bleibt beim Schützen, also kein Eigentor). Das Tempo nach dem Tritt überschreibt flug im nächsten Schritt.
- super.wirkung: { dauer: 1.2, tempo: 0.85, sprung: 0.6 }.
- Alles in js/inhalte/koepfe/schneemann/ (daten, texte, bild, mechanik, ton, eigene *.test.mjs), kein Kern. daten.js: super: "eimer" (so heißt b.fx). mechanik.js importiert nur ../../werkzeug.js.
- side = b.fxO ? -1 : 1, gl = b.fxO ? GOAL_W : W - GOAL_W, L = (gl - Start.x) * side, by = barY(st, b.fxO ? 0 : 1). W nie fest einbauen. Feste Bahn: b.vx = (x - b.x) / dt, b.vy = (y - b.y) / dt; schwerkraft weglassen (0). Die Zeitblase bremst so nur den freien Schuss.
- flug, boden und ende laufen auch in der Vorhersage, dort fehlt st.p (st.rules und barY gehen): nur b ändern. Was von Spielern abhängt, schreibt schritt (nur bei b.fx === "eimer") in ein b.fx-Feld. start darf st.p lesen, aber nur b ändern.
- Wand, Latte, Torwand und Doppelgänger beenden den Super von selbst (haelt weglassen), Bauteile durchfliegt er.
- p.wk = { k, t } ist die Uhr der wirkung; touch setzt sie nach preis und fragt vorher die Schutzblase. Solange p.wk.k === "eimer", darf spieler am Getroffenen eingreifen.
- bild.js: spur liegt hinter den Spielern und bekommt den Ball als o.b (Felder fx…), dazu liegt direkt hinter dem Ball, wirkung am Getroffenen. texte.js: super.name, super.desc, super.treffer in sechs Sprachen.
- Geprüfte Rechenprobe (besteht den Vertrags-Test mit Rollback, als Start übernehmen): proben/schneemann.mechanik.js
- Prüfen: links und rechts, Feld klein, Tor klein und groß, Mond, Eis, Tiefsee, Hindernisse, 568x320, „Weniger Bewegung“. Balance am Ende mit mindestens 600 Spielen.
