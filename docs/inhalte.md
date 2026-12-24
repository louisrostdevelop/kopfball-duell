# Inhalte bauen

Jeder Inhalt ist ein Ordner `js/inhalte/<art>/<id>/`. Mehr musst du nicht anfassen: Listen, Übersetzungen, `sw.js`,
`index.html` und `supabase/catalog.sql` entstehen daraus.

```sh
npm run inhalte -- neu koepfe drachenflieger   # lauffähiges Beispiel zum Umbauen, auf Vorrat
npm run inhalte                                # nach jeder Änderung an daten.js, texte.js oder neuen Dateien
npm run labor                                  # ansehen und spielen: http://localhost:8765/tools/labor/
KD_INHALT=koepfe/drachenflieger node --test tests/sim/inhalte.test.mjs    # Vertrag: Physik, Rollback, Texte
KD_INHALT=koepfe/drachenflieger node --test tests/e2e/inhalte.test.mjs    # Vertrag: Zeichnung, Blitze, Bildzeit
npm run labor -- bilder koepfe/drachenflieger bilder/drachenflieger       # Einzelbilder in drei Größen, Film, Kontaktbogen
npm run labor -- messen koepfe/drachenflieger  # Bildzeit im Verhältnis zu vorhandenen (Ziel: höchstens 1,2)
npm run labor -- balance koepfe/drachenflieger 12   # 12 Runden: Siegquote auf etwa ±6 % genau
```

`neu` legt für jede Art ein **vollständiges Beispiel** an (Quelle: `tools/inhalte/vorlagen/<art>/`): umbauen statt bei null
anfangen. Echte Vorbilder stehen daneben, z. B. `koepfe/oma`, `arenen/zug`, `tore/ente`.

**Regeln für alle.** `id` = Ordnername (a-z, 0-9, Bindestrich) und bleibt für immer. `status: "vorrat"` heißt: im Labor und in
der Testfassung (`/?inhalte=alle` lokal, `npm run build:site -- --test`) voll spielbar, auf der normalen Seite unsichtbar.
Freigeben siehe unten; `platz` vergibt das Werkzeug, nie selbst eintragen (`nr` haben nur alte Inhalte). `daten.js` und `texte.js` enthalten nur Werte. Jede Datei hat genau ein
`export default`. Eigene Tests: `<name>.test.mjs` im selben Ordner. Nach dem Zusammenführen zweier Zweige `npm run inhalte`
laufen lassen (vorher ist der Lint rot), die Dateien in `_erzeugt/` nie von Hand lösen. Nicht anfassen: `VERSION`, Katalog, Migrationen, andere Inhalte.

| Art | Dateien | Pflicht in `daten.js` (dazu `id`, `status`) |
|---|---|---|
| `arenen` | daten, texte, bild, (mechanik, ton) | `price rarity g bounce grip roll spd maxB ballDrag farben layouts` (genau 3); freiwillig `himmel` (`aussen innen weltraum`), `ton`, `vDrag` |
| `koepfe` | daten, texte, bild, mechanik, (ton) | `name price rarity skin hair acc spd jmp pow superCol jubel torfx` |
| `tore` | daten, texte, bild, (ton) | `rarity col ic`; zeichnet es einen bestimmten Kopf: `kopf: "<id>"` |
| `schuhe` / `baelle` | daten, texte, bild | `rarity col` / `rarity` |
| `rahmen` | daten, texte, (bild) | `rarity src col`; ohne `bild.js`: `style: "<id>"` nimmt die Zeichnung eines anderen. `src`: `pass` (dazu in eine Saison-Stufe), `league`, `ach` |
| `emotes` / `emojis` | daten, texte, bild, (ton) / daten, (texte, bild) | `rarity col ic`, freiwillig `label still` / `rarity col glyph`; gezeichnet (wie die Vorlage): dazu `gezeichnet: true`, bild, texte |
| `modi` | daten, texte, bild, (mechanik, ton) | `typ g bounce grip roll spd maxB ballDrag c1 c2 regeln`; freiwillig `farben: { tor }`, siehe „Spielmodi“ |
| `toene` | daten, ton | keine; eine Arena wählt sie mit `ton: "<id>"` |

`rarity`: basis, selten, episch, legend. Kopfwerte `spd + jmp + pow` zusammen 3,0 bis 3,25. Zeigt ein Inhalt etwas erst nach
Sekunden, trage `labor: [{ name: "flut", nach: 10, layout: 0 }]` ein: nur Szenen im Labor werden geprüft.

**`texte.js`**: `{ de, en, es, pt, uk, ru }`, jede Sprache mit denselben Schlüsseln. Überall `name`; Arena dazu `desc` und
`"layout.0.name"`, `"layout.0.desc"` bis 2; Kopf `"super.name"`, `"super.desc"`, bei `wirkung` `"super.treffer"` (kurzes Wort am
Getroffenen) und `name` nur, wenn er je Sprache anders heißt; Minispiel dazu `wert` (was die Zahl im Endbild zählt: „Punkte“, „Ringe“).

## Mechanik (`mechanik.js`): Köpfe und Arenen

Beide Geräte eines Online-Spiels rechnen dasselbe und spulen bei Bedarf zurück. Deshalb gilt:
- Nur aus `../../werkzeug.js` importieren und nur in Funktionen benutzen (nicht beim Laden). Kein `Math.random`, `Math.sin`, `**`,
  keine Uhr: `rnd(st)`, `dsin`, `dhypot`, Zeit ist `st.el`. Keine Variablen im Modul, die sich ändern: alles steht im Spielstand.
- Formeln des Spiels nicht abschreiben, `werkzeug.js` hat sie: Fallbeschleunigung `ballG(st)` (mal `wgt(st).grav`) und `PG() * gMul(st)` (Spieler), Radius
  des Balls `baseBR(st)`, `feldMass()` für Abstände, die mit der Feldbreite wachsen, `weich(k)` als weiche Stufe von 0 bis 1.
- Spiegelbildlich für beide Seiten (Richtung aus `p.i` oder `b.fxO`: 0 schießt nach rechts, 1 nach links).
- Meldungen an Ton und Bild: `ev(st, { t: "obs", x, y, v, k: "<bauteil>" })`, `{ t: "launch", x, y }`.

**Super eines Kopfs**, `super: { … }`: `start(st, p, b, ziel)` setzt den Ball in Bewegung. `flug(st, b, dt, ziel)` läuft jeden
Schritt, `true` beendet ihn (nach spätestens 3 s). `b.fxT` ist die Zeit seit dem Schuss; eigene Merker: `b.fxP` (Phase), `fxK`,
`fxBX`, `fxBY`, `fxDX`, `fxDY`, `fxTX`, `fxTY`. Freiwillig: `schwerkraft` (Zahl oder `b => Zahl`, sonst 0),
`wirkung: { dauer, tempo, sprung, umkehr }` für den, der abwehrt (höchstens 2 s; `tempo` und `sprung` sind Faktoren, `sprung: 0` = gar nicht),
`preis(st, p, b, away)` für einen eigenen Stoß, `beruehrt(st, p, b, sicher)` → `true` = fliegt nach der Berührung weiter (`sicher`: sie
hat nichts gekostet), `schon(b)` → `true` = diese Berührung kostet nichts, weder `preis` und `wirkung` noch die Schutzblase (z. B. weil die Blase den Super
schon einmal abgefangen hat; den Merker dafür setzt `beruehrt`, Vorbild `koepfe/kaktus`),
`boden(st, b)` → `true` = übersteht den Boden, `abprall` (Faktor am Boden), `haelt: ["wand", "latte", "torwand", "hindernis"]`,
`groesse` (Ball so viel größer), `verdeckt(b)` → `true` = der Bot kann den Einschlag nicht ahnen, `ende(st, b)`. Ohne `haelt` beendet jede
Berührung den Super, durch Hindernisse fliegt er hindurch. Der Bot rechnet `flug`, `schwerkraft`, `boden` und `ende` voraus: dort nur `b` ändern, `st.p` fehlt.

**Eigenes in der Arena oder am Kopf** (Haken, alle freiwillig; `i` = Seite des Kopfs, bei Arenen −1):
`zustand(st, i)` liefert ein Objekt `z`, das im Spielstand mitreist, dazu Pflicht `grenzen`: `{ zeit: [0, 5], an: true, dinge: { liste: 4, von: { x: [0, 3000] } } }`
(alles andere lehnt die Prüfung einer Korrektur ab). `bleibt: true` behält `z` über den Anstoß. `schritt(st, z, dt, i)` je Schritt im
laufenden Spiel. `spieler(st, z, p, dt, i)` nach jeder Bewegung. `ball(st, z, b, dt, i)` wirkt auf den Ball, läuft auch in der
Vorausrechnung: nur `b` ändern, `z` nur lesen, `if (b.fx || b.stick) return` lässt Supers und den gehaltenen Ball in Ruhe. Ändert `ball` das Tempo, ist der Effet weg; `return true` = nur geschoben (Wind), er bleibt. `bot(st, z, p, x, i)` → `{ x, spring }` rät dem Computer ein anderes Ziel oder einen Sprung.
Reihenfolge je Schritt: `takt` der Bauteile (auch bei Anstoß und Jubel), Spieler, `schritt`, dann `ball` bis zu 4-mal mit kleinerem `dt`.

**Bauteile.** `layouts` benutzt die gemeinsamen Bauteile (`plat bump ramp geyser bubbles wind jelly pend portal vent tramp wheel`, beschrieben in
`js/content/layouts.js`, spiegeln sich bei `dx > 0` selbst) oder eigene: `hindernisse: { "<id>-kissen": { start(st, o), takt(st, o), ball(st, b, o, dt), spieler(st, p, o, dt, rest), grenzen } }`.
Alle Angaben aus `layouts` stehen auf `o`, die Lage ist `o.x`, `o.y`; Veränderliches nur in `o.z` (bleibt über den Anstoß). Der Name beginnt mit der id.
Einen Treffer merkt sich `takt` am Abstand, denn `ball` darf `o.z` nicht ändern. Nach `ev` mit `k` = Name leuchtet es auf (`treffer(o, t)` in `obs`).
Regeln: nichts über y 230, Torraum (`dx` über 520), Anstoßpunkt und Startplätze (`dx` um 330) frei von Blöcken.

## Zeichnung (`bild.js`)

Importiert nur aus `../../zeichnen.js` (Übersicht; Parameter stehen in `js/ui/render/layers.js` und `<art>-werkzeug.js` daneben): `shape(c, pfad, füllung, kontur, breite)` mit `box`, `ell`,
`poly`, `star`; aktuellen Pfad `fuelle(c, farbe)`, `strich(c, breite, farbe)`; `lin`, `glow`; `layer(name, x0, y0, x1, y1, malen)` + `blit` für alles, was sich nicht jedes Bild ändert (Namen mit der id
beginnen); `rng(zahl)` statt `Math.random`. Feld: `W` breit (ändert sich, nie beim Laden ausrechnen), Boden bei `G` = 640.
Nichts blitzt öfter als 3-mal je Sekunde; bei `s.calm` („Weniger Bewegung“) stehen große Bewegungen still.

- **Arena** `kit => ({ bg(b, R), mid(c, s), lite(c, s), obs(c, o, q, t, el, s), air(c, s) })`, nur `bg` ist Pflicht. `kit` = `{ pitch,
  fieldLines, front, srand, FT }` (Mähstreifen, Linien, vordere Kante, fester Zufall, hintere Feldkante). Kulisse für die
  normale Feldbreite zeichnen und mit `mittig(c)` in die Feldmitte rücken; Orte auf dem Boden: `bodenX(x, y)`. `bg`: einmal gemalt, `R` = sichtbarer
  Bereich. `mid`: Leben dahinter je Bild, zusätzlich einmal ruhend für niedrige Grafik und Vorschau (dann `s.still`, `s.st` kann `null`
  sein). `lite`: je Bild bei niedriger Grafik, sparsam. `obs`: `true` = gezeichnet, sonst malt das Spiel das Bauteil in `farben`; eigene
  Bauteile immer selbst zeichnen, Wind zeigt `mid` (Vorbild `arenen/zug`). Braucht `mid`, `lite` oder `air` den Zustand eines Bauteils:
  `bauteile(s, "<id>-kissen")` liefert sie mit dem `z` des gezeigten Bilds, in der Wiederholung
  also dem von damals. `air`: Teilchen vor den Spielern.
  `s.goalT`, `s.goalI`: Sekunden seit dem Tor und wer traf; `s.el` Spielzeit, `s.top` Unterkante der Anzeige (in flachen Fenstern
  tiefer als `FT`: Höhen daraus immer nach unten begrenzen),
  `s.z` dein Zustand (fehlt in Vorschaubildern: `s.z?.uhr ?? 0`). Aus `s.z` und `s.el` zeichnen, dann stimmt auch die Wiederholung.
- **Kopf** `{ kopf: { back, face, front }, spur(c, o), dazu(c, b, t, o), kleid(c, r, b, t), wirkung(c, p, r, t) }`. `back` und
  `front(c, d, x, y, r, dir, lw, o)`: `d` = daten.js, `dir` ±1, `lw` Kontur, `o` = `{ look, mood, blink, effort, frozen, t }` (`t` kann
  fehlen). `face`: `{ eye: std|side|dot|socket|shades|slim, brow: std|heavy|dots|flat|none, eyeS, eyeGap, eyeY, lid, under, mouth }`.
  `spur` hinter dem Ball (`o.B` Bahn, `o.an` läuft noch, `o.dir`, `o.hi`), `dazu` direkt am Ball (Fadenkreuz, Warnung), `kleid`
  Kostüm um (0, 0), `wirkung` am Getroffenen, `feld(c, { z, p, i, t, el, calm, hi })` für Dinge des Kopfs auf dem Feld (sein `zustand`). Kein `Math.random`: die Wiederholung zeigt dasselbe.
- **Tor** `{ dur: 1.6, hoch, still, vorschau, ball, react, start(s, a), back(c, s, a), front(c, s, a), screen(c, s, a) }`: kleine Szene mit Pointe, nach
  1,6 s beginnt die Wiederholung. `s`: `x y` Tor, `dir` ins Feld, `i` Schütze, `col`, `t`, `gr` Größe, `ch` und `gegner`; Eigenes darf an `s`.
  `a`: `P(teilchen)`, `n(anzahl)`, `shake`, `flash`, `calm`. `hoch` = Höhe der Zeichnung (passt sich unter das Text-Band ein), `ball: true` =
  Szene zeichnet den Ball selbst, `react: { opp: "russ", me: [fn, 0.8] }`: Reaktion am Kopf des Gegners oder
  Schützen, ein Name aus `REACT` (`goalfx.js`) oder eine eigene Funktion `(p, r, k, e, s)` wie beim Emote, auf Wunsch mit Verzögerung. `feld(c, s, fn)` legt 0,0 an den Fuß der Torlinie, x ins Feld; `frei(s, [x, …],
  halbeBreite)` sucht den Platz neben den Spielern, `welt(s, x, y)` rechnet für Teilchen um. `still`: Zeitpunkt des Standbilds bei „Weniger Bewegung“.
  `vorschau: [von, bis]`: sichtbarer Teil des Felds in der Ausrüstung, wenn die Pointe nicht in die üblichen `[0, 860]` passt; so eng
  wie möglich, beide Spieler (430 und 730) müssen im Bild sein, das Tor nicht.
- **Schuh** `{ outline(s) => [() => pfad, …], draw(s, t, lw), spur(c, pts, r, t) }`: Schuhradius 1, Spitze bei +x, Sohle unten 0,85. `s.c` ist der Kontext,
  fertige Formen: `s.low()`, `s.high()`, `s.boot()`, `s.sole(oben, unten)`, `s.studs(y, [x, …], h)`. `t` fehlt im Standbild.
  Schneller: `outline: () => []` und den weißen Rand in `draw` zuerst als gefüllte Form malen (Vorbild `schuhe/hase`).
  `umfang: [x0, y0, x1, y1]` (freiwillig, wie beim Ball): so weit reicht die Zeichnung samt weißem Rand; sonst schneiden Karten hohe und lange ab.
  `spur` ist freiwillig: `pts` Fußpunkte am Boden beim Laufen, neueste zuerst, `{ id, x, y, age (bis 0,55 s), k (Stärke 0 bis 1), dir }`; `id % n` wählt feste Punkte aus.
- **Ball** `{ draw(c, r, s), trail(c, pts, r, t), shade, wobble, glass, path, under, over, umfang }` um (0, 0); `s` = `{ t, a, vx, vy, hit }`.
  Ins Spiel kommen nur runde Bälle: Der Umriss ist ein Kreis, das Motiv liegt auf der Kugel. Über den Rand ragen nur die Flugspur, Lichtfunken und
  kleine Teile, die beim Treffer kurz herausspringen (`trefferFlug` in `over`). `path` (eigener Umriss) lässt sich nicht freigeben.
  Durchsichtiges als `c.globalAlpha = ballDeckkraft * wert`, danach zurück auf `ballDeckkraft`.
- **Rahmen** `(c, f, x, y, r, t, lw, ebene) => …`: `ebene` "back" hinter, "front" vor dem Kopf, `r` Radius des Avatars.
- **Emoji** `(c, r, t) => …`: Gesicht um (0, 0), alles innerhalb von `r`; `t` Sekunden seit dem Senden, fehlt im Standbild.
  Ohne Zeichnung (nur das Schriftzeichen `glyph`): `gezeichnet`, `bild.js` und `texte.js` weglassen.
- **Emote** `(c, p, r, k, e, t, schuh) => ({ dx, dy, rot, sc, sx, sy, dir, mood, blink, weg, feet, back(c), face(c), front(c) })`: `k` Sekunden seit Beginn (bis 2,2),
  `e` ein- und ausgeblendet 0 bis 1, alle Felder freiwillig. `mood`: `happy sad angry`, `feet`: der Schuh geht mit `dy` mit, `weg`: das Emote zeichnet Kopf (`drawHead` mit `p.ch`)
  und Schuh (`schuh(c, x, y, r, dir, rot)`) selbst; bei Schuss, Sprung und Grätsche zeigt das Spiel wieder die echte Figur. Kopfmitte `p.x`, `p.y`;
  vorn über dem Kopf sitzt die Blase mit `label` (wird nicht übersetzt: kurz und überall verständlich), ohne `label` keine Blase.
  `still` in `daten.js`: Sekunde, bei der das Bild unter „Weniger Bewegung“ steht; nötig, sobald etwas springt, fliegt oder sich dreht. Dieses Bild zeigt auch die Karte in Ausrüstung und Shop.

## Spielmodi (`modi`): Regelsätze, Minispiele, Bosse, Serie

Ein Modus ist eine eigene Bühne mit Regeln: gleiche Dateien, Haken und Zeichnung wie eine Arena (ohne `layouts`), aber nie als
Arena wählbar. `typ`: `regeln` (Schnelles Spiel, Zu zweit, mit Freunden; je Woche steht ein anderer vorn), `mini` (Training, eigener
Rekord, keine Münzen), `boss` (übernimmt das Karriere-Spiel `stufe: "regional.4"`; Kopf und Stärke bleiben, weil der Server sie
prüft), `serie` (Bühne für „Bis 5 Siege“). `regeln`: Abweichungen von `DEFAULT_RULES` (js/core/sim/rules.js), `len` = Sekunden oder "w5".

**Weitere Felder in `daten.js`** (freiwillig): `golden: false`; `decke` (Oberkante für den Ball, sonst -260; das Bild wird dann so
gelegt, dass Decke und Boden zwischen Anzeige und Knöpfe passen; endet ein Super von oben über ihr, springt der Ball auf ihre Höhe);
`ohneTore`, `ohneBall` (nur `mini`: der Computer-Gegner rechnet immer mit Toren und Ball); `jubel` (Mindestdauer des Torjubels in
Sekunden bis 3,4, vorher lässt er sich nicht überspringen); `auftritt` (Sekunden vor dem Anpfiff, 1 bis 6, sonst 2,2 für die Karte;
bei „Weniger Bewegung“ ein Standbild von 2,2 s); `daumen` (so viele Pixel liegt
der Boden am Handy höher als sonst); `ohnePu: ["wall", …]` (diese Power-ups kommen nie); `eigeneLeiste: true` (die
Super-Leiste lädt nur deine Mechanik über `p.meter` und `p.full`, die Super-Taste stellt nicht scharf); `farben.tor: ["#rohr",
"#streifen", 1.8]` färbt die Torrohre, auch in Arenen; Streifen und Stärke freiwillig (über 1: dicker, weißer Rand, helleres Netz).
**Weitere Haken in `mechanik.js`:** `vorher(st, z, dt)` ganz am Anfang jedes Schritts, in jeder Phase; `eingabe(st, z, p, c)` → Tasten,
die gelten (`{ l r j d k s }`, auch die des Bots); `beruehrt(st, z, p, b, neu)` nach jeder Ballberührung (`b.ltk`: head, kick, …; `neu`:
kein Nachschritt derselben Berührung), auch während des Torjubels: Wer zählt, fragt `st.ph === "play"`; `groesse(st, z)` Faktor für
den Ball, gilt schon beim Anstoß; `schluss(st, z)` → `true` = nach diesem Torjubel ist Schluss. Wer mit `abpfiff(st)` beendet, liefert
dort ebenfalls `true`, sonst gilt der Abpfiff online als unplausibel (Minispiele brauchen das nicht).
Dazu `endFx(st)` (Super beenden, z. B. am eigenen Hindernis; vorher `fxHaelt(b, "torwand")` fragen), `parke(p)` (zweite Figur aus dem
Weg, einmal in `zustand`), `fireSuper(st, p, charById(p.ch).super)`. Ereignis `ev(st, { t: "modus", k: "<id>-knall", v, x, y })` spielt
den Klang `k` und ruft `ereignis`; online gilt dasselbe `k` innerhalb von 2 Takten als dasselbe Ereignis, für jede Seite eins: `i: p.i`.
Minispiel: `z.punkte` ist das Ergebnis, `st.rules.rekord` der bisherige Rekord, die Uhr läuft in `z`. Eigene Bälle in `z` (`ohneBall`):
`touchesBall({ x, y, r }, p)` prüft Kopf und Schuh, `touchesShoe` nur den Schuh, `p.lgS === 1` heißt, der Schuh schwingt gerade; der Kopf schaut immer zu `st.b`,
dort den Ort des wichtigsten Balls eintragen. Serie: `st.rules.serie` = `{ n, a, b }` (Spiele, Siege Gastgeber und Gast vor diesem Spiel).
**Weitere Teile in `bild.js`** (`s.z` = Zustand aus `mechanik.js`, auch in der Wiederholung, fehlt im Vorschaubild; `s.fein` = hohe Grafik;
`s.k` = Sekunden seit Beginn des Auftritts, sonst `undefined`; `s.oben` = Unterkante der Anzeige; `s.namen`):
- `hinten(c, s)` zwischen Toren und Spielern, `amSpieler(c, p, s)` nach jeder Figur, `amBall(c, b, s)`, `vorn(c, s)` vor Spielern und Ball;
  `ballHinten(c, b, s)` → `true` legt den Ball hinter die Spieler (großer Ball, damit er kein Gesicht verdeckt).
- `figur(c, p, s)` vor jeder Figur (Gezeichnetes liegt dahinter): dreht oder staucht sie mit dem Kontext; `true` = ersetzt sie ganz (Kopf, Schuh, Wirkungen).
  `tor(c, seite, s)` ebenso für ein Tor (`true`, solange es sich bewegt).
- `ball(c, b, s)` und `anzeige(c, s)` ersetzen Ball und Anzeigeleiste, wenn sie `true` liefern (`s.stauch` `{ ang, k }` oder `null`: Ball
  entlang `ang` um `k` gedehnt; `s.abzeichen(i, y, max)` zeichnet die Power-ups einer Seite); `uhr(s)` → Text der Zeile unter dem Spielstand.
  Ein hoher Ball und sein Pfeil liegen von selbst über der Leiste, solange sie an der üblichen Stelle steht (`s.oben - 56`, bis 640 breit).
- `auftritt(c, s)` über allem; `auftrittLage(st, k)` → Kopie von `st`, in der die Figuren erst an ihren Platz kommen (bei „Weniger
  Bewegung“ `k = Infinity`). Die Karte mit Name und `desc` liegt dabei unten in der Mitte, dort bleibt das Bild ruhig.
- `spiegel(s)` → `true` zeichnet Tore, Spieler, Ball, Teilchen und Torexplosionen auf dem Kopf (y → 800 - y), auch `hinten`, `amSpieler`,
  `amBall` und `vorn`; Schrift bleibt lesbar, `mid` bleibt ungespiegelt, `s` enthält hier nur `st`, `view`, `z` (Vorbild `modi/kopfueber`).
- `ereignis(e, fx, s)` (`fx.burst("brocken", x, y, { n, cols, vy })`: Stücke in eigenen Farben); `fassung(st)` → Text: ändert er sich,
  wird `bg(b, R, st)` neu gemalt (Tageszeit, Strichlisten; `st` fehlt im Vorschaubild).
- `karte(c, w, h, o)` (nur Serie): Zwischenstand nach jedem Spiel, `o` = `{ t, siege: [Gastgeber, Gast], n, aus, sieger, letzter, tore, koepfe, namen, calm }`.
- `szenen: [{ name, stelle(st, W), w, bild, takte }]` zeigt eigene Momente im Labor, mit `w: { auftritt: true }` erst den Auftritt, mit
  `karte: { … }` statt des Spiels die Karte.

**Server:** ein Spiel wird nur gewertet, wenn es 15 bis 900 s dauert, höchstens 30 Tore je Seite hat, Tore ≤ Dauer/3 + 1, Supers ≤ Dauer/8 + 3,
Kopfballtore ≤ eigene Tore und ≤ Spielstand. Regeln so bauen, dass jedes ehrliche Spiel passt; `tests/sim/modi.test.mjs` prüft es mit Bots.
Die Dauer zählt ab dem Ende des Auftritts. **Statistik:** Ein Regelsatz erscheint als „cpu“, ein Boss als „career“, ein Minispiel als
„training“ (nur das erste je Aufruf, „Nochmal“ zählt nicht); ein eigenes Feld braucht eine Migration von `api.track`.
**Freunde-Serie:** Sie gehört zu zwei Personen, nicht zum Raum. Beide merken sich den Stand auf ihrem Gerät (`S.serien`), verbindlich
ist der des Gastgebers; der Gast darf nur ein Spiel nachtragen, das der Gastgeber angepfiffen und nicht mehr gewertet hat. Ein
Unentschieden (`golden: false`) zählt nicht. Ablauf: `js/app/modi.js`.

## Ton (`ton.js`)

Importiert nichts, Zeiten wie im Bild (Tor 1,6 s, Emote 2,2 s), im Labor anhören. Eine Funktion `(K, v) => …` oder `{ laut: dB, spiel(K, v) }`; `K.tone(wann, { type, f0, f1, glide, d, vol, pan })`,
`K.hiss(wann, { type, f0, f1, vol, d })`, `K.fm`, `K.osc(type, f0, f1, dauer, vol, wann)`, `K.noise(dauer, vol, type, freq, q, wann, f1)`.
Kopf: `{ super, treffer, meister }`. Arena: `{ "<bauteil>": … }`. Spielmodus: der Klang jedes `k`,
dazu `<id>-auftritt`, Serie `<id>-karte` und `<id>-sieg`. Umgebung (`toene`): `{ laut, publikum: 0 bis 1, dauer: Sekunden, takt(K, n) }`.

## Freigeben (nur, wer ausliefert)

Jeder Inhalt einzeln, in beliebiger Auswahl und Reihenfolge:

```sh
npm run inhalte -- aktiv baelle donut igel     # eine Art, eine oder mehrere ids; eine Arena nimmt ihren Umgebungston mit, ein Meister-Tor seinen Kopf
npm run inhalte -- vorschau && npm run seo     # nur bei Köpfen und Arenen: Bilder und Text der Infoseiten
npm run inhalte -- vorrat baelle igel          # wieder zurück (nach dem Ausliefern: siehe unten)
```

Damit stehen sie im Spiel und in `supabase/catalog.sql`. Prüfen: `npm test && npm run build:site && npm run build:extension`; gebaut sind die
Inhalte zu einer Datei gebündelt, darum gehört der Bau dazu. Ausliefern in dieser Reihenfolge: Migrationen, Katalog (`supabase/ops/deploy.sh`
macht beides), dann die Seite, sonst lehnt der Server den Kauf ab. Die Migration `…_stock_night2.sql` legt die Inhalte vom Dezember 2026
gesperrt an (`active = false`); erst der Katalog schaltet die freigegebenen frei, alles andere bleibt gesperrt.
**Schon Ausgeliefertes zurücknehmen** geht bei Bällen: `vorrat`, dann zuerst den Katalog einspielen (setzt `active = false`), danach die Seite. Vorher
nachsehen, dass kein Saison-Pass (`game.seasons.pass`) und kein Erfolg darauf verweist und wer ihn besitzt: Der Besitz bleibt auf dem Server
stehen, im Spiel ist der Ball weg und Ausgerüstetes wird zum klassischen Ball. `VERSION` bleibt, Bälle sind reine Optik.
`VERSION` (`js/app/state.js`) steigt, wenn die letzte schon ausgeliefert ist: Beide Seiten eines Online-Spiels brauchen dieselben Inhalte.
Ohne Katalog kommen `modi` (Regelsätze, Minispiele, Serie gleich da; ein Boss übernimmt sein Karriere-Spiel) und `toene` aus.
Ein Rahmen mit `src: "pass"` ist erst zu bekommen, wenn er in einer Saison-Stufe steht (`game.season_frames`, eigene Migration;
neue Stufen nur anhängen, denn Abgeholtes zählt nach der Nummer der Stufe).

## Fertig, wenn

beide Vertrags-Tests und `npm test` grün sind, kein Text mehr „VORLAGE“ sagt, die Bilder in allen drei Größen lesbar sind und auf beiden
Seiten des Felds gleich gut aussehen, die Bildzeit passt und die Balance stimmt: Kopf 45 bis 55 % Siege, Super gegen Torwart höchstens
15 Punkte neben dem Mittel; Arena je Layout Tore und Kontakte höchstens 25 % neben dem Stadion, Tore links 45 bis 55 % (ab 12 Runden).
