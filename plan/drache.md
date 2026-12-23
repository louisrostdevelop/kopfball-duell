# drache: Happs
Satz: Der kleine Drache kann noch kein Feuer, also frisst er den Ball und rülpst ihn ins Tor.
Super-id: happs. Startwerte spd 1.03, jmp 1.09, pow 1.0. Legendär.
Skizze: skizzen/drache-2.png, kopf.js, super.js (Rechenprobe)

## Farben
Leitfarbe Himbeer #e2316b (Schatten #a81c50), Schale Mint #c9f5ea mit Türkisflecken #2fb5b0, Kiefer und Hörner Creme #ffe2a8, Flügelhaut Aprikose #ffb067. Super-Farbe Mint #8fe9d4. Deutlich weg vom Tomatenrot des Vampirs und vom Orange des Feuerballs.

## Silhouette
Schräg von der Seite, Schnauze voran, hohe Eierschale mit Zackenrand und zwei durchgebohrten Hörnern, hinten ein Flügelchen. Der rote Kopf füllt den Trefferkreis, Schale und Hörner stehen nur oben über. Schnauze kürzer und runder, Augen größer und tiefer, Rußfleck an der Nase.
24 px: Augen 15 % größer, ein Zahn, keine Schuppen, Wangen, kleinen Flecken.

## Stimmungen
- Normal: neugierig, graues Wölkchen aus der Nase.
- Froh: Schale hüpft, winziger Funke am Maul verpufft sofort.
- Traurig: Schale rutscht über die Augen, Flügel hängt.
- Wütend: trotzig mit dicken Backen, Dampf hebt den Deckel; nicht erwachsen oder böse.
Schale federt nach, Schreck: Augen verschwinden in der Schale.

## Super „Happs!“
1. fxP 1, volle Backen: Ball fährt mit, b.x = p.x + dir*62, b.y = p.y + 10, vx/vy = 0. Lauf mal 0,8, Absprung mal 0,92, eigener Schuss gesperrt. Ab 0,35 s löst die Schuss-Taste aus (neuer Druck), sonst von selbst nach 1,0 s oder ab 420 px vor der Torlinie.
2. fxP 2, Ausholen 0,30 s (statt 0,22): steht still oder flattert (Schwerkraft mal 0,2, vx = 0). Richtung ab Beginn fest, große Punkte bis zum Tor.
3. fxP 3, Börps: gerader Schuss mit 1600 px/s auf target(), Rückstoß -dir*260. fxGravity 0. Ende spätestens 1,6 s nach dem Schuss, insgesamt unter 3,2 s.
Felder: fxTY = Zeitpunkt des Schusses, fxTX/fxDY = Ziel. Sicherung: Maul nie hinter der eigenen oder fremden Torlinie freigeben (b.x auf Feldseite klemmen), nah an der Wand ebenso.
„Geführter Ball“ (fxP 1 und 2): ballPhysics überspringt Bewegung, Spieler, Boden, Wände, Latten, Torwand, Doppelgänger, Portal, Hindernisse und Tor-Erkennung; gleiche Regel in ballStep der Vorhersage. Denselben Helfer braucht der Vampir, einmal bauen. b.stick NICHT mitbenutzen (Magnetschuh-Regeln, unstick beim Zünden).
Reihenfolge: movePlayer liest die Phase aus st.b (kein neuer Zähler für die Last). Lauf- und Sprungbremse nur für den Schützen. Bricht ab (Ball fällt frei, vy = -300) bei Einfrieren; Betäubung hält nur die Uhr nicht an.
Anpfiff und Tor: neuer Ball, Backen leer. Zeitablauf wie bei jedem Super.

## Spur
Volle Backe ballrund mit kräftigem Fußballmuster, ruhiger Puls unter 3-mal je Sekunde: Man sieht immer, wo der Ball ist. Im Flug Schallbögen in Mint und Creme mit dunkler Kontur und Wölkchen, vergehen nach 0,5 s. Keine Farben Rot/Gelb, keine Flamme. Wörter „Happs!“ und „BÖRPS!“ aus den Texten (sechs Sprachen).

## Abwehr und Preis
A: im Flug blocken, Linie ist 0,30 s vorher angezeigt.
B: anrempeln in Phase 1 oder 2: Kopfkontakt, bei dem der GEGNER selbst mit mindestens 150 px/s auf den Drachen zuläuft (nur sein Tempo zählt; springt der Drache in ihn hinein, passiert nichts). Auch Draufspringen und Grätsche zählen. Dann „Hust!“, Ball ploppt aus Kopfhöhe mit vy = -620, vx = -dir*120, endFx, Ereignis save, kein Preis.
Preis nur bei A: Wäscheklammer auf der Nase, noKickT 0,8 s kein Schuss (Drücke verfallen, laufender Schwung per legCancel), dazu Rückstoß 240 px/s. Laufen, Springen, Köpfen gehen. Klammer groß, kräftig gelb mit Kontur, auf allen Kopfformen mittig, springt beim Ablauf ab. P_MAX noKickT 0,8.

## Bot
Einsatz: anlaufen, unter 460 px vor dem Gegner springen, am Scheitel die Schuss-Taste, sonst Automatik; superValue rechnet mit stehendem Schützen und Automatik (superStep liest S.p). Abwehr: bei vollen Backen unter 300 px hineinlaufen, sonst auf die Linie Maul zu Tor und kurz vor Ende des Ausholens springen. Kann er nicht schießen (noKickT), nur Kopf-Pläne.
Ersatz, falls der geführte Ball im Rollback nicht sauber wird: „Schluckauf“ (Skizze drache-0) mit Preis noKickT.

## Meister (2,6 s) und Tor (1,8 s)
Meister „Kuckuck“: Ei wackelt, Augen im Spalt, schlüpft, holt zum Feuer aus, es entrollt sich eine Papiertröte in Mint und Creme.
Tor: schnappt den Ball, volle Backen, Rülpser mit fliegender Schale, verlegenes „Ups“. Gegentor: Schale fällt ihm über die Augen.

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
