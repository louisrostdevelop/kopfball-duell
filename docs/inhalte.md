# Inhalte bauen

Jeder Inhalt ist ein Ordner `js/inhalte/<art>/<id>/`. Mehr musst du nicht anfassen: Listen, Übersetzungen, `sw.js`,
`index.html` und `supabase/catalog.sql` entstehen daraus.

```sh
npm run inhalte -- neu koepfe drachenflieger   # lauffähiges Beispiel zum Umbauen, auf Vorrat
npm run inhalte                                # nach jeder Änderung an daten.js, texte.js oder neuen Dateien
npm run labor                                  # ansehen und spielen: http://localhost:8765/tools/labor/
KD_INHALT=koepfe/drachenflieger node --test tests/sim/inhalte.test.mjs    # Vertrag: Physik, Rollback, Texte
KD_INHALT=koepfe/drachenflieger node --test tests/e2e/inhalte.test.mjs    # Vertrag: Zeichnung, Blitze, Bildzeit
npm run labor -- bilder koepfe/drachenflieger bilder/drachenflieger       # Einzelbilder 1280x720 und 844x390, Film, Bogen
npm run labor -- messen koepfe/drachenflieger  # Bildzeit im Verhältnis zu vorhandenen (Ziel: höchstens 1,2)
```

`neu` legt für jede Art ein **vollständiges Beispiel** an (Quelle: `tools/inhalte/vorlagen/<art>/`): umbauen statt bei null
anfangen. Echte Vorbilder stehen daneben, z. B. `koepfe/oma`, `arenen/zug`, `tore/ente`.

**Regeln für alle.** `id` = Ordnername (a-z, 0-9, Bindestrich) und bleibt für immer. `status: "vorrat"` heißt: im Labor und in
der Testfassung (`/?inhalte=alle` lokal, `npm run build:site -- --test`) voll spielbar, auf der normalen Seite unsichtbar.
Freigeben: `npm run inhalte -- aktiv <art> <id>`. `daten.js` und `texte.js` enthalten nur Werte. Jede Datei hat genau ein
`export default`. Eigene Tests: `<name>.test.mjs` im selben Ordner. Beim Zusammenführen zweier Zweige nur `npm run inhalte`
laufen lassen, die Dateien in `_erzeugt/` nie von Hand lösen. Nicht anfassen: `VERSION`, Katalog, Migrationen, andere Inhalte.

| Art | Dateien | Pflicht in `daten.js` (dazu `id`, `status`) |
|---|---|---|
| `arenen` | daten, texte, bild, (mechanik, ton) | `price rarity g bounce grip roll spd maxB ballDrag farben himmel ton layouts` (genau 3) |
| `koepfe` | daten, texte, bild, mechanik, (ton) | `name price rarity skin hair acc spd jmp pow superCol jubel torfx` |
| `tore` | daten, texte, bild, (ton) | `rarity col ic` |
| `schuhe` / `baelle` | daten, texte, bild | `rarity col` / `rarity` |
| `rahmen` | daten, texte, (bild) | `rarity src col`; ohne `bild.js`: `style: "<id>"` nimmt die Zeichnung eines anderen |
| `emotes` / `emojis` | daten, texte, bild, (ton) / nur daten | `rarity col ic label` / `rarity col glyph` |
| `modi` | daten, texte, bild, (mechanik, ton) | `typ g bounce grip roll spd maxB ballDrag farben c1 c2 regeln`, siehe „Spielmodi“ |
| `toene` | daten, ton | keine; eine Arena wählt sie mit `ton: "<id>"` |

`rarity`: basis, selten, episch, legend. Kopfwerte `spd + jmp + pow` zusammen 3,0 bis 3,25.

**`texte.js`**: `{ de, en, es, pt, uk, ru }`, jede Sprache mit denselben Schlüsseln. Überall `name`; Arena dazu `desc` und
`"layout.0.name"`, `"layout.0.desc"` bis 2; Kopf `"super.name"`, `"super.desc"`, bei `wirkung` `"super.treffer"` (kurzes Wort am
Getroffenen) und `name` nur, wenn er je Sprache anders heißt.

## Mechanik (`mechanik.js`): Köpfe und Arenen

Beide Geräte eines Online-Spiels rechnen dasselbe und spulen bei Bedarf zurück. Deshalb gilt:
- Nur aus `../../werkzeug.js` importieren und nur in Funktionen benutzen (nicht beim Laden). Kein `Math.random`, `Math.sin`, `**`,
  keine Uhr: `rnd(st)`, `dsin`, `dhypot`, Zeit ist `st.el`. Keine Variablen im Modul, die sich ändern: alles steht im Spielstand.
- Spiegelbildlich für beide Seiten (Richtung aus `p.i` oder `b.fxO`: 0 schießt nach rechts, 1 nach links).
- Meldungen an Ton und Bild: `ev(st, { t: "obs", x, y, v, k: "<bauteil>" })`, `{ t: "launch", x, y }`.

**Super eines Kopfs**, `super: { … }`: `start(st, p, b, ziel)` setzt den Ball in Bewegung. `flug(st, b, dt, ziel)` läuft jeden
Schritt, `true` beendet ihn (nach spätestens 3 s). `b.fxT` ist die Zeit seit dem Schuss; eigene Merker: `b.fxP` (Phase), `fxK`,
`fxBX`, `fxBY`, `fxDX`, `fxDY`, `fxTX`, `fxTY`. Freiwillig: `schwerkraft` (Zahl oder `b => Zahl`, sonst 0),
`wirkung: { dauer, tempo, sprung, umkehr }` für den, der abwehrt (höchstens 2 s; `sprung: 0` = kann nicht springen),
`preis(st, p, b, away)` für einen eigenen Stoß, `beruehrt(st, p, b, sicher)` → `true` = fliegt nach der Berührung weiter,
`boden(st, b)` → `true` = übersteht den Boden, `abprall` (Faktor am Boden), `haelt: ["wand", "latte", "torwand", "hindernis"]`,
`ende(st, b)`. Der Bot rechnet `flug`, `schwerkraft`, `boden` und `ende` voraus: dort nur `b` ändern, `st.p` fehlt.

**Eigenes in der Arena oder am Kopf** (Haken, alle freiwillig; `i` = Seite des Kopfs, bei Arenen −1):
`zustand(st, i)` liefert ein Objekt `z`, das im Spielstand mitreist, dazu Pflicht `grenzen`: `{ zeit: [0, 5], an: true, dinge: { liste: 4, von: { x: [0, 3000] } } }`
(alles andere lehnt die Prüfung einer Korrektur ab). `bleibt: true` behält `z` über den Anstoß. `schritt(st, z, dt, i)` je Schritt im
laufenden Spiel. `spieler(st, z, p, dt, i)` nach jeder Bewegung. `ball(st, z, b, dt, i)` wirkt auf den Ball, läuft auch in der
Vorausrechnung: nur `b` ändern, `z` nur lesen. `bot(st, z, p, x, i)` → `{ x, spring }` rät dem Computer ein anderes Ziel oder einen Sprung.

**Bauteile.** `layouts` benutzt die gemeinsamen Bauteile (`plat bump ramp geyser bubbles wind jelly pend portal`, beschrieben in
`js/content/layouts.js`, spiegeln sich bei `dx > 0` selbst) oder eigene: `hindernisse: { "<id>-kissen": { start(st, o), takt(st, o), ball(st, b, o, dt), spieler(st, p, o, dt, rest), grenzen } }`.
Alle Angaben aus `layouts` stehen auf `o`, die Lage ist `o.x`, `o.y`; Veränderliches nur in `o.z`.

## Zeichnung (`bild.js`)

Importiert nur aus `../../zeichnen.js` (dort steht alles mit Kommentar): `shape(c, pfad, füllung, kontur, breite)` mit `box`, `ell`,
`poly`, `star`; `lin`, `glow`; `layer(name, x0, y0, x1, y1, malen)` + `blit` für alles, was sich nicht jedes Bild ändert (Namen mit der id
beginnen); `rng(zahl)` statt `Math.random`. Feld: `W` breit (ändert sich, nie beim Laden ausrechnen), Boden bei `G` = 640.
Nichts blitzt öfter als 3-mal je Sekunde; bei `s.calm` („Weniger Bewegung“) stehen große Bewegungen still.

- **Arena** `kit => ({ bg(b, R), mid(c, s), lite(c, s), obs(c, o, q, t, el, s), air(c, s) })`, nur `bg` ist Pflicht. `kit` = `{ pitch,
  fieldLines, front, srand, FT }` (Mähstreifen, Linien, vordere Kante, fester Zufall, hintere Feldkante). `bg`: einmal gemalt, `R` = sichtbarer
  Bereich. `mid`: Leben dahinter je Bild, zusätzlich einmal ruhend für niedrige Grafik und Vorschau (dann `s.still`, `s.st` kann `null`
  sein). `lite`: je Bild bei niedriger Grafik, sparsam. `obs`: `true` = gezeichnet, sonst malt das Spiel das Bauteil in `farben`; eigene
  Bauteile und `wind` haben keine Standardzeichnung (Wind zeigt `mid`, Vorbild `arenen/zug`). `air`: Teilchen vor den Spielern.
  `s.goalT`, `s.goalI`: Sekunden seit dem Tor und wer traf; `s.el` Spielzeit, `s.top` Unterkante der Anzeige.
- **Kopf** `{ kopf: { back, face, front }, spur(c, o), dazu(c, b, t, o), kleid(c, r, b, t), wirkung(c, p, r, t) }`. `back` und
  `front(c, d, x, y, r, dir, lw, o)`: `d` = daten.js, `dir` ±1, `lw` Kontur, `o` = `{ look, mood, blink, effort, frozen, t }` (`t` kann
  fehlen). `face`: `{ eye: std|side|dot|socket|shades|slim, brow: std|heavy|dots|flat|none, eyeS, eyeGap, eyeY, lid, under, mouth }`.
  `spur` hinter dem Ball (`o.B` Bahn, `o.an` läuft noch, `o.dir`, `o.hi`), `dazu` direkt am Ball (Fadenkreuz, Warnung), `kleid`
  Kostüm um (0, 0), `wirkung` am Getroffenen. Kein `Math.random`: die Wiederholung zeigt dasselbe.
- **Tor** `{ dur: 1.6, hoch, still, ball, react, start(s, a), back(c, s, a), front(c, s, a), screen(c, s, a) }`: kleine Szene mit Pointe, nach
  1,6 s beginnt die Wiederholung. `s`: `x y` Tor, `dir` ins Feld, `i` Schütze, `col`, `t`, `gr` Größe, `ch` und `gegner`; Eigenes darf an `s`.
  `a`: `P(teilchen)`, `n(anzahl)`, `shake`, `flash`, `calm`. `hoch` = Höhe der Zeichnung (passt sich unter das Text-Band ein), `ball: true` =
  Szene zeichnet den Ball selbst, `react: { opp: "russ" }`. `feld(c, s, fn)` legt 0,0 an den Fuß der Torlinie, x ins Feld.
- **Schuh** `{ outline(s) => [() => pfad, …], draw(s, t, lw) }`: Schuhradius 1, Spitze bei +x, Sohle unten 0,85. `s.c` ist der Kontext,
  fertige Formen: `s.low()`, `s.high()`, `s.boot()`, `s.sole(oben, unten)`, `s.studs(y, [x, …], h)`. `t` fehlt im Standbild.
- **Ball** `{ draw(c, r, s), trail(c, pts, r, t), shade, wobble, glass, path, under, over }` um (0, 0); `s` = `{ t, a, vx, vy, hit }`.
  Durchsichtiges als `c.globalAlpha = ballDeckkraft * wert`, danach zurück auf `ballDeckkraft`.
- **Rahmen** `(c, f, x, y, r, t, lw, ebene) => …`: `ebene` "back" hinter, "front" vor dem Kopf, `r` Radius des Avatars.
- **Emote** `(c, p, r, k, e, t) => ({ dx, dy, rot, sc, dir, mood, feet, back(c), face(c), front(c) })`: `k` Sekunden seit Beginn (bis 2,2),
  `e` ein- und ausgeblendet 0 bis 1, alle Felder freiwillig.

## Spielmodi (`modi`): Regelsätze, Minispiele, Bosse, Serie

Ein Modus ist eine eigene Bühne mit Regeln: gleiche Dateien, Haken und Zeichnung wie eine Arena (ohne `layouts`), aber nie als
Arena wählbar. `typ`: `regeln` (Schnelles Spiel, Zu zweit, mit Freunden; je Woche steht ein anderer vorn), `mini` (Training, eigener
Rekord, keine Münzen), `boss` (übernimmt das Karriere-Spiel `stufe: "regional.4"`; Kopf und Stärke bleiben, weil der Server sie
prüft), `serie` (Bühne für „Bis 5 Siege“). `regeln`: Abweichungen von `DEFAULT_RULES` (js/core/sim/rules.js), `len` = Sekunden oder "w5".

**Weitere Felder in `daten.js`** (freiwillig): `golden: false`; `decke` (Oberkante für den Ball, sonst -260); `ohneTore`, `ohneBall`;
`jubel` (Mindestdauer des Torjubels in Sekunden, bevor man ihn überspringen kann); `auftritt` (Sekunden vor dem Anpfiff, Boss);
`ohnePu: ["wall", …]` (diese Power-ups kommen nie).
**Weitere Haken in `mechanik.js`:** `vorher(st, z, dt)` ganz am Anfang jedes Schritts, in jeder Phase; `beruehrt(st, z, p, b, neu)` nach
jeder Ballberührung (`b.ltk`: head, kick, …; `neu`: kein Nachschritt derselben Berührung); `groesse(st, z)` Faktor für den Ball;
`schluss(st, z)` → `true` = nach diesem Torjubel ist Schluss. Dazu `endFx(st)` (Super beenden, z. B. am eigenen
Hindernis; vorher `fxHaelt(b, "torwand")` fragen), `abpfiff(st)`, `parke(p)` (zweite Figur aus dem Weg, in `spieler`),
`fireSuper(st, p, charById(p.ch).super)`. Ereignis `ev(st, { t: "modus", k: "<id>-knall", v, x, y })` spielt den Klang `k` und ruft `ereignis`.
Minispiel: `z.punkte` ist das Ergebnis, `st.rules.rekord` der bisherige Rekord, die Uhr läuft in `z`.
**Weitere Teile in `bild.js`:** `hinten(c, s)` nach der Rückseite der Tore, vor Spielern und Ball; `uhr(s)` → Text der Zeile unter dem
Spielstand (z. B. eigene Uhr); `amSpieler(c, p, s)`, `amBall(c, b, s)`, `vorn(c, s)` vor Spielern und Ball; `ball(c, b, s)` und `anzeige(c, s)`
ersetzen Ball bzw. Anzeigeleiste, wenn sie `true` liefern (`s.oben` = Unterkante der Leiste); `auftritt(c, s)` mit `s.k` Sekunden;
`spiegel(s)` → `true` zeichnet Tore, Spieler und Ball auf dem Kopf (y → 800 - y); `ereignis(e, fx, s)`; `karte(c, w, h, o)` (nur Serie).
`s.z` ist der Zustand aus `mechanik.js`, auch in der Wiederholung, und fehlt im Vorschaubild. `s.fein` = hohe Grafik.
`szenen: [{ name, stelle(st, W), w, bild, takte }]` zeigt eigene Momente im Labor. `amSpieler` kommt nach dem Kopf, der Körper bleibt, wie er ist.
**Server:** ein Spiel wird nur gewertet, wenn es 15 bis 900 s dauert, höchstens 30 Tore je Seite hat, Tore ≤ Dauer/3 + 1, Supers ≤ Dauer/8 + 3.
Regeln so bauen, dass jedes ehrliche Spiel passt; `tests/sim/modi.test.mjs` prüft es mit Bots.

## Ton (`ton.js`)

Importiert nichts. Eine Funktion `(K, v) => …` oder `{ laut: dB, spiel(K, v) }`; `K.tone(wann, { type, f0, f1, glide, d, vol, pan })`,
`K.hiss(wann, { type, f0, f1, vol, d })`, `K.fm`, `K.osc(type, f0, f1, dauer, vol, wann)`, `K.noise(dauer, vol, type, freq, q, wann, f1)`.
Kopf: `{ super, treffer, meister }`. Arena: `{ "<bauteil>": … }`. Umgebung (`toene`): `{ publikum: 0 bis 1, dauer: Sekunden, takt(K, n) }`.

## Fertig, wenn

beide Vertrags-Tests grün sind, `npm run lint` durchläuft, die Bilder in 1280x720 und 568x320 lesbar sind, die Balance passt
(`npm run labor -- balance koepfe/<id>`: Siegquote 45 bis 55 %, Super trifft wie andere) und alles auf beiden Seiten des Felds gleich gut aussieht.
