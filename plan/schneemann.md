# schneemann: Herr Tropf
Satz: In seinem Eimer ist ein Loch, und darin wohnt ein Untermieter.
Super-id: eimer. Startwerte spd 0.99, jmp 1.02, pow 1.14. Selten.
Skizze: skizzen/schneemann-0.png, kopf.js (Super dort überholt: super.js nicht verwenden)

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
2. Ab 0,2 s: scheppert am Boden aufs Tor, in 0,2 s von 0 auf 780 + 130*n px/s (n = Zahl der Rückgaben), y = G - r - 2, vy = 0. Unter der Latte immer frei.
3. Wer ihn mit Schuss oder Grätsche trifft, schickt ihn zurück: b.fxO = b.lt = Kicker, b.ltk = "super", fxK = n + 1, fxT = 0, wieder 0,2 s Anfahrt (Reaktionszeit). Höchstens 4 Rückgaben, dann fällt der Boden heraus: endFx, Ball frei.
4. Wer ihn nur mit dem Körper trifft, bekommt den Eimer auf den Kopf: fester Hüpfer über ihn (0,45 s, side*480 px/s, Parabel mit Scheitel 135 px über y = G - r - 2, so lange ohne Berührung mit ihm), landet gut 100 px hinter ihm und kullert als normaler Ball mit vx = side*360 weiter. Dabei kein Rückstoß auf den Spieler (Schubser in hitPlayer für diesen Super aus, sonst fällt er in den Ball). Umdrehen und einholen ist möglich, dicht vor dem Tor nicht.
Ende spätestens 3 s nach dem letzten Tritt. Felder: fxP 0 Eimer, 1 Hüpfer; fxK Rückgaben, fxTY Ende des Hüpfers. Hüpfer als feste Parabel, fxGravity 0.
Nachsicht: Berührt der Kopf zuerst, das Bein schwingt aber gerade hoch (lgS === 1 oder erste 0,1 s von lgS === 2), zählt es als Tritt. Kopftreffer von oben im Sprung zählt als Körper.
In touch wie Riesenball/Flummi behandeln (Super bleibt aktiv, kein save beim Körpertreffer). Der Besitzer wechselt: Tor-Zuschreibung, Eigentor-Regel (shotAt, goesIn) und Statistik eigens testen. Rolle von endFx: grow läuft von selbst zurück.

## Spur
Zwei Schlittenspuren mit bläulichem Schatten und Funkensternchen vom Blech, schmilzt in 0,4 s. Der Kleine schaut in Fahrtrichtung aus dem Loch: erst fröhlich, je Rückgabe schwindliger (Augen drehen ruhig). Bei Rückgabe dreht er sich erschrocken um, großes Plopp, Eimerrand in der Farbe des neuen Besitzers. Der Große rutscht solange ohne Eimer mit Glatze herum und schaut besorgt.

## Abwehr und Preis
Rechtzeitig treten: kein Preis, er kommt zurück. Merksatz: „Tritt ihn, sonst hast du den Eimer auf!“
Preis Eimer auf dem Kopf: pailT 1,2 s. Kopfbälle plumpsen: Abprall 0,3 statt 0,82, keine Kopfball-Wucht. Laufen, Springen, Schießen normal, Sicht frei (Augen im Loch). Schutzblase: Eimer prallt ab und der Super endet als normale Abwehr. P_MAX pailT 1,2.

## Bot
Einsatz: Gegner 350 bis 900 px entfernt oder gerade gelandet. Abwehr: Ankunft = Abstand/Tempo; für diesen Super nur Schuh-Treffer planen, Tritt so drücken, dass der Schwung bei Ankunft läuft. Leichte Stufen verfehlen das Zeitfenster öfter; auch die eigene Rückgabe annehmen. judge kennt keine Rückgabe: Körpertreffer nicht als sichere Abwehr werten.
Von allen sechs die neueste Regel und noch nicht mit Bots und Rückgabe gemessen: früh bauen. Probe: leeres Feld 224 von 224 Toren in 0,5 bis 2,2 s. Zu schwach: Tempo 860. Zu stark: Anfahrt nach Rückgabe 0,3 s, Hüpfer langsamer (vx 320).

## Meister (2,4 s) und Tor (1,6 s)
Meister: Eimer fliegt hoch, dreht sich schnell und wird sichtbar zum goldenen Pokal mit zwei Henkeln, der Kleine plumpst hinein und jubelt.
Tor: Beim Jubelsprung fliegen die Teile ab und landen falsch, der Kleine rückt sie zurecht. Gegentor: schmilzt zur Pfütze, der Kleine winkt mit der Karotte (letztes Bild mindestens 0,6 s).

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
