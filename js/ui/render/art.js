// Prozedurale Grafik: Köpfe, Bälle, Icons. Wird im Spiel und in den Menüs benutzt.
import { charById } from "../../content/config.js";
import { cosById } from "../../content/cosmetics.js";
import { TAU, shade } from "./paint.js";
import { drawKopf } from "./gesicht.js";
import { drawStyledHead } from "./kopf-werkzeug.js";
import { drawShoeSkin, drawStdShoe } from "./shoes.js";
import { drawFrame } from "./frames.js";
import { drawBallSkin } from "./balls.js";
import { clamp } from "./layers.js";
import { drawIcon } from "./powerup-art.js";
import { bild } from "./inhalt-bilder.js";
import { setFiguren } from "./figuren.js";
import { reducedMotion } from "../motion.js";
export { shade };

const SCHLICHT = {};   // Kopf ohne bild.js: nur Haut und Standard-Gesicht
/** Kopf zeichnen. o: { dir, look (Winkel), mood ("" | happy | sad | angry oder eine Miene aus mienen.js), mimik (mimik.js, statt mood),
 *  lid (0..1), blink, effort, frozen, t, ruhig (sonst die Einstellung „Weniger Bewegung“), leer (ohne Augen und Mund: der Aufrufer malt sie selbst darüber), schlicht (niedrige Grafik) } */
export function drawHead(ctx, chId, x, y, r, o = {}) {
  const c = charById(chId), S = bild("koepfe", c.id)?.kopf || SCHLICHT;
  (S.form ? drawKopf : drawStyledHead)(ctx, c, S, x, y, r, o.ruhig === undefined ? { ...o, ruhig: reducedMotion() } : o);
}

// Standardschuh (ohne Skin): schlichter Sneaker in Teamfarbe, gezeichnet in shoes.js wie die Skins
export function drawShoe(ctx, x, y, r, dir, col, rot) { drawStdShoe(ctx, x, y, r, dir, col, rot); }

// ---------- Bälle (Skins in balls.js) ----------
// st = { t, vx, vy, hit, floor } – fehlt es, läuft die Animation über die Uhr (Menüs, Shop)
// stretch: { ang, k } – Ball wird entlang ang um k gedehnt (k < 1 = gestaucht), Fläche bleibt gleich
export function drawBall(ctx, skin, x, y, r, a, alpha = 1, stretch = null, st = null) {
  ctx.save(); ctx.globalAlpha = alpha;
  drawBallSkin(ctx, skin, x, y, r, { t: st?.t ?? performance.now() / 1000, a, vx: st?.vx ?? 0, vy: st?.vy ?? 0, hit: st?.hit ?? 9, floor: st?.floor, seed: 0 }, stretch);
  ctx.restore();
}

// ---------- Power-up-Symbole ----------
/** Symbol des Power-ups k (Look aus powerup-art.js) mit halber Kantenlänge s bei (x, y); t bewegt z. B. die Flügel */
export function drawPuIcon(ctx, k, x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); drawIcon(ctx, k, s, t); ctx.restore();
}

// ---------- Kosmetik ----------
/** Getragener Schuh: ausgerüsteter Skin, sonst der Standardschuh in Teamfarbe */
export function drawWornShoe(ctx, id, x, y, r, dir, team, rot, t) {
  const c = cosById(id);
  if (c && c.skin) drawShoeSkin(ctx, c.skin, x, y, r, dir, rot, t);
  else drawShoe(ctx, x, y, r, dir, team, rot);
}

/** Gezeichnetes Emoji (js/inhalte/emojis/<id>/bild.js) um (0, 0) mit Radius r; false: es hat nur sein Schriftzeichen */
export function drawEmojiBild(ctx, cos, r, t) {
  const male = cos?.kind === "emoji" && cos.bild && bild("emojis", cos.bild); if (!male) return false;
  ctx.save(); ctx.lineJoin = ctx.lineCap = "round"; male(ctx, r, t); ctx.restore();
  return true;
}
/** Gezeichnetes Emoji als Bild für Karten (Größe gibt .cosic vor, px nur die Schärfe), null ohne Zeichnung */
export function emojiCanvas(cos, px) {
  const c = document.createElement("canvas"), n = Math.round(px * Math.min(2, window.devicePixelRatio || 1)), x = c.getContext("2d");
  c.width = c.height = n; x.translate(n / 2, n / 2);
  return drawEmojiBild(x, cos, n * 0.47) ? c : null;
}

/** Schuh oder Ball mit Radius r um (x, y) ganz in ein Bild von w mal h bringen: ragt sein umfang (bild.js, in Radien) darüber
 *  hinaus, rückt er herein, und ist er zu groß, wird er kleiner. Ohne umfang bleibt alles, wie es ist. Liefert [x, y, r] */
export function einpassen(umfang, w, h, x, y, r) {
  if (!umfang) return [x, y, r];
  const [x0, y0, x1, y1] = umfang; r = Math.min(r, (w - 2) / (x1 - x0), (h - 2) / (y1 - y0));   // 1 px Luft
  return [clamp(x, 1 - x0 * r, w - 1 - x1 * r), clamp(y, 1 - y0 * r, h - 1 - y1 * r), r];
}

/** Schuh-Skin als kleines Bild für Karten (Ausrüstung, Kisten, Shop) */
export function shoeCanvas(skin, px) {
  const c = document.createElement("canvas");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = c.height = Math.round(px * dpr); c.style.width = c.style.height = px + "px";
  const x = c.getContext("2d"), r = px * 0.24; x.scale(dpr, dpr);
  drawShoeSkin(x, skin, ...einpassen(bild("schuhe", skin)?.umfang, px, px, px / 2 - r * 0.4, px * 0.56, r), 1, 0);
  return c;
}

/** Schuh-Skin groß für den Shop: wippt leicht, Blink und Gold laufen. Eine Schleife für alle; gemalt wird nur, was zu sehen
 * ist. Ist keins mehr zu sehen (Shop verlassen, Spiel läuft), hält die Schleife an; neue Bilder starten sie wieder. */
const showcase = new Set();
let showcaseOn = false, showcaseFrames = 0, showcasePaints = 0, showcaseNew = 0;
const onScreen = c => { const r = c.getBoundingClientRect(); return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
const visible = c => (c.checkVisibility ? c.checkVisibility() : c.offsetParent !== null);
function paintShowcase(c, t) {
  const { x, w, h, skin } = c._shoe, r0 = Math.min(w / 3.9, h / 2.6), k = Math.sin(t * 2.2 + c._shoe.ph);
  const u = bild("schuhe", skin)?.umfang, [sx, sy, r] = einpassen(u && [u[0] - 0.1, u[1] - 0.24, u[2] + 0.1, u[3] + 0.16], w, h, w / 2 - r0 * 0.42, h / 2 + r0 * 0.12, r0);   // Luft fürs Wippen
  x.clearRect(0, 0, w, h);
  x.fillStyle = "rgba(10,18,48,.22)"; x.beginPath(); x.ellipse(sx + r * 0.42, sy + r * 0.93, r * 1.55 * (1 - k * 0.04), r * 0.16, 0, 0, TAU); x.fill();
  drawShoeSkin(x, skin, sx, sy - Math.max(0, k) * r * 0.1, r, 1, -0.05 - k * 0.04, t);
}
function showcaseLoop(ms) {
  let shown = 0;
  for (const s of showcase) {
    if (!s.isConnected) { if (s._shoe.in || ms - showcaseNew > 3000) showcase.delete(s); continue; }
    s._shoe.in = true;
    if (visible(s)) { shown++; if (onScreen(s)) { paintShowcase(s, ms / 1000); showcasePaints++; } }
  }
  if (shown) showcaseFrames++;
  // kurz nach neuen Bildern weiterlaufen (sie hängen evtl. noch nicht im Dokument), sonst nur, solange eins zu sehen ist
  if (showcase.size && (shown || ms - showcaseNew < 500)) requestAnimationFrame(showcaseLoop); else showcaseOn = false;
}
/** Für Tests: läuft die Schleife, wie viele Bilder und einzelne Schuhe wurden gemalt */
export const showcaseInfo = () => ({ on: showcaseOn, frames: showcaseFrames, paints: showcasePaints });
export function shoeShowcase(skin, w, h) {
  const c = document.createElement("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + "px"; c.style.height = h + "px"; c.className = "shoeprev";
  const x = c.getContext("2d"); x.scale(dpr, dpr);
  c._shoe = { x, w, h, skin, ph: showcase.size * 1.3, in: false };
  paintShowcase(c, 0.4);
  if (reducedMotion()) return c;
  showcase.add(c); showcaseNew = performance.now();
  if (!showcaseOn) { showcaseOn = true; requestAnimationFrame(showcaseLoop); }
  return c;
}

// Kleines Avatar-Bild für Menüs. opts.frame: Rahmen (ID), opts.live: Rahmen animiert, solange das Bild im Dokument
// hängt (nur für ein großes Bild gleichzeitig, die Leucht-Effekte sind teuer)
export function avatarCanvas(chId, px, opts = {}) {
  const c = document.createElement("canvas");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = c.height = Math.round(px * dpr); c.style.width = c.style.height = px + "px";
  const x = c.getContext("2d"); x.scale(dpr, dpr);
  const fr = opts.frame ? cosById(opts.frame) : null, dir = opts.dir || 1;
  // mit Rahmen kleiner, damit Flügel, Krone und Strahlen ins Bild passen
  // fill: Kopf füllt einen runden Rahmen (Profil-Kreise), sonst Platz für Frisuren und Kronen
  const r = px * (fr ? 0.2 : opts.fill ? 0.31 : 0.3), cy = px * (fr ? 0.53 : opts.fill ? 0.57 : 0.56);
  const kr = r * (bild("koepfe", charById(chId).id)?.kopf?.symbol ?? 1);   // ausladende Köpfe (symbol in bild.js) etwas kleiner
  const paint = t => {
    x.clearRect(0, 0, px, px);
    if (fr) drawFrame(x, fr, px / 2, cy, r * 1.13, t, "back");
    drawHead(x, chId, px / 2, cy, kr, { dir, mood: opts.mood || "", look: opts.look, t });
    if (fr) drawFrame(x, fr, px / 2, cy, r * 1.13, t, "front");
  };
  if (fr && opts.live && !reducedMotion()) {
    let seen = false;
    const loop = ms => { if (c.isConnected) seen = true; else if (seen) return; paint(ms / 1000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  paint(fr ? 1.3 : undefined);
  return c;
}

setFiguren({ drawHead, drawBall });
