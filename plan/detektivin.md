# detektivin: Frida Fährte
Satz: Ihre Lupe vergrößert immer das, was sie gerade fühlt.
Super-id: faden. Startwerte spd 1.05, jmp 1.03, pow 1.04. Episch.
Skizze: Kopf skizzen/detektivin-1/bogen.png und kopf.js; Super skizzen/detektivin-0/bogen.png und kopf.js (Nadeln und Faden als Zeichenvorlage; der vorab gezeigte ganze Plan dort ist überholt)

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

## Super „Roter Faden“ (UMGEBAUT: sie ermittelt Nadel für Nadel)
Grund: Ein ganzer eckiger Plan, der vorab aufleuchtet und dann abgefahren wird, ist genau die „Leiterbahn“ des Roboters im Nachbarlauf. Der Roboter hat einen Plan und hält sich daran; die Detektivin hat keinen, sie reagiert: Jede Nadel wird erst gesteckt, wenn die letzte sitzt, und zwar nach dem Ort des Gegners in diesem Moment.
s = Abstand vom Ball zur Torlinie, u = Abstand zum Gegner Richtung Tor (geklemmt auf 0 bis s), jeweils beim Stecken gemessen.
1. Nadel 1, 0,30 s Pause: über dem Gegner, clamp(u, 160, s - 260) weit, Höhe max(150, Ball.y - 40 - 1,4*Weg). s < 420: 0,35*s weit.
2. Nadel 2, 0,25 s Pause: 220 px hinter dem Gegner am Boden (y G - 29). Liegt das weniger als 180 px vor der Linie: stattdessen 240 px vor ihm auf y 400.
3. Nadel 3, 0,16 s Pause: (gl + side*12, by + 43), knapp unter der Latte.
In jeder Pause sitzt der Ball an der alten Nadel, die neue ploppt auf und ein dünner Faden spannt sich NUR bis dorthin. Dann saust er mit 1750 px/s gerade hin. Danach vx = side*1500 ins Netz. Ende spätestens 2,8 s, auf dem Standardfeld Tor nach 1,2 bis 1,8 s.
Probe mit dem echten Spiel (56 Starts je Fall, beide Seiten): Gegner fern oder irgendwo stehend immer Tor; wer dem Ball nachläuft und springt, hält 44 von 56; früher Sprung vor dem Tor hält meist.

## Spur
Der Faden liegt HINTER dem Ball und peitscht nach 0,5 s weg; voraus nur der eine dünne Faden zur nächsten Nadel. Dunkle Kontur, mindestens 3 Bildpunkte bei 568x320. Zettel mit 1, 2, 3 an den Nadeln, Nadel 3 als gelber Zielring. Ball trägt einen kleinen petrolfarbenen Schlapphut (nur Bild), bei Abwehr fliegt er weg. Schild 2 verdeckt weder Gegner noch Ball.
Abgrenzung: Oma strickt runde Maschen und wickelt ein, der Roboter hat dicke rechtwinklige Bahnen. Hier dünne schräge Linien und NIE Garn um den Gegner.

## Abwehr und Preis
Den Ball berühren, auch an der Nadel: Faden reißt, Super vorbei. Am besten beim Plopp der zweiten Nadel loslaufen (rund 0,65 s Zeit für 140 px) oder vor dem Tor springen. Man kann sie locken: Wer beim Stecken woanders steht, bekommt andere Nadeln. Stehen bleiben hilft nicht.
Preis „Verkehrt herum durch die Lupe“: Der Blocker ist 1,5 s winzig, p.miniT = max(p.miniT, 1,5). Nutzt die fertige Mini-Wirkung (Größe 0,7, Lauf 0,9, Schuss 0,65), also kein neuer Zustand; Bot und Prüfung kennen sie. Bild: große Lupe ploppt kurz verkehrt herum vor ihm auf.

## Bot
Die Vorhersage rechnet mit dem Gegner, wie er jetzt steht. Gemessen (Stufe Schwer): 46 % Siege, gegen Torwart 27 bis 30 %, also eher stark. Zu stark: Tempo 1550 oder Pause an Nadel 2 auf 0,22 s. Zu schwach: Pause an Nadel 1 auf 0,20 s.

## Meister (2,4 s) und Tor (1,6 s)
Meister „Inkognito“: Zeitung mit zwei Gucklöchern, Augen wandern, sie späht darüber, Zeitung fliegt weg, Riesenauge, Riesengrinsen.
Tor „Fall gelöst“: Hut fliegt, Lupe wirbelt vor den Mund, Beweisfoto vom Ball wird mit roter Nadel angepinnt. Gegentor: Lupe läuft voll Wasser.

## Technik: Regel → Haken
- schritt: schreibt jeden Schritt b.fxK = Gegner.x (in der Vorhersage eingefroren).
- super.start: fxK = Gegner.x, erste Nadel stecken, fxDX = 0,30, Tempo 0.
- super.flug: fxP = laufende Strecke 0, 1, 2 (3 = ins Netz), fxBX/fxBY letzte Nadel, fxTX/fxTY nächste Nadel, fxDX Abfahrt. Anteil k = clamp((fxT - fxDX)*1750/Länge, 0, 1); bei k = 1 fxP + 1, nächste Nadel aus fxK, fxDX = fxT + 0,25 bzw. 0,16, Ereignis launch. Harte Knicke gelten nicht als Abprall.
- super.preis: p.miniT = max(p.miniT, 1.5). Keine wirkung nötig, Bot und Prüfung kennen Mini.
- Alles in js/inhalte/koepfe/detektivin/ (daten, texte, bild, mechanik, ton, eigene *.test.mjs), kein Kern. daten.js: super: "faden" (so heißt b.fx). mechanik.js importiert nur ../../werkzeug.js.
- side = b.fxO ? -1 : 1, gl = b.fxO ? GOAL_W : W - GOAL_W, L = (gl - Start.x) * side, by = barY(st, b.fxO ? 0 : 1). W nie fest einbauen. Feste Bahn: b.vx = (x - b.x) / dt, b.vy = (y - b.y) / dt; schwerkraft weglassen (0). Die Zeitblase bremst so nur den freien Schuss.
- flug, boden und ende laufen auch in der Vorhersage, dort fehlt st.p (st.rules und barY gehen): nur b ändern. Was von Spielern abhängt, schreibt schritt (nur bei b.fx === "faden" && b.fxO === i) in ein b.fx-Feld. start darf st.p lesen, aber nur b ändern.
- Wand, Latte, Torwand und Doppelgänger beenden den Super von selbst (haelt weglassen), Bauteile durchfliegt er.
- p.wk = { k, t } ist die Uhr der wirkung; touch setzt sie nach preis und fragt vorher die Schutzblase. Solange p.wk.k === "faden", darf spieler am Getroffenen eingreifen.
- bild.js: spur liegt hinter den Spielern und bekommt den Ball als o.b (Felder fx…), dazu liegt direkt hinter dem Ball, wirkung am Getroffenen. texte.js: super.name, super.desc, super.treffer in sechs Sprachen.
- Geprüfte Rechenprobe (besteht den Vertrags-Test mit Rollback, als Start übernehmen): proben/detektivin.mechanik.js
- Prüfen: links und rechts, Feld klein, Tor klein und groß, Mond, Eis, Tiefsee, Hindernisse, 568x320, „Weniger Bewegung“. Balance am Ende mit mindestens 600 Spielen.
