# Zwölf witzige Toranimationen für Headstars (Kopfball 1 gegen 1, Spieler sind Kinder und Jugendliche, meist am Handy quer)

**Ziel:** Man lacht. Ein Gag, der in einer Sekunde ohne Text verstanden und weitererzählt wird; starke Silhouette, eigene Farben, Details, die reagieren. Durchschnitt wird verworfen. Der Gegner wird geneckt, nie gedemütigt. Nichts Gewalttätiges, Gruseliges, keine Marken, echten Personen, Memes mit Rechten; niemand wird wegen Herkunft, Aussehen, Alter, Geschlecht oder Religion zum Witz. Nichts blitzt schneller als 3-mal je Sekunde.

**Stil:** wie `js/ui/render/goalfx-neu.js` (Drache, Achterbahn, Katze, UFO, Ente …; vorher lesen): dunkle Kontur (INK, 4–6), kräftige Flächen, Schattenfläche und Glanz, alles mit Canvas gezeichnet. Keine Emojis, keine Bilder, kein erklärender Text.

**Zeitplan (höchstens 1,6 s, dann beginnt die Wiederholung):**
- 0–0,35 Auftritt (das Tor-Blitzbild und die Kamera ziehen Aufmerksamkeit ab, hier nichts Wichtiges), 0,35–0,75 Aufbau, **0,75–1,35 die Pointe: groß, klar, gut lesbar gehalten**, danach Abgang bis 1,6.
- Übertriebene Comic-Bewegung: Ausholen, Überschwingen, Stauchen und Strecken, kurzer Halt auf der Pointe.

**Bühne:** Feld-Koordinaten über `feld(c, s, fn)`: 0,0 = Fuß der Torlinie des getroffenen Tors, x zeigt ins Feld (ca. 0 bis 1500), y nach oben negativ, Boden = 0. Beide Tore werden so gespiegelt; Schrift und Zahlen darin wieder zurückspiegeln. Das Tor-Band liegt im oberen Bilddrittel: `hoch` nennt die Höhe der Zeichnung (300–370), dann skaliert render.js sie über `s.gr` darunter. Nichts darf ins Band ragen. Bei der Kamera zu Beginn ist nur etwa x 0–900 sichtbar; die Pointe gehört nach x 150–1000.
- Spieler: s.pos (Welt-x beider), s.ch (Kopf des Schützen), s.gegner (Kopf des Gegners), s.col Teamfarbe des Schützen, s.i, s.t Zeit, s.dir. `drawHead(c, id, x, y, r, { dir, mood: "happy"|"sad"|"angry", look, t })` zeichnet jeden Kopf. Spieler sind Köpfe mit Schuhen, etwa 100 Einheiten breit.
- `back` liegt hinter, `front` vor den Spielern. `ball: true` versteckt den echten Ball, die Szene zeichnet ihn selbst (drawBall). Szenen ändern nie Spielstand.
- Reaktion am echten Gegnerkopf: `react: { opp: ["name", verzögerung] }` und `export const react = { name: (p, r, k, e) => ({ dx, rot, mood, face(ctx), front(ctx) }) }` (Vorbild: REACT in goalfx.js, Nutzung bei `REACT[` in render.js; p.x, p.y Kopfmitte, r Radius, k Zeit, e Ein-/Ausblendung).
- „Weniger Bewegung“: es steht das eine Bild bei t = `still`, das muss die Pointe allein erzählen. Zufall in back/front nur über rng/hn, nie je Bild neu.
- Teures (viele Pfade) als `layer(schlüssel, …)` + `blit`. Bildzeit bleibt bei der von Katze/UFO/Drache.

**Schon vorhanden, nicht wiederholen:** Drache, Achterbahn, Tresor, Schiri-Ente, Katze klaut Ball, Netz in Flammen, Choreo, Riesenwelle, Denkmal, UFO, Boxhandschuh, Berg, Lichtsäule. Andere bauen gleichzeitig: Vulkan, Krake, Rakete, Zirkuskanone, Eisberg, Feuerwerk, Dino, Tornado, Meteor, Phönix, Domino.

**Werkzeug** (im Ordner /home/user/tore-b-skizzen):
- Modul: `export default { dur: 1.6, still: 1, hoch: 335, react: …, start(s, a) {}, back(c, s, a) {}, front(c, s, a) {} }`, Hilfen aus `/skizzen/h.js` importieren (feld, welt, einmal, staub, mix, at, aus, rohr, auge, shape, ell, box, poly, layer, blit, inside, glow, shade, eo, back, smooth, rng, drawHead, drawBall, COL, INK, TAU …; lies die Datei, sie ist kurz).
- `node skizzen/bild.mjs <modul.js> <ausgabe.jpg>` macht eine Bildfolge aus dem echten Spiel; Optionen stehen im Kopf der Datei (`--gross 844x390`, `--seite 1`, `--ruhig`, `--niedrig`, `--koepfe`, `--pos`, `--zeiten`, `--video x.mp4`). Bilder danach mit Read selbst ansehen.
- Bildersatz für die Kritik: `bash skizzen/satz.sh <id>`.
- Nichts committen oder hochladen, nur eigene Dateien im genannten Ordner anlegen, keine verbundenen Dienste benutzen.

**Ausarbeitung (`final.js`):**
- Alles in einer Datei, sauberer Code wie im Repo: kurze deutsche Namen, Kommentar nur, wo der Grund unklar bliebe, kein toter Code, keine Reste. Zielgröße 8–14 KB.
- Muss mit jedem Kopf, an beiden Toren, bei jeder Stellung der Spieler (auch dicht am Tor oder beide weit weg), auf 568x320, niedriger Grafik und als Standbild wirken. Die Spieler verdecken die Pointe nicht; `frei()` sucht Platz. Liegt der Gag beim Gegner, folgt er dessen Welt-x (s.pos[1 - s.i]) und bleibt im Bild. Der echte Kopf des Gegners darf nicht sichtbar doppelt stehen.
- Sahne, Schaum, Flausch usw. nie so, dass es wie Schminke der Hautfarbe wirkt: Gesicht bleibt frei und erkennbar.
- Eigener Ton, passend zu den Bildzeiten: `export const ton = ({ osc, noise }) => { … }` mit den Signaturen aus js/adapters/audio/webaudio.js (`osc(type, f0, f1, dur, vol, t)`, `noise(dur, vol, type, freq, q, t, f1)`), 5–12 Aufrufe wie bei `case "gfx-katze"`, die Pointe ist hörbar.
- Bewegung lebt: Ausholen, Überschwingen, Nachfedern; auch während der gehaltenen Pointe bewegt sich etwas. Abgang ist selbst noch ein kleiner Gag.
