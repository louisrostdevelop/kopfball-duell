# Auftrag für alle Zeichner: Toranimationen „groß und spektakulär“
Headstars: Kopfball-Fußball 1 gegen 1 im Browser (Vanilla JS, Canvas 2D), Spieler sind Kinder und Jugendliche, meist am Handy quer. Nach einem Tor läuft 1,6 s eine gekaufte Toranimation, dann kommt die Wiederholung. Arbeitsordner: /home/user/wt/skizzen (gemeinsam mit anderen: nur eigene Dateien unter skizzen/<name>/ anfassen, kein git, kein npm, keine fremden Prozesse beenden).

**Anspruch:** umwerfend, ein Wow-Moment. EINE Idee, in einer Sekunde verstanden, die man weitererzählt; starke Silhouette, die groß ins Bild geht; eigene Farben; klare Pointe, meist mit Schütze, Gegner oder Ball; liebevolle Details. Aufbau: Ansage (bis 0,3 s etwas Großes im Bild), Steigerung, Pointe zwischen 0,8 und 1,15 s, die mindestens 0,25 s gut lesbar steht, sauberer Abgang bis 1,6 s. Durchschnitt wird verworfen.
**Stil:** wie skizzen/referenz.jpg (vorhandene Szenen: ansehen!): dunkle Kontur (INK), kräftige Flächen, 2 bis 3 Tonwerte je Form (Licht oben, Schatten unten), keine Verläufe als Ersatz für Zeichnung, keine Emojis, keine Schrift. Alles als Code gezeichnet.
**Grenzen:** keine echten Personen, Marken, Vereine, fremden Figuren. Nichts Gewalttätiges oder Gruseliges für Neunjährige, der Gegner wird geneckt, nicht gedemütigt. Nichts blitzt oder flackert öfter als 3-mal je Sekunde, keine Vollbild-Blitze. Vorhanden sind schon: Drache, Achterbahn, Tresor, Schiri-Ente, Katze, brennendes Netz, Fan-Choreo mit Banner, Riesenwelle, goldenes Denkmal, UFO, Berg mit Fahne.

## Form einer Szene (skizzen/<name>/<datei>.js)
```js
import { ENDE, feld, welt, frei, aus, at, einmal, staub, strich, rohr, shape, layer, blit, drawHead, drawBall, … } from "../kit.js";
export default {
  dur: ENDE, still: 1.0, hoch: 330, ball: true, react: { opp: ["russ", 0.8] },
  start(s, a) {}, back(c, s, a) {}, front(c, s, a) {},     // back: hinter den Spielern, front: vor allem
  ton({ osc, noise }) {},                                  // eigener Klang, Zeiten wie im Bild
};
```
Lies skizzen/kit.js und js/ui/render/layers.js ganz, und als Vorbild zwei Szenen aus js/ui/render/goalfx-neu.js (z. B. tresor, welle).
- `feld(c, s, fn)`: 0,0 = Fuß der Torlinie, x zeigt ins Feld, y nach oben negativ; spiegelt für das linke Tor. Das Tor reicht etwa von x -130 bis 0, Höhe etwa 200. Das Feld ist rund 1500 breit. `welt(s,x,y)` rechnet für Teilchen um.
- `hoch`: größte Höhe der Zeichnung. Die Maschine skaliert damit so, dass alles unter dem großen TOR-Band bleibt. Nichts Wichtiges höher zeichnen, das Band wird NIE überdeckt. Übliche Werte 300 bis 380; je größer hoch, desto kleiner alles andere.
- `s`: t Zeit, dur, dir, i Schütze (0/1), col Teamfarbe des Schützen, ch Kopf des Schützen, gegner Kopf des Gegners, skin Ball, X usw. frei nutzbar; `s.pos` Orte der Spieler. `frei(s, [x…], halbeBreite)` sucht einen Platz ohne Spieler.
- `a`: P(teilchen) (bei „Weniger Bewegung“ wirkungslos), n(k) Anzahl je Grafikstufe, shake(k), hi (hohe Grafik), calm („Weniger Bewegung“: es steht nur das Bild bei t = still, es muss allein die Pointe erzählen, nichts darf dann laufen).
- `ball: true`: die Szene zeichnet den Ball selbst (sonst liegt er im Netz). Spieler selbst kann man nicht bewegen; Reaktionen am Kopf: react opp/me mit russ, nass, grey, ko oder eigene (Feld `reaktionen: { name: (p, r, k, e) => ({ mood, rot, dx, face, front }) }`, siehe REACT in js/ui/render/goalfx.js).
- `ton`: osc(art, f0, f1, dauer, lautstärke, start), noise(dauer, lautstärke, filterart, frequenz, q, start, frequenzEnde), wie die gfx-Töne in js/adapters/audio/webaudio.js. Erkennbarer eigener Klang, der die Pointe trägt.
- Muss mit jedem Kopf, beiden Teamfarben (orange links, türkis rechts) und beiden Toren funktionieren. drawHead(c, ch, x, y, r, { dir: 1, mood: "happy"|"sad", look: 0, t: s.t }).
- Leistung: Unbewegtes in `layer("schlüssel", x0, y0, x1, y1, malen)` vorzeichnen und mit blit aufkopieren (Schlüssel eindeutig mit Szenenname, Teamfarbe und Kopf darin, falls davon abhängig; nichts Zeitabhängiges hinein). Keine shadowBlur, keine filter, wenige große Verläufe. Zustand nur in s, kein Date/performance.
- Kein Kleinkram: am Handy (844x390) muss man die Pointe erkennen.

## Ansehen
`node skizzen/schau.mjs skizzen/<name>/<datei>.js <ziel.jpg>` rechnet die Szene im echten Tor-Moment und legt 12 Zeitpunkte in einen Bogen (mit Read ansehen). Optionen stehen im Kopf der Datei: --seite 1 (linkes Tor), --groesse 844x390, --ruhe, --niedrig, --chars moai,chad, --pos 300,500 (Abstand Schütze, Gegner vom Tor), --zeiten 0.9,1.0 --spalten 1 --breite 1280 (Einzelbild groß), --mp4, --messen (Bildzeit-Verhältnis; Ziel höchstens 1,15). Bilder in den eigenen Ordner unter skizzen/<name>/ legen, höchstens 1 MB je Bild. Ein Lauf dauert Sekunden; vier Kerne werden geteilt, also höchstens ein Lauf gleichzeitig je Agent.
Der Rechner arbeitet mit 8 Agenten zugleich. Texte und Kommentare deutsch.
