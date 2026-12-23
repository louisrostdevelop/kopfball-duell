# drache: Happs
Satz: Der kleine Drache kann noch kein Feuer, also frisst er den Ball und rülpst ihn ins Tor.
Super-id: happs. Startwerte spd 1.05, jmp 1.12, pow 1.05. Legendär.
Skizze: skizzen/drache-2/bogen.png, kopf.js, super.js (Rechenprobe)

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
1. Volle Backen: Der Ball sitzt unberührbar im Maul (p.x + dir*62, p.y + 10). Lauf höchstens 400 px/s, Springen normal. Ab 0,35 s löst ein neuer Schuss-Druck aus, sonst von selbst nach 1,0 s oder ab 420 px vor der Torlinie.
2. Ausholen 0,30 s: Er steht still oder flattert (sinkt höchstens mit 90 px/s). Große Punkte vom Maul bis zum Tor.
3. Börps: gerader Schuss mit 1900 px/s auf (gl, by + 56), knapp unter die Latte (statt auf target(): sonst hielt ihn jeder, der nur dastand). Rückstoß -dir*260. Ende spätestens 2,9 s nach dem Zünden, meist Tor nach 1,6 bis 2,1 s.
Der Schuss-Druck schwingt sichtbar auch das Bein, der Ball im Maul bleibt davon unberührt. Das Maul bleibt immer 30 px auf der Feldseite beider Torlinien.
Bricht ab bei Einfrieren (Ball fällt mit vy = -300); Betäubung hält nichts an. Anstoß und Tor: neuer Ball, Backen leer.
Probe mit dem echten Spiel (56 Starts, beide Seiten, Drache steht nur da): leeres Feld immer Tor; Gegner steht direkt vor dem Tor: 48 bis 56 Tore, bei 1300: 24, im Mittelfeld: 0. Dafür muss der Drache springen oder näher heran.

## Spur
Volle Backe ballrund mit kräftigem Fußballmuster, ruhiger Puls unter 3-mal je Sekunde: Man sieht immer, wo der Ball ist. Im Flug Schallbögen in Mint und Creme mit dunkler Kontur und Wölkchen, vergehen nach 0,5 s. Keine Farben Rot/Gelb, keine Flamme. Wörter „Happs!“ und „BÖRPS!“ aus den Texten (sechs Sprachen).

## Abwehr und Preis
A: im Flug blocken, Linie ist 0,30 s vorher angezeigt.
B: anrempeln in Phase 1 oder 2: Kopfkontakt, bei dem der GEGNER selbst mit mindestens 150 px/s auf den Drachen zuläuft (springt der Drache in ihn hinein, passiert nichts), oder Draufspringen. Dann „Hust!“, Ball ploppt mit vy = -620, vx = -dir*120 heraus, Parade, kein Preis.
Preis nur bei A: Wäscheklammer auf der Nase, 0,8 s kein Schuss (Drücke verfallen, ein laufender Schwung schießt nicht mehr), dazu Rückstoß 240 px/s. Laufen, Springen, Köpfen, Grätsche und Bombe gehen. Klammer groß, kräftig gelb mit Kontur, auf allen Kopfformen mittig, springt beim Ablauf ab.

## Bot
Er löst nie selbst per Taste aus, die Automatik schießt; die Vorhersage rechnet mit stehendem Maul. Als Gegner kennt er die Schusssperre nicht und schwingt 0,8 s ins Leere (hinnehmbar). Gemessen (Stufe Schwer): 50 % Siege, gegen Torwart 4 bis 10 %. Zu schwach: LADEN 0,8 s. Zu stark: Schuss 1700.

## Meister (2,6 s) und Tor (1,8 s)
Meister „Kuckuck“: Ei wackelt, Augen im Spalt, schlüpft, holt zum Feuer aus, es entrollt sich eine Papiertröte in Mint und Creme.
Tor: schnappt den Ball, volle Backen, Rülpser mit fliegender Schale, verlegenes „Ups“. Gegentor: Schale fällt ihm über die Augen.

## Technik: Regel → Haken
- „Geführter Ball“ ohne Kern: flug setzt jeden Schritt b.x/b.y = fxBX/fxBY, Tempo 0 und b.ghost = 0.02 (kein Spieler berührt ihn); boden: (st, b) => b.fxP < 3. Er ist nie im Tor, weil das Maul auf der Feldseite geklemmt ist.
- schritt schreibt die Maul-Lage in fxBX/fxBY (dir = p.dir), in fxP 1 ab 0,35 s bei neuem Schwung (p.lgS === 1 && p.lgT <= 1,5*dt) fxP = 2, bei Anrempeln oder p.frz fxP = 4 (fxK 1 = Einfrieren) samt ev save, nach dem Schuss einmal den Rückstoß (fxK 0 auf 1).
- flug: fxP 1 auf 2 nach 1,0 s oder nah; fxDX = Beginn des Ausholens, fxTX/fxTY = Ziel; nach 0,30 s fxP 3 mit aim(b, …, 1900); fxP 4 wirft aus (ghost 0.15) und gibt true zurück.
- spieler, eigener Kopf: fxP 1 vx auf ±400 klemmen, fxP 2 vx = 0 und vy höchstens 90.
- wirkung: { dauer: 0.8 } nur als Uhr. spieler setzt beim Getroffenen p.lgK = true und p.lgBuf = 0: So beginnt kein Schwung, nach Ablauf zählt nur neu drücken. preis: vx = away*240, knock 0.2, bei lgS === 1 lgHit = true.
- Alles in js/inhalte/koepfe/drache/ (daten, texte, bild, mechanik, ton, eigene *.test.mjs), kein Kern. daten.js: super: "happs" (so heißt b.fx). mechanik.js importiert nur ../../werkzeug.js.
- side = b.fxO ? -1 : 1, gl = b.fxO ? GOAL_W : W - GOAL_W, L = (gl - Start.x) * side, by = barY(st, b.fxO ? 0 : 1). W nie fest einbauen. Feste Bahn: b.vx = (x - b.x) / dt, b.vy = (y - b.y) / dt; schwerkraft weglassen (0). Die Zeitblase bremst so nur den freien Schuss.
- flug, boden und ende laufen auch in der Vorhersage, dort fehlt st.p (st.rules und barY gehen): nur b ändern. Was von Spielern abhängt, schreibt schritt (nur bei b.fx === "happs" && b.fxO === i) in ein b.fx-Feld. start darf st.p lesen, aber nur b ändern.
- Wand, Latte, Torwand und Doppelgänger beenden den Super von selbst (haelt weglassen), Bauteile durchfliegt er.
- p.wk = { k, t } ist die Uhr der wirkung; touch setzt sie nach preis und fragt vorher die Schutzblase. Solange p.wk.k === "happs", darf spieler am Getroffenen eingreifen.
- bild.js: spur liegt hinter den Spielern und bekommt den Ball als o.b (Felder fx…), dazu liegt direkt hinter dem Ball, wirkung am Getroffenen. texte.js: super.name, super.desc, super.treffer in sechs Sprachen.
- Geprüfte Rechenprobe (besteht den Vertrags-Test mit Rollback, als Start übernehmen): proben/drache.mechanik.js
- Prüfen: links und rechts, Feld klein, Tor klein und groß, Mond, Eis, Tiefsee, Hindernisse, 568x320, „Weniger Bewegung“. Balance am Ende mit mindestens 600 Spielen.
