// Torexplosionen: Verzeichnis aller Szenen, die Szene der Meisterschaft und die Reaktionen am Kopf (alles mit Canvas gezeichnet).
// Die Szenen selbst stehen in js/inhalte/tore/<id>/bild.js. Jede ist klein: start (Partikel, Wackeln, Blitz), back (hinter den
// Spielern), front (vor allem), screen (über dem ganzen Bild, in Bildschirmpixeln). react: kurze Reaktion am Kopf des Gegners
// (opp) oder des Torschützen (me), nur optisch. Beide Spieler sehen alles.
import { G, COL, clamp, rand } from "../../content/config.js";
import { jeder } from "../../content/bestand.js";
import { bilder } from "./inhalt-bilder.js";
import { AUGEN } from "./gesicht.js";
import { eo, starPath } from "./layers.js";
import { INK, TAU } from "./paint.js";
import { emoji, fade, schriftOrt, screenSize, zufallAus } from "./tor-werkzeug.js";

// ---------- Meisterschaft: eine Torexplosion pro Kopf, Motiv wie sein Super ----------
// mode: burst (aus dem Netz), rain (von oben), rise (steigt auf), strike (Blitze), fall (schwere Brocken), orbit (kreist),
// chart (Kurs steigt und stürzt). hero = großes Zeichen vorne, items = was fliegt, col = Leuchtfarbe.
export const HEAD_FX = Object.fromEntries(jeder("koepfe").map(d => [d.id, d.torfx]));   // daten.js des Kopfs
const HFX_DEFAULT = { mode: "burst", hero: "⭐", items: ["⭐"], col: COL.gold };
const hfx = s => HEAD_FX[s.head] || HFX_DEFAULT;
function bolt(ctx, x0, y0, x1, y1, col, seed) {
  const pts = [[x0, y0]];
  for (let k = 1; k < 9; k++) { const f = k / 9; pts.push([x0 + (x1 - x0) * f + (zufallAus(seed + k) - 0.5) * 70, y0 + (y1 - y0) * f]); }
  pts.push([x1, y1]);
  const a0 = ctx.globalAlpha;
  for (const [w, c, a] of [[16, col, 0.6], [6, "#fff", 1]]) {
    ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.globalAlpha = a0 * a;
    ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  }
  ctx.globalAlpha = a0;
}
const mastery = {
  dur: 3,
  start(s, a) {
    const M = hfx(s), it = k => M.items[k % M.items.length], { x: ax } = schriftOrt(s);
    a.flash(M.col, 0.35); a.shake(M.quake ? 20 : 12); s.a = a;
    if (M.mode === "burst") for (let i = 0; i < a.n(30); i++) { const ang = rand(Math.PI * 0.9, Math.PI * 2.1), sp = rand(350, 950); a.P({ type: "emoji", text: it(i), x: s.x, y: s.y, vx: Math.cos(ang) * sp + s.dir * 200, vy: Math.sin(ang) * sp - 250, g: 1100, life: rand(1.8, 2.6), size: rand(32, 54), rot: rand(-0.5, 0.5), vr: rand(-4, 4), drag: 0.8 }); }
    if (M.mode === "rain") for (let i = 0; i < a.n(30); i++) a.P({ type: "emoji", text: it(i), x: s.x + s.dir * rand(-20, 560), y: rand(-420, 160), vx: rand(-60, 60), vy: rand(100, 320), g: 1300, life: 3, size: rand(32, 54), rot: rand(-0.6, 0.6), vr: rand(-3, 3) });
    if (M.mode === "rise") for (let i = 0; i < a.n(16); i++) a.P({ type: "emoji", text: it(i), x: s.x + s.dir * rand(0, 480), y: G - rand(0, 40), vx: rand(-40, 40), vy: M.fast ? rand(-900, -600) : rand(-320, -160), g: M.fast ? -200 : -30, life: rand(2.2, 2.8), size: rand(34, 56), rot: M.fast ? -0.7 * s.dir : rand(-0.3, 0.3), vr: M.fast ? 0 : rand(-1, 1), float: true });
    if (M.mode === "fall") s.rocks = Array.from({ length: 4 }, (_, k) => ({ x: s.x + s.dir * (90 + k * 120), t0: 0.15 + k * 0.22, hit: false }));
    if (M.mode === "orbit") s.orb = Array.from({ length: a.n(12) }, (_, k) => ({ a: k / 12 * TAU, r: rand(90, 170), ch: it(k) }));
    if (M.mode === "chart") { s.pts = Array.from({ length: 14 }, (_, k) => (k < 10 ? 10 + k * 14 + zufallAus(k) * 18 : 150 - (k - 9) * 45)); for (let i = 0; i < a.n(18); i++) a.P({ type: "emoji", text: it(i), x: ax + rand(-200, 200), y: rand(-500, -50), vx: rand(-40, 40), vy: rand(0, 200), g: 1200, life: 2.8, size: rand(28, 40), rot: 0, vr: rand(-6, 6) }); }
    if (M.flame) for (let i = 0; i < a.n(24); i++) a.P({ type: "flame", x: s.x + rand(-30, 30), y: s.y + rand(-30, 30), vx: s.dir * rand(100, 500), vy: rand(-500, -100), life: rand(0.5, 0.9), max: 0.9, size: rand(26, 44), col: "rgba(255,110,20,.8)", add: true, drag: 1.5 });
    if (M.frost) for (let i = 0; i < a.n(20); i++) { const ang = rand(0, TAU), sp = rand(300, 800); a.P({ type: "shard", x: s.x, y: s.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 150, life: rand(0.7, 1.2), size: rand(7, 13), col: "#bdf3ff", rot: ang, vr: rand(-8, 8), g: 800, drag: 1.4 }); }
  },
  back(ctx, s) {
    const M = hfx(s), f = fade(s), r = 260 * eo(s.t / 0.4);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.7 * f;
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r); g.addColorStop(0, M.col); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, TAU); ctx.fill(); ctx.restore();
    if (M.mode === "chart") {
      // Kurs: steigt grün, stürzt rot
      const { x: cx } = schriftOrt(s), x0 = cx - 260, n = Math.min(s.pts.length, 1 + Math.floor(s.t * 9)), base = G - 40;
      ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.globalAlpha = f;
      for (let k = 1; k < n; k++) {
        const up = s.pts[k] >= s.pts[k - 1];
        for (const [w, c] of [[11, INK], [6, up ? "#3ddc84" : "#ff3d6e"]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x0 + (k - 1) * 40, base - s.pts[k - 1]); ctx.lineTo(x0 + k * 40, base - s.pts[k]); ctx.stroke(); }
      }
      ctx.restore();
    }
  },
  front(ctx, s) {
    const M = hfx(s), f = fade(s), t = s.t, { x: ax, y: ay, k: m } = schriftOrt(s);
    if (M.mode === "strike") for (const [k, t0] of [[0, 0.05], [1, 0.3], [2, 0.55], [3, 0.8]]) {
      const q = t - t0; if (q < 0 || q > 0.18) continue;
      const bx = s.x + s.dir * (60 + k * 110); ctx.save(); ctx.globalAlpha = 1 - q / 0.18; bolt(ctx, bx + (zufallAus(k) - 0.5) * 80, -260, bx, G - 4, M.col, k * 13); ctx.restore();
      if (!s["b" + k]) { s["b" + k] = true; s.a.shake(10); for (let i = 0; i < s.a.n(8); i++) s.a.P({ type: "spark", x: bx, y: G - 6, vx: rand(-400, 400), vy: rand(-500, -100), life: 0.4, size: 3, col: M.col, add: true, drag: 3, g: 900 }); }
    }
    if (M.mode === "fall") for (const r of s.rocks) {
      const q = (t - r.t0) / 0.35; if (q < 0) continue;
      const y = -300 + (G - 30 + 300) * Math.min(1, q), x = r.x + s.dir * 160 * (1 - Math.min(1, q));
      if (q < 1) {
        // Schweif aus Feuer und Rauch hinter dem Brocken, dann der Brocken selbst
        s.a.P({ type: "flame", x: x + rand(-10, 10), y: y + rand(-10, 10), vx: rand(-40, 40), vy: rand(-80, -20), life: 0.35, max: 0.35, size: rand(26, 38), col: "rgba(255,110,20,.8)", add: true });
        s.a.P({ type: "smoke", x: x + rand(-14, 14), y: y - 20, vx: rand(-30, 30), vy: rand(-60, -20), life: 0.6, size: rand(10, 16), col: "rgba(255,255,255,.35)", drag: 2 });
        emoji(ctx, M.items[0], x, y, 64, -0.4 * s.dir);
      }
      else if (!r.hit) { r.hit = true; s.a.shake(14); for (let i = 0; i < s.a.n(12); i++) s.a.P({ type: "rock", x: r.x, y: G - 4, vx: rand(-420, 420), vy: rand(-700, -250), life: rand(0.6, 1), size: rand(5, 10), col: "#7a5a40", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) }); s.a.P({ type: "emoji", text: M.items[0], x: r.x, y: G - 30, vx: 0, vy: -200, g: 1300, life: 2, size: 60, rot: 0, vr: 0 }); }
    }
    if (M.mode === "orbit") {
      const cx = ax, cy = G - 210, sp = M.inward ? 1 - eo(t / s.dur) * 0.6 : 1;
      ctx.save(); ctx.globalAlpha = f;
      for (const o of s.orb) { const a = o.a + t * 4, rr = o.r * sp * eo(t / 0.4); emoji(ctx, o.ch, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.55, 40, a); }
      ctx.restore();
    }
    // großes Zeichen des Kopfes
    const k = eo(t / 0.4), wob = 1 + Math.sin(t * 9) * 0.05, hero = M.mode === "chart" && t > 1.3 ? "📉" : M.hero;
    ctx.globalAlpha = f; emoji(ctx, hero, ax, ay + 34 * m, 140 * m * k * wob * (0.85 + 0.15 * f), Math.sin(t * 4) * 0.12); ctx.globalAlpha = 1;
  },
  screen(ctx, s) {
    const M = hfx(s), [w, h] = screenSize(ctx);
    if (M.frost && s.t < 2.2) {
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.7);
      g.addColorStop(0, "rgba(190,240,255,0)"); g.addColorStop(1, `rgba(190,240,255,${0.45 * (1 - s.t / 2.2)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    if (M.disco && s.t < 1.8) {   // Disco: vier bunte Lichtkegel schwenken von oben
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.3 * (1 - s.t / 1.8);
      ["#ff4fd8", "#5effc8", "#ffe14d", "#4fc3ff"].forEach((c, k) => { const x = w * (0.2 + k * 0.2), z = x + Math.sin(s.t * 3 + k * 1.6) * w * 0.12; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w * 0.006, 0); ctx.lineTo(z - w * 0.05, h * 0.86); ctx.lineTo(z + w * 0.05, h * 0.86); ctx.lineTo(x + w * 0.006, 0); ctx.fill(); });
      ctx.restore();
    }
  },
};
/** Alle Szenen nach Namen (render.js, tools/goal-lab): eine je Torexplosion, dazu die der Meisterschaft */
export const GFX = { ...bilder("tore"), mastery };

// ---------- Reaktionen am Kopf (nur optisch, gleiche Form wie die Figur-Emotes in render.js) ----------
function pixelShades(ctx, x, y, r, dir) {
  const fx = x + dir * r * AUGEN.m, ey = y + r * AUGEN.y, px = r * 0.115;
  // 2016-Sonnenbrille aus Pixeln: Bügel und zwei Gläser mit Glanz-Pixeln
  ctx.fillStyle = INK;
  ctx.fillRect(fx - px * 7, ey - px * 3, px * 14, px);
  for (const s of [-1, 1]) {
    const ex = fx + s * r * AUGEN.x - px * 2.5;
    ctx.fillRect(ex, ey - px * 2, px * 5, px * 4); ctx.fillRect(ex + px, ey + px * 2, px * 3, px);
  }
  ctx.fillStyle = "#fff";
  for (const s of [-1, 1]) { const ex = fx + s * r * AUGEN.x; ctx.fillRect(ex - px * 1.5, ey - px, px, px); ctx.fillRect(ex - px * 0.5, ey - px * 2, px, px); }
}
export const REACT = {
  // vom Drachen angesengt: ein Hauch Ruß, ein paar Schmierer an Wange, Kinn und Stirn, Qualm vom Kopf; das Gesicht bleibt gut zu sehen
  russ: (p, r, k, e) => ({
    mood: "sad", rot: -p.dir * 0.12 * e * Math.max(0, 1 - k * 3),
    face: ctx => {
      ctx.fillStyle = "#4a4350"; ctx.globalAlpha = 0.16 * e; ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.02, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.5 * e;
      for (const [x, y, w, h, a] of [[0.62, 0.3, 0.24, 0.1, -0.5], [-0.42, 0.42, 0.26, 0.11, 0.4], [0.2, 0.72, 0.2, 0.08, 0.1], [0.05, -0.56, 0.22, 0.08, -0.2]]) { ctx.beginPath(); ctx.ellipse(p.x + p.dir * x * r, p.y + y * r, w * r, h * r, a * p.dir, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    },
    front: ctx => { ctx.lineCap = "round"; for (const [w, c] of [[11, INK], [6, "#d5d9e4"]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.globalAlpha = e; ctx.beginPath(); for (const f of [-1, 0, 1]) { const x = p.x + f * r * 0.42, y = p.y - r * (f ? 1 : 1.12), h = r * 0.62 * Math.min(1, k * 4); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 12, y - h * 0.35, x + 12, y - h * 0.65, x, y - h); } ctx.stroke(); } ctx.globalAlpha = 1; },
  }),
  // pitschnass von der Welle: Tropfen und ein Fisch auf dem Kopf
  nass: (p, r, k, e) => ({
    mood: "sad",
    front: ctx => {
      const q = Math.min(1, k * 5), y = p.y - r * 1.14 - (1 - q) * 70; ctx.globalAlpha = e; ctx.strokeStyle = INK; ctx.lineJoin = "round"; ctx.fillStyle = "#8fdcff"; ctx.lineWidth = 3;
      for (const [f, o] of [[-1, 0], [1, 0.4], [-0.75, 0.7]]) { const h = (k * 1.5 + o) % 1, x = p.x + f * r * 1.02, yy = p.y - r * 0.4 + h * r * 1.2; ctx.beginPath(); ctx.moveTo(x, yy - 11); ctx.quadraticCurveTo(x + 9, yy + 4, x, yy + 6); ctx.quadraticCurveTo(x - 9, yy + 4, x, yy - 11); ctx.fill(); ctx.stroke(); }
      ctx.save(); ctx.translate(p.x, y); ctx.rotate(Math.sin(k * 9) * 0.12 * Math.max(0.2, 1 - k)); ctx.lineWidth = 4; ctx.fillStyle = "#ff8a3c";
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-50, -17); ctx.lineTo(-45, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(4, 0, 37, 19, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(22, -5, 7, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(23, -5, 3, 0, TAU); ctx.fill();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(8, 0, 13, -0.9, 0.9); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
    },
  }),
  grey: (p, r, k, e) => ({ mood: "sad", face: ctx => { ctx.globalAlpha = 0.6 * e; ctx.fillStyle = "#8d8d99"; ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.02, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } }),
  ko: (p, r, k, e) => ({
    rot: -p.dir * 0.35 * e * Math.min(1, k * 8), mood: "sad",
    front: ctx => { for (let j = 0; j < 3; j++) { const a = k * 6 + j * TAU / 3; starPath(ctx, p.x + Math.cos(a) * r * 0.8, p.y - r * 1.15 + Math.sin(a) * 8, 8, a); ctx.globalAlpha = e; ctx.fillStyle = COL.gold; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 1; } },
  }),
  glitch: (p, r, k, e) => {
    const st = Math.floor(k * 12) + p.i * 99;
    return {
      dx: zufallAus(st) < 0.35 ? (zufallAus(st + 1) - 0.5) * 14 * e : 0,
      face: ctx => { if (zufallAus(st + 2) > 0.6) return; ctx.globalAlpha = 0.7 * e; for (let j = 0; j < 3; j++) { ctx.fillStyle = j % 2 ? "#00f0ff" : "#ff00d4"; ctx.fillRect(p.x - r * 1.1, p.y + (zufallAus(st * 3 + j) * 2 - 1) * r, r * 2.2, 3 + zufallAus(st * 5 + j) * 6); } ctx.globalAlpha = 1; },
    };
  },
  shades: (p, r, k) => ({ face: ctx => pixelShades(ctx, p.x, p.y - (1 - eo(k / 0.7)) * 110, r, p.dir) }),
};
export const REACT_DUR = 2.4;

// ---------- Szene aufbauen (Spiel: render.js, Vorschau: goalfx-preview.js) ----------
/** Szene name mit ihren Angaben: x, y Ort im Tor, dir ins Feld, i und col des Schützen, ch und gegner Köpfe, head Kopf der
 *  Meisterschaft, pos beide Spieler, skin Ball. null: gibt es nicht */
export function makeScene(name, o) {
  const def = Object.prototype.hasOwnProperty.call(GFX, name) && GFX[name];
  return def ? { fx: name, def, t: 0, dur: def.dur, deck: 1, gr: 1, ende: 1, ...o } : null;
}
/** Maß einer Szene, deren Zeichnung def.hoch hoch ist, bei so viel Platz (Welteinheiten) */
export const sceneScale = (def, platz) => (def.hoch ? clamp(platz / def.hoch, 0.45, 1.25) : 1);
/** „Weniger Bewegung“: dieselbe Szene, stehen geblieben bei der Pointe */
export const stillScene = s => Object.assign(Object.create(s), { t: s.def.still || 1, dur: 99 });
/** Reaktion am Kopf des Gegners (opp) oder Schützen (me) als { kind, t, s } mit Beginn nach der Verzögerung, oder null. kind: Name aus REACT oder eine
 *  eigene Funktion der Szene (p, r, k, e, s) */
export function sceneReact(s, wer) { const [kind, ab = 0] = [s.def.react?.[wer]].flat(); return kind ? { kind, t: -ab, s } : null; }
/** Zeichnung einer laufenden Reaktion (wie die Figur-Emotes in render.js), null: noch nicht oder nicht mehr */
export function drawReact(rc, p, r) {
  const f = rc && (typeof rc.kind === "function" ? rc.kind : REACT[rc.kind]); if (!f || rc.t < 0 || rc.t >= REACT_DUR) return null;
  return f(p, r, rc.t, clamp(Math.min(rc.t * 6, (REACT_DUR - rc.t) * 3), 0, 1), rc.s?.ruhe || rc.s);
}
