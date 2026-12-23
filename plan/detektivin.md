# detektivin: Frida Fährte
Satz: Ihre Lupe vergrößert immer das, was sie gerade fühlt.
Super-id: faden. Startwerte spd 1.05, jmp 1.03, pow 1.04. Episch.
Skizze: Kopf skizzen/detektivin-1.png und kopf.js; Super skizzen/detektivin-0.png und kopf.js (fadenPlan, fadenOrt, drawFaden)

## Farben
Leitfarbe und Super-Farbe Petrol #1f8a99 (Schatten #14505c), Haar Kupfer #e8551f, Hutband und Lupe Goldgelb #ffc531, Iris Grün, Faden Scharlach #ff2f4e nur als dünne Linie und Stecknadel. Petrol hat von den sechs nur sie.

## Silhouette
Schräger Schlapphut (etwas niedriger und schmaler als in der Skizze), spitzer Kragen, kupferner Bob, große goldene Lupe mit Griff schräg nach unten. Eine rote Stecknadel im Hutband, ein Stück Garn am Griff, mehr nicht. Keine Karomütze, kein Trenchcoat-Vorbild.
24 px: Glas 10 bis 15 % größer, Ring dicker, Iris größer; keine Sommersprossen, Kragenfalten, Hutglanz.

## Stimmungen
- Normal: Riesenauge in der Lupe, anderes Auge misstrauisch.
- Froh: Lupe vor dem Mund, Riesengrinsen mit Zahnlücke füllt das Glas (kein Schnuller-Eindruck, Griff nach unten).
- Traurig: innere Brauen hoch, Wasser steigt im Glas.
- Wütend: orange Iris, Hut tief.
Lupe gleitet in 0,15 s zwischen Auge und Mund; Weniger Bewegung: überblenden.

## Super „Roter Faden“
Drei Nadeln, ein Faden um den Gegner herum. Beim Zünden einmal festgelegt, danach unverändert.
u-Koordinate = Abstand vom Start Richtung Tor, gu = Lage des Gegners darin (geklemmt auf 0 bis L).
- Nadel 2: n2 = gu + 140; wenn n2 > L - 180: min(L - 180, gu - 520); geklemmt auf [min(120, L/2), max(L/2, L - 180)], Höhe G - 29 (berührt den Boden nicht).
- Nadel 1: n1 = clamp(gu, 0,4*n2, n2 - 60), liegt n2 vor dem Gegner: n2/2. Höhe max(150, Start.y - 40 - 1,4*n1). 150 statt 130, damit Schild 1 unter der Anzeige bleibt.
- Nadel 3: (gl + side*12, by + 37), knapp unter der Latte.
Ablauf: 3 x 0,18 s spannen, 0,12 s Pause, Lichtpunkt läuft einmal Richtung Tor. Ab 0,66 s fährt der Ball die drei Strecken gerade ab.
Tempo 1750 px/s, bei kurzem Weg min(1750, Gesamtlänge/0,34): so ist er nie vor 1,0 s im Tor. Nach Nadel 3 geradeaus weiter mit vx = side*1500. Ende spätestens 2,6 s.
Felder: fxBX/fxBY Start, fxTX Nadel 1 x, fxTY Nadel 1 y, fxDX Nadel 2 x (absolute Werte). Nadel 3 aus Seite. fireSuper liest st.p[1-i].x, schreibt nur b. superStep braucht keine Spieler.
Probe in einer Kopie der Spielphysik (224 Starts je Fall, beide Seiten): freies Feld 224 Tore ab 1,0 s; Gegner steht bei 900 bis 1300: 210 Tore; steht bei 1450 vor dem Tor: 136 Tore, 88 Abwehren; Sprung in den Faden hält.

## Spur
Straffer Faden mit dunkler Kontur (mindestens 3 Bildpunkte bei 568x320), Zettel 1, gelber Aufsteller 2, gelber Zielring. Nadel 2 bis Tor kräftiger gezeichnet. Hinter dem Ball peitscht der Faden weg. Ball trägt einen kleinen petrolfarbenen Schlapphut (nur Bild, Trefferfläche gleich), bei Abwehr fliegt er weg. Schild 2 verdeckt weder Gegner noch Ball.
Abgrenzung: Oma strickt runde Maschen und wickelt ein. Hier nur gerade Linien und NIE Garn um den Gegner.

## Abwehr und Preis (GEÄNDERT)
Den Ball irgendwo am Faden berühren: Faden reißt, Super vorbei. Am besten sofort zu Nadel 2 oder auf das letzte Stück laufen. Stehen bleiben hilft meist nicht.
Preis „Verkehrt herum durch die Lupe“: Der Blocker ist 1,5 s winzig, p.miniT = max(p.miniT, 1,5). Nutzt die fertige Mini-Wirkung (Größe 0,7, Lauf 0,9, Schuss 0,65), also kein neuer Zustand; Bot und Prüfung kennen sie. Bild: große Lupe ploppt kurz verkehrt herum vor ihm auf.
Grund: Einwickeln und Ziehen lag zu nah an Omas Wolle und am naheliegenden Enterhaken der Piratin; außerdem kann Ziehen ins eigene Tor führen.

## Bot
Einsatz ab etwa 500 px Torabstand, Gegner am Boden. Abwehr: Bahn ab dem Zünden genau bekannt; frühesten erreichbaren Punkt auf Strecke 2 oder 3 anlaufen, vor 0,54 s nicht reagieren. Leichte Stufen bewachen nur Nadel 2. Zu stark: Tempo 1550 oder Pause 0,22 s.
Die Bahn knickt hart: das darf in phasedStep nicht als Abprall gelten (Tempo vor der Bewegung vergleichen, wie dort vorgesehen).

## Meister (2,4 s) und Tor (1,6 s)
Meister „Inkognito“: Zeitung mit zwei Gucklöchern, Augen wandern, sie späht darüber, Zeitung fliegt weg, Riesenauge, Riesengrinsen.
Tor „Fall gelöst“: Hut fliegt, Lupe wirbelt vor den Mund, Beweisfoto vom Ball wird mit roter Nadel angepinnt. Gegentor: Lupe läuft voll Wasser.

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
