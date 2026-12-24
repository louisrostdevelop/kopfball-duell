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
Freigeben: `npm run inhalte -- aktiv <art> <id>` (vergibt `platz`, nie selbst eintragen; `nr` haben nur alte Inhalte); danach
bringt, wer ausliefert, Katalog und `VERSION` nach. `daten.js` und `texte.js` enthalten nur Werte. Jede Datei hat genau ein
`export default`, hinter allen Konstanten. Eigene Tests: `<name>.test.mjs` im selben Ordner. Nach dem Zusammenführen zweier Zweige `npm run inhalte`
laufen lassen (vorher ist der Lint rot), die Dateien in `_erzeugt/` nie von Hand lösen. Nicht anfassen: `VERSION`, Katalog, Migrationen, andere Inhalte.

| Art | Dateien | Pflicht in `daten.js` (dazu `id`, `status`) |
|---|---|---|
| `arenen` | daten, texte, bild, (mechanik, ton, wetter) | `price rarity g bounce grip roll spd maxB ballDrag farben layouts` (genau 3); freiwillig `himmel` (`aussen innen weltraum`), `ton`, `vDrag`, `stoff` (woraus Tor, Netz, Boden und Schatten sind, Felder in `js/ui/render/arena-stoff.js`; ohne: weißes Tor, heller Staub) |
| `koepfe` | daten, texte, bild, mechanik, (ton) | `name price rarity skin hair acc spd jmp pow superCol jubel torfx` |
| `tore` | daten, texte, bild, (ton) | `rarity col ic` |
| `schuhe` / `baelle` | daten, texte, bild | `rarity col` / `rarity` |
| `rahmen` | daten, texte, (bild) | `rarity src col`; ohne `bild.js`: `style: "<id>"` nimmt die Zeichnung eines anderen. `src`: `pass` (dazu in eine Saison-Stufe), `league`, `ach` |
| `emotes` / `emojis` | daten, texte, bild, (ton) / daten, (texte, bild) | `rarity col ic`, freiwillig `label still` / `rarity col glyph`; gezeichnet (wie die Vorlage): dazu `gezeichnet: true`, bild, texte |
| `toene` | daten, ton | keine; eine Arena wählt sie mit `ton: "<id>"` |

`rarity`: basis, selten, episch, legend. Kopfwerte `spd + jmp + pow` zusammen 3,0 bis 3,25. Zeigt ein Inhalt etwas erst nach
Sekunden, trage `labor: [{ name: "flut", nach: 10, layout: 0 }]` ein: nur Szenen im Labor werden geprüft.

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
`wirkung: { dauer, tempo, sprung, umkehr }` für den, der abwehrt (höchstens 2 s; `tempo` und `sprung` sind Faktoren, `sprung: 0` = gar nicht),
`preis(st, p, b, away)` für einen eigenen Stoß, `beruehrt(st, p, b, sicher)` → `true` = fliegt nach der Berührung weiter,
`boden(st, b)` → `true` = übersteht den Boden, `abprall` (Faktor am Boden), `haelt: ["wand", "latte", "torwand", "hindernis"]`,
`groesse` (Ball so viel größer), `verdeckt(b)` → `true` = der Bot kann den Einschlag nicht ahnen, `ende(st, b)`. Ohne `haelt` beendet jede
Berührung den Super, durch Hindernisse fliegt er hindurch. Der Bot rechnet `flug`, `schwerkraft`, `boden` und `ende` voraus: dort nur `b` ändern, `st.p` fehlt.

**Eigenes in der Arena oder am Kopf** (Haken, alle freiwillig; `i` = Seite des Kopfs, bei Arenen −1):
`zustand(st, i)` liefert ein Objekt `z`, das im Spielstand mitreist, dazu Pflicht `grenzen`: `{ zeit: [0, 5], an: true, dinge: { liste: 4, von: { x: [0, 3000] } } }`
(alles andere lehnt die Prüfung einer Korrektur ab). `bleibt: true` behält `z` über den Anstoß. `schritt(st, z, dt, i)` je Schritt im
laufenden Spiel. `spieler(st, z, p, dt, i)` nach jeder Bewegung. `ball(st, z, b, dt, i)` wirkt auf den Ball, läuft auch in der
Vorausrechnung: nur `b` ändern, `z` nur lesen, `if (b.fx || b.stick) return` lässt Supers und den gehaltenen Ball in Ruhe. `bot(st, z, p, x, i)` → `{ x, spring }` rät dem Computer ein anderes Ziel oder einen Sprung.
Reihenfolge je Schritt: `takt` der Bauteile (auch bei Anstoß und Jubel), Spieler, `schritt`, dann `ball` bis zu 4-mal mit kleinerem `dt`.

**Bauteile.** `layouts` benutzt die gemeinsamen Bauteile (`plat bump ramp geyser bubbles wind jelly pend portal vent tramp wheel`, beschrieben in
`js/content/layouts.js`, spiegeln sich bei `dx > 0` selbst) oder eigene: `hindernisse: { "<id>-kissen": { start(st, o), takt(st, o), ball(st, b, o, dt), spieler(st, p, o, dt, rest), grenzen } }`.
Alle Angaben aus `layouts` stehen auf `o`, die Lage ist `o.x`, `o.y`; Veränderliches nur in `o.z` (bleibt über den Anstoß). Der Name beginnt mit der id.
Einen Treffer merkt sich `takt` am Abstand, denn `ball` darf `o.z` nicht ändern. Nach `ev` mit `k` = Name leuchtet es auf (`treffer(o, t)` in `obs`).
Regeln: nichts über y 230, Torraum (`dx` über 520), Anstoßpunkt und Startplätze (`dx` um 330) frei von Blöcken.

## Zeichnung (`bild.js`)

Importiert nur aus `../../zeichnen.js` (Übersicht; Parameter stehen in `js/ui/render/layers.js` und `<art>-werkzeug.js` daneben): `shape(c, pfad, füllung, kontur, breite)` mit `box`, `ell`,
`poly`, `star`; `lin`, `glow`; `layer(name, x0, y0, x1, y1, malen)` + `blit` für alles, was sich nicht jedes Bild ändert (Namen mit der id
beginnen); `rng(zahl)` statt `Math.random`. Feld: `W` breit (ändert sich, nie beim Laden ausrechnen), Boden bei `G` = 640.
Nichts blitzt öfter als 3-mal je Sekunde; bei `s.calm` („Weniger Bewegung“) stehen große Bewegungen still.

- **Arena** `kit => ({ bg(b, R), mid(c, s), lite(c, s), obs(c, o, q, t, el, s), air(c, s) })`, nur `bg` ist Pflicht. `kit` = `{ pitch,
  fieldLines, front, srand, FT }` (Mähstreifen, Linien, vordere Kante, fester Zufall, hintere Feldkante). `bg`: einmal gemalt, `R` = sichtbarer
  Bereich. `mid`: Leben dahinter je Bild, zusätzlich einmal ruhend für niedrige Grafik und Vorschau (dann `s.still`, `s.st` kann `null`
  sein). `lite`: je Bild bei niedriger Grafik, sparsam. `obs`: `true` = gezeichnet, sonst malt das Spiel das Bauteil in `farben`; eigene
  Bauteile immer selbst zeichnen, Wind zeigt `mid` (Vorbild `arenen/zug`). `air`: Teilchen vor den Spielern.
  `s.goalT`, `s.goalI`: Sekunden seit dem Tor und wer traf; `s.el` Spielzeit, `s.top` Unterkante der Anzeige.
  Feste Lage in `bg`, `mid`, `lite`: `oben` (Bildkante) und `tafel` (Anzeige) stehen auf `R` und `s`, in Vorschaubildern fehlen sie.
  `s.z` dein Zustand (fehlt in Vorschaubildern: `s.z?.uhr ?? 0`). Aus `s.z` und `s.el` zeichnen, dann stimmt auch die Wiederholung.
- **Wetter einer Arena** (`wetter.js`, freiwillig): `{ <name>: { himmel, ton, grund, karte, ohne, zwischen, boden, mal } }`, Felder beschrieben
  oben in `js/ui/render/wetter.js`, Bausteine `wetter…` aus `zeichnen.js` (Vorbild `arenen/strand`). Nur Aussehen, je Spiel ausgelost; fehlt die
  Datei, bleibt es bei `bild.js`. Den Himmel tauscht es nur, wenn `bg` ihn abgibt: `if (R.himmel) R.himmel(b, R); else { … }`.
- **Kopf** `{ kopf: { back, face, front }, spur(c, o), dazu(c, b, t, o), kleid(c, r, b, t), wirkung(c, p, r, t) }`. `back` und
  `front(c, d, x, y, r, dir, lw, o)`: `d` = daten.js, `dir` ±1, `lw` Kontur, `o` = `{ look, mood, blink, effort, frozen, t }` (`t` kann
  fehlen, `mood` ist hier immer `"" happy sad angry`). `face`: `{ eye: std|side|dot|socket|shades|slim, brow: std|heavy|dots|flat|none, eyeS, eyeGap, eyeY, lid, under, mouth }`.
  Blinzeln, Blick, Mitfiebern und die Reaktionen auf Pfosten, Tor und Super macht jedes Gesicht von selbst mit. Freiwillig: `browAb` (Brauen erst ab
  dieser Neigung), `mienen: { ruhe: { oben: 0.15 }, jubel: { z: 1 } }` ändert einzelne Werte je Miene (Namen und Werte: `js/ui/render/mienen.js`).
  Eigener `mouth`: `mouthStd(c, P.fx, y + r * 0.42, r, dir, lw, P.M, 1)` mit `P.M` geht weich über, mit `P.mood` springt er zwischen den vier Stimmungen.
  Feiner geht es mit dem **neuen Bauplan** `kopf: { form, augen, braue, mund, mienen, vorn(K), … }` (Vorbild `koepfe/kalle`, Beschreibung bei `drawKopf` in
  `js/ui/render/gesicht.js`): Umriss als SVG-Pfad in Kopfradien, `hinten` und `vorn` stehen still und werden nur einmal gezeichnet, Bewegtes gehört in `bewegt`.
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
  Durchsichtiges als `c.globalAlpha = ballDeckkraft * wert`, danach zurück auf `ballDeckkraft`.
- **Rahmen** `(c, f, x, y, r, t, lw, ebene) => …`: `ebene` "back" hinter, "front" vor dem Kopf, `r` Radius des Avatars.
- **Emoji** `(c, r, t) => …`: Gesicht um (0, 0), alles innerhalb von `r`; `t` Sekunden seit dem Senden, fehlt im Standbild.
  Ohne Zeichnung (nur das Schriftzeichen `glyph`): `gezeichnet`, `bild.js` und `texte.js` weglassen.
- **Emote** `(c, p, r, k, e, t, schuh) => ({ dx, dy, rot, sc, sx, sy, dir, mood, blink, leer, weg, feet, back(c), face(c), front(c) })`: `k` Sekunden seit Beginn (bis 2,2),
  `e` ein- und ausgeblendet 0 bis 1, alle Felder freiwillig. `mood`: `happy sad angry` oder eine Miene aus `mienen.js`, `leer`: Kopf ohne Augen und Mund, wenn `face` eigene malt, `feet`: der Schuh geht mit `dy` mit, `weg`: das Emote zeichnet Kopf (`drawHead` mit `p.ch`)
  und Schuh (`schuh(c, x, y, r, dir, rot)`) selbst; bei Schuss, Sprung und Grätsche zeigt das Spiel wieder die echte Figur. Kopfmitte `p.x`, `p.y`;
  vorn über dem Kopf sitzt die Blase mit `label` (wird nicht übersetzt: kurz und überall verständlich), ohne `label` keine Blase.
  `still` in `daten.js`: Sekunde, bei der das Bild unter „Weniger Bewegung“ steht; nötig, sobald etwas springt, fliegt oder sich dreht. Dieses Bild zeigt auch die Karte in Ausrüstung und Shop.

## Ton (`ton.js`)

Importiert nichts, Zeiten wie im Bild (Tor 1,6 s, Emote 2,2 s), im Labor anhören. Eine Funktion `(K, v) => …` oder `{ laut: dB, spiel(K, v) }`; `K.tone(wann, { type, f0, f1, glide, d, vol, pan })`,
`K.hiss(wann, { type, f0, f1, vol, d })`, `K.fm`, `K.osc(type, f0, f1, dauer, vol, wann)`, `K.noise(dauer, vol, type, freq, q, wann, f1)`.
Kopf: `{ super, treffer, meister }`. Arena: `{ "<bauteil>": … }`. Umgebung (`toene`): `{ laut, publikum: 0 bis 1, dauer: Sekunden, takt(K, n) }`.

## Fertig, wenn

beide Vertrags-Tests und `npm test` grün sind, kein Text mehr „VORLAGE“ sagt, die Bilder in allen drei Größen lesbar sind und auf beiden
Seiten des Felds gleich gut aussehen, die Bildzeit passt und die Balance stimmt: Kopf 45 bis 55 % Siege, Super gegen Torwart höchstens
15 Punkte neben dem Mittel; Arena je Layout Tore und Kontakte höchstens 25 % neben dem Stadion, Tore links 45 bis 55 % (ab 12 Runden).
