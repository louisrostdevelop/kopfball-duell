# opa: Opa Zwirbel
Satz: Wer zuerst springt, verliert.
Super-id: zwirbel. Startwerte spd 1.0, jmp 1.02, pow 1.15. Legendär.
Skizze: skizzen/opa-2.png, kopf.js, super.js (Zeichnung und geprüfte Werte SCH)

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
Felder: fxBX/fxBY Start, fxTX Reichweite a, fxTY Schusshöhe, fxDX Zeitpunkt des Schusses. superStep liest st.p[1 - fxO] (y, vy, footH): `p` in S ergänzen, siehe Technik. In der Vorhersage gilt der Gegner, wie er jetzt ist.
Der Ball zieht durch Opa hindurch: Schütze die ganze Zeit ohne Berührung. Bei 2000 px/s bleibt das Tempolimit (2300) eingehalten; in Wandnähe darf der Zug nicht an x < r reichen (sonst endFx).

## Spur
Zwei weiße Haarbänder mit Kontur und Strähnen von der Lippe zum Ball, Kringel greifen ihn; beim Spannen dünner, leichtes Zittern. Untere Punktlinie kräftig weiß = flach möglich. Obere Ansage dick mit laufenden Pfeilen und Ton, Ball hebt sich sichtbar. Im Schuss Ball groß und frei vorn, Bart quer davor wie ein Gesicht, kurze Kringel dahinter. Kein Text „ruhig bleiben“, keine Nahaufnahmen.

## Abwehr und Preis
Ruhig bleiben, bei der Ansage springen (0,26 s plus Flugzeit). Oder mit kurzem Hopser den flachen Schuss locken, landen, blocken. Ganz nah: Ball bei der Finte von der Leine pflücken. Nur dastehen kostet das Tor.
Preis Hatschi: Bart klebt am Blocker, sneezeT 0,9 s. Nase zuckt sichtbar, beim Rest 0,3 s genau einmal: steht er am Boden, Hüpfer vy = -pv(700), vx = -p.dir*160, knock 0,3 (kein Betäuben; in der Luft nur das Bild). Nie weiter als bis 60 px vor die eigene Torlinie schieben. Danach hüpft der Bart zu Opa zurück. P_MAX sneezeT 0,9. Bart an Kaktus, Brezel, Kapuze prüfen.

## Bot
Einsatz ab 450 px Abstand zum Gegner. Abwehr: bis zur Ansage keine Sprünge, je nach Stufe zuckt er mit einer Fehlerquote aus B.rng; ab fxP 2 rechnet die Vorhersage genau.
Der Entwurf traf als Bot-Schütze nur 1 von 24: Zuerst Abstandswahl, dann Wartezeit, zuletzt Tempo (bis 2200) abstimmen. Die Ansage nie unter 0,24 s.
Hoher Schuss darf nie die Latte treffen (kleines Tor: by + 50 hat Vorrang).

## Meister (2,4 s) und Tor (1,6 s)
Meister „Der alte Trick“: Bartspitze zieht die Mütze, sie plustert sich mit deutlicher Zwischenform zum Ball auf, tanzt von Spitze zu Spitze, plopp, wieder Mütze, Zwinkern.
Tor: Bart schlägt wie Flügel, Opa hebt lachend ab, landet mit schiefer Mütze. Gegentor: Bart fällt lang, er zwirbelt ihn wieder hoch. Kringel federn beim Laufen nach; Weniger Bewegung: ruhig.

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
