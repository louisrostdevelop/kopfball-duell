// Werkzeug für Torexplosionen: was mehrere Szenen (js/inhalte/tore/<id>/bild.js) brauchen, dazu die Meister-Szene und die
// Reaktionen (goalfx.js). bild.js bekommt alles über js/inhalte/zeichnen.js. Vertrag einer Szene: docs/inhalte.md
import { G, GOAL_W, W, clamp, rand } from "../../content/config.js";
import { displayFont } from "../../content/i18n.js";
import { INK, TAU } from "./paint.js";
import { blit, ell, inside, layer, shape, smooth } from "./layers.js";

// ---------- Schrift und Zeichen ----------
const emojiFont = px => `${Math.round(px)}px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji'`;
/** Deckkraft: 1, in den letzten d Sekunden der Szene auf 0 */
export const fade = (s, d = 0.3) => clamp((s.dur - s.t) / d, 0, 1) * (s.deck ?? 1);
/** Platz für Schriftzüge { x, y, k }: fest im Bild unter dem Band des Tor-Moments (render.js); k = Maß, damit sie dort gleich groß bleiben */
export const schriftOrt = s => s.schrift || { x: s.x + s.dir * 270, y: G - 290, k: 1 };

/** Gleichmäßiger Zufall aus einer Zahl (gleiches n = gleicher Wert), damit Glitches nicht jedes Bild neu zucken */
export { hash as zufallAus } from "./spur-werkzeug.js";

/** Großer Comic-Schriftzug: weißer Rand, dunkle Kontur, Schatten. Einmal in 130 px gezeichnet, dann aufkopiert (die
 *  breiten Konturen je Bild neu zu ziehen, kostet auf dem Handy die halbe Bildzeit) */
export function bigText(ctx, txt, x, y, size, col, rot = 0, sc = 1, font = displayFont()) {
  const g = 130, k = sc * size / g; if (k < 0.02) return;
  ctx.save(); ctx.font = `${g}px ${font}`; const b = ctx.measureText(txt).width / 2 + g * 0.2;
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  blit(ctx, layer(`bt-${txt}|${col}|${font}`, -b, -g * 0.75, b, g * 0.75, c => {
    c.font = `${g}px ${font}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.lineWidth = g * 0.26; c.strokeStyle = "#fff"; c.strokeText(txt, 0, 0);
    c.lineWidth = g * 0.14; c.strokeStyle = INK; c.strokeText(txt, 0, 0);
    c.fillStyle = INK; c.fillText(txt, g * 0.05, g * 0.05); c.fillStyle = col; c.fillText(txt, 0, 0);
  }));
  ctx.restore();
}
/** Pfad eines Sterns um x,y: Radius r, Drehung rot, pts Zacken, inner = Anteil des inneren Radius */
export function starPath(ctx, x, y, r, rot, pts = 4, inner = 0.4) {
  ctx.beginPath();
  for (let k = 0; k < pts * 2; k++) { const a = rot + k * Math.PI / pts, rr = k % 2 ? r * inner : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath();
}
/** Farb-Emoji um 0,0 aus einem Zwischenbild (als Schrift gezeichnet stockt das Bild, sobald viele fliegen) */
export function drawEmoji(ctx, ch, size) {
  const g = size > 70 ? 140 : 60, k = size / g; if (k < 0.02) return;
  ctx.scale(k, k); blit(ctx, layer(`emo-${g}${ch}`, -g * 0.75, -g * 0.75, g * 0.75, g * 0.75, c => { c.font = emojiFont(g); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; c.fillText(ch, 0, 0); }));
}
/** Farb-Emoji bei x,y, gedreht um rot */
export function emoji(ctx, ch, x, y, size, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); drawEmoji(ctx, ch, size); ctx.restore(); }
/** Breite und Höhe für die Ebene screen: Bildschirmpunkte */
export const screenSize = ctx => [ctx.canvas.width, ctx.canvas.height];

// ---------- Gezeichnete Szenen: kleine Abläufe mit einer Pointe ----------
// Vom Tor bis zur Wiederholung sind es 1,6 s, das große Band steht solange im oberen Bilddrittel. Darum ist alles nach ENDE
// vorbei, und hoch nennt die Höhe der Zeichnung: render.js macht sie so groß (s.gr), dass sie zwischen Rasen und Band passt.
// Ohne hoch: Originalgröße, für Zeichnungen am Tor. Gezeichnet wird in Feld-Koordinaten: 0,0 = Fuß der Torlinie, x zeigt ins
// Feld, y nach oben negativ (feld() spiegelt).
/** Dauer einer Szene, die mit der Wiederholung vorbei sein soll */
export const ENDE = 1.6;
/** Welt-x der Torlinie */
export const torlinie = s => (s.dir > 0 ? GOAL_W : W - GOAL_W);
/** Welt-x -> Abstand zur Torlinie in Weltmaßen; durch s.gr geteilt: x im Feld */
export const abstand = (s, x) => (x - torlinie(s)) * s.dir;
/** fn in Feld-Koordinaten zeichnen */
export const feld = (c, s, fn) => { c.save(); c.translate(torlinie(s), G); c.scale(s.dir * s.gr, s.gr); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
/** Ort im Feld -> Welt, für Teilchen */
export const welt = (s, x, y) => ({ x: torlinie(s) + s.dir * x * s.gr, y: G + y * s.gr });
/** Platz im Feld mit dem größten Abstand zu beiden Spielern; b = halbe Breite der Zeichnung in Weltmaßen */
export const frei = (s, xs, b) => { const voll = x => s.pos.reduce((n, p) => n + Math.max(0, b + 55 - Math.abs(abstand(s, p) - x * s.ende)), 0); return xs.reduce((m, x) => (voll(x) < voll(m) ? x : m)); };
/** 1, kurz vor Schluss weich auf 0 */
export const aus = (s, d = 0.22) => smooth((s.dur - s.t) / d);
/** Zwischen a (k = 0) und b (k = 1) */
export const mix = (a, b, k) => a + (b - a) * k;
/** 0 -> 1 -> 0, während k von 0 nach 1 läuft: Hüpfer, Wurfbogen */
export const bogen = k => Math.sin(clamp(k, 0, 1) * Math.PI);
/** Nachfedern, k = Zeit seit dem Stoß: beginnt bei 1, klingt mit ab aus, w = Tempo */
export const feder = (k, ab = 11, w = 28) => (k > 0 ? Math.exp(-k * ab) * Math.cos(k * w) : 0);
/** fn an der Stelle x,y zeichnen, gedreht um rot, Maß sc (quer) und sy (hoch) */
export const bei = (c, x, y, rot, sc, fn, sy = sc) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sc !== 1 || sy !== 1) c.scale(sc, sy); fn(); c.restore(); };
/** Einmal je Szene, sobald die Zeit t0 erreicht ist */
export const einmal = (s, name, t0, fn) => { if (s.t >= t0 && !s[name]) { s[name] = true; fn(); } };
/** Staubwolke am Boden um x (Feld), breite nach beiden Seiten, n Teilchen */
export const staub = (s, a, x, breite, n, col = "rgba(255,255,255,.6)") => { for (let i = 0; i < a.n(n); i++) { const u = rand(-1, 1), p = welt(s, x + u * breite, -8); a.P({ type: "smoke", ...p, vx: u * s.dir * 260, vy: rand(-120, -20), life: rand(0.4, 0.75), size: rand(12, 24), col, drag: 3 }); } };
/** Aktuellen Pfad nachziehen */
export const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
/** Linie mit dunkler Kontur: path zweimal gezogen */
export const rohr = (c, path, w, col) => { c.beginPath(); path(c); strich(c, w + 8, INK); strich(c, w, col); };
/** Pfad aus Punkten: Anfang [x, y], dann je Stück 2 Zahlen gerade, 4 oder 6 gebogen */
export const linie = (von, ...teile) => c => { c.moveTo(...von); for (const p of teile) c[["lineTo", "quadraticCurveTo", "bezierCurveTo"][p.length / 2 - 1]](...p); };
/** Wie linie, geschlossen */
export const form = (...teile) => c => { linie(...teile)(c); c.closePath(); };
/** Form füllen, innen() darauf beschnitten malen, Kontur darüber */
export const gefuellt = (c, pfad, col, innen, lw = 6) => { shape(c, pfad, col, null); inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
/** Schatten am Boden um x (Feld), b halbe Breite, h halbe Höhe, a Deckkraft */
export const schatten = (c, x, b, h = 12, a = 0.3) => shape(c, ell(x, 3, b, h), `rgba(0,0,20,${a})`, null);
/** Comic-Auge; blick: Pupille nach vorn (1) oder hinten (-1) */
export const auge = (c, x, y, r, blick = 0.3) => { shape(c, ell(x, y, r, r * 1.12), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(x + r * blick, y + r * 0.1, r * 0.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + r * blick + r * 0.18, y - r * 0.1, r * 0.17, 0, TAU); c.fill(); };

// ---------- Flammen: je Farbe ein Pfad ----------
/** Feuer in der Farbe des Torschützen: links orange, rechts blau */
export const glut = s => (s.i ? ["#1c7dff", "#35d6ff", "#e6fdff"] : ["#ff4a1c", "#ffb01f", "#fff3b0"]);
/** l: Zungen { x, y, w halbe Breite, h Höhe, p Phase } */
export function zungen(c, l, t, farben) {
  const pfad = (kw, kh) => {
    c.beginPath();
    for (const f of l) {
      if (f.h < 6) continue;
      const w = f.w * kw, h = f.h * kh * (1 + 0.1 * Math.sin(t * 13 + f.p)), sw = Math.sin(t * 9 + f.p * 1.7) * f.w * 0.35 * kh, y = f.y || 0;
      c.moveTo(f.x - w, y); c.bezierCurveTo(f.x - w * 1.35, y - h * 0.42, f.x - w * 0.15 + sw, y - h * 0.5, f.x + sw * 1.5, y - h);
      c.bezierCurveTo(f.x + w * 0.35 + sw, y - h * 0.6, f.x + w * 1.35, y - h * 0.42, f.x + w, y); c.quadraticCurveTo(f.x, y + w * 0.4, f.x - w, y);
    }
  };
  pfad(1, 1); strich(c, 11, INK);
  [[1, 1], [0.66, 0.7], [0.34, 0.4]].forEach(([kw, kh], k) => { pfad(kw, kh); c.fillStyle = farben[k]; c.fill(); });
}
