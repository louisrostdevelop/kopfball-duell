# Skizzen: Stil und Vertrag

Headstars, Kopfball-Fußball für Kinder und Jugendliche, meist am Handy quer. Die Figur ist nur Kopf (Radius 46) und ein Schuh.

**Familie:** dunkle Kontur (#0a1230), weißer Sticker-Rand, 2 bis 4 kräftige Flächenfarben, Licht von oben links, ein Glanz, ein weicher
Schatten unten. Runde, freundliche Formen, ein liebevolles Detail, das reagiert. Eine Idee je Inhalt, in einer Sekunde verstanden.
Bei 40 px entscheidet nur Umriss und Hauptfarbe: erst Silhouette, dann Details. Feine Linien unter 0,03 Einheiten weglassen.
Vorbilder: js/ui/render/shoes.js, balls.js, frames.js, meme-heads.js (ansehen, Technik übernehmen).
**Verboten:** Marken, echte Personen, fremde Figuren, Memes mit Rechten, Gruseliges, Waffen, Text im Bild, Emoji-Schrift, fremde Bilder,
Blitzen über 3-mal je Sekunde, Math.random und Uhrzeit (alles nur aus t und den übergebenen Werten), shadowBlur und filter (langsam).

**Datei** `skizzen/<art>/<id>.js`: `export const varianten = [A, B, C]`, drei wirklich verschiedene Entwürfe (andere Silhouette, andere
Idee, nicht andere Farbe). Jede Variante trägt `idee` (kurzer Satz). Hilfen importieren aus `/js/ui/render/paint.js` (INK, TAU, shade,
circ, stroke). Eigene Hilfen in der Datei. Nichts ausserhalb der eigenen Dateien ändern.
- schuhe: `{ idee, outline(s), draw(s, t, lw), spur(c, pts, r, t) }` wie SHOE_SKINS in shoes.js: s.c = Canvas, Einheit r, Spitze nach +x,
  Boden bei etwa +0.85, Länge etwa -1.1 bis 1.9 (Kollision ist fest, höchstens 0,35 darüber hinaus, nach oben bis -1.6). outline liefert
  eine Liste von Pfad-Funktionen für den weißen Rand, lw = Kontur. spur: Fußpunkte am Boden, neueste zuerst, je { id, x, y, age, k, dir },
  id zählt je Bild (id % n wählt Punkte), age in s bis 0.55, k = Stärke 0..1, r = 18; klein, unter Kniehöhe, endet nach 0.5 s.
- baelle: `{ idee, draw(c, r, s), trail(c, pts, r, t), under?, over?, shade?, path? }` wie BALL_SKINS in balls.js: Mitte 0/0,
  s = { t, a, vx, vy, hit }, a = Drehwinkel (muss sichtbar drehen), hit = Sekunden seit dem letzten Treffer (kleiner Effekt bis 0.5 s, z. B. in
  over). Der runde Körper mit Radius r bleibt immer klar erkennbar, Zusätze höchstens 0.35 r darüber hinaus. pts wie balls.js (age bis 0.45).
- rahmen: `{ idee, draw(ctx, f, x, y, r, t, lw, layer) }` wie DRAW in frames.js: layer "back" hinter, "front" vor dem Kopf, r = Radius des
  Avatars, höchstens 1.55 r Gesamtradius. Gesicht (0.75 r um die Mitte) bleibt frei. t undefined = Standbild. Dezent bewegt.
- emotes: `{ idee, fx(c, p, r, k, e, t) }` wie EMOTE_FX in render.js, nur mit übergebenem c: p = { x, y, dir, i }, Kopfmitte p.x/p.y, Boden
  p.y + r; k = Zeit 0..2.2 s, e = weich ein/aus 0..1; Rückgabe { dx, dy, rot, sc, sx, sy, dir, mood ("happy" | "sad" | "angry"), blink, feet, weg,
  back(c), face(c), front(c) }. Pantomime: ohne Text verständlich, für beide Blickrichtungen, für jeden Kopf (Frisuren!), höchstens
  3.2 r breit und 2.6 r über dem Boden. Anfang, Höhepunkt, Ende.
- gesichter: `{ idee, draw(c, r, t) }`, Mitte 0/0, alles innerhalb r (inklusive Rand), Schleife in 1 bis 2 s, wirkt auch als Standbild
  bei t = 0. Keine gelbe Standardkugel: jede Laune hat eigene Farbe und eigene Silhouette, Augen im Stil der Köpfe (weiß mit Kontur,
  große Pupille, Glanzpunkt; siehe drawHead in art.js).

**Ansehen:** `node skizzen/blatt.mjs <art> <id,id> <ziel.png>` zeigt A, B, C nebeneinander; `… zeiten=0,0.3,0.7,1.1,1.6,2 variante=0`
zeigt Bewegung als Bildfolge. Ziel in deinem Notizordner, nicht im Repo. Schreib FEHLER auf 0.
