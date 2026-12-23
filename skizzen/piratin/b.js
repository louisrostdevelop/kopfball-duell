// Piratin, Fassung b: Der Piratenhut ist ihr Schiff. Segel, Fahne und Totenkopf leben mit ihrer Stimmung mit,
// und unter der Augenklappe steckt ein kerngesundes Auge, mit dem sie heimlich hervorlugt.
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { skinGrad } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const F = { skin: "#e3a273", hair: "#e8691c", hut: "#33265f", gold: "#ffc933", rot: "#e0294f", creme: "#fff3dc", tuch: "#e0294f", mund: "#7a1f2b", see: "#1fc3dc", tief: "#0e63b5", schaum: "#ffffff", fisch: "#ff9a2e" };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = v => { v = cl(v); return v * v * (3 - 2 * v); };
const mix = (a, b, k) => a + (b - a) * k;
const pfad = (c, f) => { c.beginPath(); f(c); };
const linie = (c, w, col, f) => { c.beginPath(); f(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const form = (c, fill, w, f) => { c.beginPath(); f(c); c.fillStyle = fill; c.fill(); if (w) stroke(c, w); };

// ---------- Schiffshut (Einheit: Kopfradius, Kopfmitte = 0,0, Bug bei +x) ----------
const RUMPF = c => {
  c.moveTo(-0.98, -0.34); c.quadraticCurveTo(0, -0.66, 0.98, -0.34);
  c.bezierCurveTo(1.22, -0.5, 1.38, -0.8, 1.5, -1.16);
  c.quadraticCurveTo(1.16, -0.98, 0.8, -1.0); c.quadraticCurveTo(0, -1.12, -0.74, -1.02);
  c.lineTo(-0.8, -1.26); c.lineTo(-1.34, -1.3); c.quadraticCurveTo(-1.3, -0.66, -0.98, -0.34); c.closePath();
};
const segelForm = b => c => {
  c.moveTo(-0.46, -1.58); c.lineTo(0.42, -1.6); c.bezierCurveTo(0.5 + b, -1.5, 0.52 + b, -1.24, 0.52, -1.08);
  c.quadraticCurveTo(0.05 + b * 0.4, -1.2, -0.56, -1.08); c.bezierCurveTo(-0.44 + b * 0.75, -1.26, -0.4 + b * 0.75, -1.44, -0.46, -1.58); c.closePath();
};
const bausch = (m, t) => m === "happy" ? 0.36 + 0.05 * Math.sin(t * 7) : m === "sad" ? -0.05 + 0.02 * Math.sin(t * 2) : m === "angry" ? 0.27 + 0.03 * Math.sin(t * 13) : 0.2 + 0.05 * Math.sin(t * 2.6);
function fahne(m, t) {
  const w = Math.sin(t * (m === "happy" ? 9 : 5)) * 0.04;
  return m === "sad"
    ? c => { c.moveTo(0, -1.93); c.bezierCurveTo(-0.2, -1.98, -0.36, -1.85, -0.4 + w, -1.5); c.quadraticCurveTo(-0.24, -1.6, -0.16 + w, -1.52); c.quadraticCurveTo(-0.16, -1.68, 0, -1.7); c.closePath(); }
    : c => { c.moveTo(0, -1.95); c.quadraticCurveTo(-0.24, -2.0 + w, -0.55, -1.86 - w); c.quadraticCurveTo(-0.26, -1.8 + w, 0, -1.7); c.closePath(); };
}
function takelage(c, lw, m, t, weiss, fein) {
  const S = segelForm(bausch(m, t)), M = c => { c.moveTo(0, -1.0); c.lineTo(0, -1.92); };
  if (weiss) { for (const f of [S, fahne(m, t), M]) linie(c, lw * 3.2, "#fff", f); return; }
  linie(c, lw * 1.9, INK, M);
  form(c, m === "sad" ? "#ffffff" : F.gold, lw * 0.75, fahne(m, t));
  c.save(); pfad(c, S); c.fillStyle = F.creme; c.fill(); c.clip();
  const b = bausch(m, t);
  for (const x of [-0.56, -0.12, 0.32]) form(c, F.rot, 0, c => {   // rote Streifen folgen dem Bauch
    c.moveTo(x, -1.8); c.lineTo(x + 0.22, -1.8); c.quadraticCurveTo(x + 0.24 + b * 1.5, -1.4, x + 0.24, -1.0); c.lineTo(x, -1.0); c.quadraticCurveTo(x + b * 1.5, -1.4, x, -1.8);
  });
  linie(c, 0.1, "rgba(255,255,255,.4)", c => { c.moveTo(-0.44, -1.5); c.lineTo(0.5, -1.52); });
  if (m === "sad" && fein) { // Flicken
    c.save(); c.translate(0.2, -1.38); c.rotate(0.2); form(c, "#7fb4ff", lw * 0.4, c => c.rect(-0.12, -0.1, 0.24, 0.2)); c.restore();
  }
  c.restore(); pfad(c, S); stroke(c, lw * 0.9);
}
function totenkopf(c, lw, m, t) {
  c.save(); c.translate(0.04, -0.77 + (m === "happy" ? Math.abs(Math.sin(t * 7)) * -0.03 : 0)); if (m === "happy") c.rotate(Math.sin(t * 7) * 0.12);
  for (const s of [-1, 1]) { // Knochen
    linie(c, 0.075, "#fff", c => { c.moveTo(-0.33 * s, -0.12); c.lineTo(0.33 * s, 0.17); });
    for (const e of [-1, 1]) for (const d of [-0.035, 0.035]) { circ(c, 0.34 * s * e, 0.025 + 0.15 * e + d, 0.045); c.fillStyle = "#fff"; c.fill(); }
  }
  form(c, "#fff", lw * 0.45, c => { c.arc(0, -0.02, 0.2, Math.PI * 0.86, Math.PI * 2.14); c.lineTo(0.12, 0.2); c.lineTo(-0.12, 0.2); c.closePath(); });
  c.fillStyle = INK;
  for (const s of [-1, 1]) {
    if (m === "happy") linie(c, lw * 0.6, INK, c => c.arc(s * 0.085, 0.01, 0.045, Math.PI, TAU));
    else if (m === "sad") { linie(c, lw * 0.6, INK, c => { c.moveTo(s * 0.04, -0.05); c.lineTo(s * 0.13, 0.0); }); form(c, "#58c8ff", 0, c => c.ellipse(s * 0.1, 0.07, 0.03, 0.05, 0, 0, TAU)); }
    else { circ(c, s * 0.085, -0.01, m === "angry" ? 0.065 : 0.055); c.fillStyle = INK; c.fill(); if (m === "angry") { circ(c, s * 0.085 + 0.01 * Math.sin(t * 12), 0.01, 0.022); c.fillStyle = "#fff"; c.fill(); } }
  }
  if (m === "happy") form(c, INK, 0, c => { c.arc(0, 0.08, 0.08, 0, Math.PI); c.closePath(); });
  else if (m === "angry") { circ(c, 0, 0.125, 0.04); c.fillStyle = INK; c.fill(); }   // Der Totenkopf hat selbst Angst vor ihr
  else linie(c, lw * 0.5, INK, c => m === "sad" ? c.arc(0, 0.17, 0.05, Math.PI, TAU) : c.arc(0, 0.07, 0.07, 0.3, Math.PI - 0.3));
  c.restore();
}
function rumpf(c, lw, m, t, weiss, fein) {
  if (weiss) { linie(c, lw * 3.2, "#fff", RUMPF); return; }
  if (m === "angry") for (const x of [-0.7, 0.72]) { // Kanonenrauch
    for (let i = 0; i < 2; i++) { const p = (t * 0.7 + i * 0.5 + (x > 0 ? 0.25 : 0)) % 1; c.globalAlpha = Math.min(1, 2.4 * (1 - p)); form(c, "#f2f5ff", lw * 0.4, c => c.arc(x * (1.72 + p * 0.3), -0.62 - p * 0.2, 0.09 + p * 0.08, 0, TAU)); } c.globalAlpha = 1;
  }
  const g = c.createLinearGradient(0, -1.25, 0, -0.35); g.addColorStop(0, shade(F.hut, 0.22)); g.addColorStop(1, shade(F.hut, -0.25));
  c.save(); pfad(c, RUMPF); c.fillStyle = g; c.fill(); c.clip();
  linie(c, 0.03, "rgba(255,255,255,.14)", c => { c.moveTo(-1.3, -0.86); c.quadraticCurveTo(0, -0.95, 1.4, -0.84); c.moveTo(-1.2, -0.62); c.quadraticCurveTo(0, -0.82, 1.3, -0.62); });
  // Goldborte: Reling und Kiel
  const oben = c => { c.moveTo(1.5, -1.16); c.quadraticCurveTo(1.16, -0.98, 0.8, -1.0); c.quadraticCurveTo(0, -1.12, -0.74, -1.02); c.lineTo(-0.8, -1.26); c.lineTo(-1.34, -1.3); };
  linie(c, lw * 1 + 0.2, INK, oben); linie(c, lw + 0.1, F.gold, oben);
  linie(c, 0.03, "#fff3b0", c => { c.moveTo(0.8, -0.97); c.quadraticCurveTo(0, -1.09, -0.7, -0.99); });
  c.restore();
  for (const x of [-0.68, 0.74]) { // Kanonenluken
    circ(c, x, -0.7, 0.115); c.fillStyle = F.gold; c.fill(); stroke(c, lw * 0.55); circ(c, x, -0.7, 0.05); c.fillStyle = m === "angry" ? "#ff7a2e" : INK; c.fill();
  }
  pfad(c, RUMPF); stroke(c, lw);
  totenkopf(c, lw, m, t);
  if (m === "sad" && fein) { // Leck: das Schiff weint mit
    for (const [x, s] of [[-0.68, -1], [0.74, 1]]) for (let i = 0; i < 3; i++) { const p = (t * 0.9 + i / 3) % 1; form(c, "#58c8ff", lw * 0.35, c => c.arc(x + s * (0.12 + p * 0.5), -0.7 - 0.25 * p + 0.95 * p * p, 0.06, 0, TAU)); }
  }
}
function schaukel(c, m, t, H) {
  c.translate(H.x || 0, H.y || 0); c.translate(0, -0.5);
  c.rotate((H.rot || 0) + (m === "sad" ? -0.1 + 0.02 * Math.sin(t * 1.6) : m === "angry" ? 0.07 : (m === "happy" ? 0.075 : 0.035) * Math.sin(t * (m === "happy" ? 7 : 2.2)))); c.scale(0.92 * (H.flip || 1), 0.89); c.translate(0, 0.5);
}

// ---------- Haare ----------
const MAEHNE = c => { c.moveTo(-0.7, -0.75); c.bezierCurveTo(-1.35, -0.55, -1.02, -0.2, -1.22, 0.05); c.bezierCurveTo(-1.4, 0.3, -1.12, 0.42, -1.2, 0.62); c.bezierCurveTo(-1.0, 0.82, -0.72, 0.8, -0.5, 0.7); c.lineTo(0, 0); c.closePath(); };
const LOCKE = c => { c.moveTo(0.8, -0.55); c.bezierCurveTo(1.25, -0.4, 1.0, -0.12, 1.16, 0.06); c.quadraticCurveTo(1.12, 0.2, 0.9, 0.16); c.lineTo(0.6, -0.3); c.closePath(); };
function zopf(m, t) { // drei Glieder, die der Bewegung hinterherpendeln
  const a = (m === "happy" ? 0.35 : 0.13) * Math.sin(t * (m === "happy" ? 7 : 2.2) - 0.8) + (m === "angry" ? 0.55 : m === "sad" ? -0.12 : 0.18), g = [];
  let x = -1.05, y = 0.42;
  for (let i = 0; i < 3; i++) { const w = a * (1 + i * 0.35), s = 0.19 - i * 0.025; g.push([x, y, s, w]); x -= Math.sin(w) * 0.21; y += Math.cos(w) * 0.21; }
  return { g, ende: [x, y, a * 1.7] };
}
function zopfMalen(c, lw, m, t, weiss) {
  const { g, ende } = zopf(m, t), quaste = c => { const [x, y, w] = ende; c.save(); c.translate(x, y); c.rotate(w); c.moveTo(-0.07, -0.02); c.quadraticCurveTo(-0.19, 0.14, -0.02, 0.27); c.quadraticCurveTo(0.19, 0.14, 0.07, -0.02); c.closePath(); c.restore(); };
  if (weiss) { linie(c, lw * 3.2, "#fff", quaste); for (const [x, y, s] of g) linie(c, lw * 3.2, "#fff", c => c.arc(x, y, s, 0, TAU)); return; }
  form(c, F.hair, lw * 0.9, quaste);
  for (let i = 2; i >= 0; i--) { const [x, y, s, w] = g[i]; form(c, F.hair, lw * 0.9, c => c.ellipse(x, y, s * 1.02, s * 0.86, w, 0, TAU)); linie(c, lw * 0.5, shade(F.hair, 0.45), c => c.ellipse(x, y, s * 0.55, s * 0.45, w, Math.PI * 1.05, Math.PI * 1.55)); }
  const [x, y, w] = ende; c.save(); c.translate(x, y - 0.02); c.rotate(w); form(c, F.gold, lw * 0.6, c => c.rect(-0.12, -0.06, 0.24, 0.12)); c.restore();
}

// ---------- Kopf ----------
// Zusätzlich zu o (nur für Jubel und Meister): hut: { x, y, rot, flip } oder null (ohne Hut), klappe: -1 | 1 (Auge), lupf 0..1
function kopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, t = o.t || 0, m = o.mood || "", lw = Math.max(2, r * 0.085) / r, fein = r > 20;
  const H = o.hut === undefined ? {} : o.hut, seite = o.klappe || -1;
  const lug = m || o.blink ? 0 : ease(Math.sin((t % 6 - 4) / 1.4 * Math.PI) * (t % 6 > 4 && t % 6 < 5.4 ? 2.5 : 0));   // alle 6 s lugt sie kurz hervor
  const lupf = o.lupf ?? (m === "happy" ? 1 : lug * 0.68);
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round";
  // Sticker-Rand
  zopfMalen(c, lw, m, t, true);
  for (const f of [MAEHNE, LOCKE]) linie(c, lw * 3.2, "#fff", f);
  if (H) { c.save(); schaukel(c, m, t, H); takelage(c, lw, m, t, true); rumpf(c, lw, m, t, true); c.restore(); }
  circ(c, 0, 0, 1 + lw * 1.4); c.fillStyle = "#fff"; c.fill();
  form(c, shade(F.hair, -0.12), lw, MAEHNE); form(c, F.hair, lw, LOCKE);
  linie(c, lw * 0.6, shade(F.hair, 0.4), c => { c.moveTo(-1.1, -0.28); c.quadraticCurveTo(-1.18, -0.05, -1.17, 0.12); });
  zopfMalen(c, lw, m, t, false);
  // Haut
  circ(c, 0, 0, 1); c.fillStyle = INK; c.fill();
  c.save(); c.scale(dir, 1); circ(c, 0, 0, 1 - lw); c.fillStyle = skinGrad(c, F, 0, 0, 1); c.fill(); c.restore();
  gesicht(c, lw, m, t, o, dir, seite, lupf, fein);
  // Kopftuch, Haaransatz
  c.save(); circ(c, 0, 0, 1 - lw * 0.5); c.clip();
  form(c, F.hair, lw * 0.8, c => { c.moveTo(-1.1, -0.6); c.lineTo(-1.1, 0.3); c.quadraticCurveTo(-0.72, 0.2, -0.76, -0.1); c.quadraticCurveTo(-0.7, -0.3, -0.4, -0.45); c.lineTo(-0.4, -0.7); c.closePath(); });
  form(c, F.hair, lw * 0.8, c => { c.moveTo(1.1, -0.6); c.lineTo(1.1, 0.02); c.quadraticCurveTo(0.9, -0.05, 0.9, -0.2); c.lineTo(0.72, -0.5); c.closePath(); });
  form(c, F.tuch, lw * 0.9, c => { c.moveTo(-1.1, -0.28); c.quadraticCurveTo(0, -0.62, 1.1, -0.28); c.lineTo(1.1, -1.2); c.lineTo(-1.1, -1.2); c.closePath(); });
  if (!H || H.y) for (const [a, b] of [[-0.6, -0.6], [-0.2, -0.72], [0.22, -0.7], [0.62, -0.58], [0, -0.92], [-0.4, -0.85], [0.42, -0.86]]) { circ(c, a, b, 0.055); c.fillStyle = "#fff"; c.fill(); }
  c.restore();
  // Goldkreole
  const e = 0.12 * Math.sin(t * (m === "happy" ? 7 : 2.2)); c.save(); c.translate(-0.84, 0.24); c.rotate(e);
  linie(c, lw * 1.7, INK, c => c.arc(0, 0.16, 0.13, 0, TAU)); linie(c, lw * 0.75, F.gold, c => c.arc(0, 0.16, 0.13, 0, TAU)); c.restore();
  if (H) { c.save(); schaukel(c, m, t, H); takelage(c, lw, m, t, false, fein); rumpf(c, lw, m, t, false, fein); c.restore(); }
  if (lupf > 0.8) klappe(c, lw, seite, lupf);
  c.restore();
}
function klappe(c, lw, s, lupf) {
  const x = 0.14 + s * 0.28;
  c.save(); c.translate(x + s * 0.36 * lupf, mix(0, -0.45, lupf)); c.rotate(s * lupf * 0.45); c.scale(1 - 0.12 * lupf, 1 - 0.12 * lupf);
  form(c, INK, lw * 0.4, c => { c.moveTo(-0.29, -0.17); c.quadraticCurveTo(0, -0.31, 0.29, -0.17); c.bezierCurveTo(0.31, 0.16, 0.12, 0.29, 0, 0.29); c.bezierCurveTo(-0.12, 0.29, -0.31, 0.16, -0.29, -0.17); c.closePath(); });
  linie(c, lw * 0.45, "#6d78b8", c => { c.moveTo(-0.2, -0.1); c.quadraticCurveTo(0, -0.2, 0.2, -0.1); });
  linie(c, lw * 0.45, "#6d78b8", c => c.arc(-0.03, 0.02, 0.17, Math.PI * 0.65, Math.PI * 0.95));
  c.restore();
}
function auge(c, lw, x, m, o, dir, gross) {
  const es = 0.235 * gross, look = o.look ?? (dir > 0 ? 0 : Math.PI), lx = Math.cos(look) * dir, ly = Math.sin(look);
  pfad(c, c => c.ellipse(x, 0, es * 0.86, es, 0, 0, TAU)); c.fillStyle = "#fff"; c.fill();
  const px = x + lx * es * 0.3, py = ly * es * 0.38 + (m === "sad" ? es * 0.12 : 0), pr = es * (m === "sad" ? 0.6 : 0.5);
  c.save(); pfad(c, c => c.ellipse(x, 0, es * 0.86, es, 0, 0, TAU)); c.clip();
  circ(c, px, py, pr); c.fillStyle = INK; c.fill();
  circ(c, px - es * 0.17, py - es * 0.2, es * 0.19); c.fillStyle = "#fff"; c.fill(); circ(c, px + es * 0.17, py + es * 0.18, es * 0.09); c.fill();
  if (m === "angry") { form(c, shade(F.skin, -0.12), lw * 0.9, c => { c.moveTo(x - es * 1.2, -es * 1.2); c.lineTo(x + es * 1.2, -es * 1.2); c.lineTo(x + es * 1.2, -es * 0.72); c.lineTo(x - es * 1.2, -es * 0.02); c.closePath(); }); }
  c.restore(); pfad(c, c => c.ellipse(x, 0, es * 0.86, es, 0, 0, TAU)); stroke(c, lw * 0.65);
}
function gesicht(c, lw, m, t, o, dir, seite, lupf, fein) {
  const fx = 0.14, frei = fx - seite * 0.28, zu = fx + seite * 0.28;
  c.globalAlpha = m === "angry" ? 0.6 : 0.4; c.fillStyle = "#ff5f6e"; for (const s of [-1, 1]) { circ(c, fx + s * 0.46, 0.32, 0.14); c.fill(); } c.globalAlpha = 1;
  if (fein) { c.fillStyle = "#a85a32"; for (const s of [-1, 1]) for (const [a, b] of [[0.36, 0.28], [0.47, 0.34], [0.55, 0.26]]) { circ(c, fx + s * a, b, 0.024); c.fill(); } }
  // freies Auge
  if (o.blink) linie(c, lw * 0.9, INK, c => { c.moveTo(frei - 0.17, 0); c.lineTo(frei + 0.17, 0); });
  else if (m === "happy") linie(c, lw * 1.1, INK, c => c.arc(frei, 0.08, 0.18, Math.PI * 1.1, Math.PI * 1.9));
  else auge(c, lw, frei, m, o, dir, m === "sad" ? 1.05 : 1);
  // Auge unter der Klappe: kerngesund
  if (lupf > 0.15) {
    auge(c, lw, zu, "", o, dir, 1.1);
    if (m === "happy") linie(c, lw * 0.6, INK, c => { for (const a of [-0.5, 0, 0.5]) { const w = -Math.PI / 2 + a + seite * 0.35; c.moveTo(zu + Math.cos(w) * 0.25, Math.sin(w) * 0.27); c.lineTo(zu + Math.cos(w) * 0.32, Math.sin(w) * 0.35); } });
  }
  if (lupf <= 0.8) {
    linie(c, lw * 0.95, INK, c => { c.moveTo(zu + seite * 0.24, -0.1 - lupf * 0.35); c.lineTo(seite * 0.96, 0.04 - lupf * 0.2); c.moveTo(zu - seite * 0.24, -0.14 - lupf * 0.35); c.lineTo(zu - seite * 0.38, -0.5); });
    klappe(c, lw, seite, lupf);
  }
  // Braue über dem freien Auge
  if (m !== "happy") { const k = (m === "angry" ? 0.13 : m === "sad" ? -0.1 : -0.03) * -seite; const by = m === "angry" ? -0.24 : -0.34; linie(c, lw * 1.35, shade(F.hair, -0.45), c => { c.moveTo(frei - 0.19, by + k); c.lineTo(frei + 0.19, by - k); }); }
  if (m === "sad") { // Tränen fließen unter der Klappe hervor
    const f = c => { c.moveTo(zu - 0.1, 0.22); c.lineTo(zu + 0.1, 0.22); c.quadraticCurveTo(zu + 0.06, 0.5, zu + 0.12, 0.68); c.quadraticCurveTo(zu, 0.86, zu - 0.12, 0.68); c.quadraticCurveTo(zu - 0.05, 0.5, zu - 0.1, 0.22); c.closePath(); };
    form(c, "#6fd2ff", lw * 0.55, f); const p = (t * 0.8) % 1; c.globalAlpha = 0.9; linie(c, lw * 0.5, "#fff", c => { c.moveTo(zu - 0.02, 0.3 + p * 0.28); c.lineTo(zu - 0.02, 0.38 + p * 0.28); }); c.globalAlpha = 1;
    klappe(c, lw, seite, 0);
  }
  mund(c, lw, m, t, fx, fein);
}
function mund(c, lw, m, t, x, fein) {
  const zahn = (a, b, w, h, col) => form(c, col, lw * 0.4, c => c.rect(a, b, w, h));
  if (m === "happy") {
    const y = 0.32, M = c => { c.moveTo(x - 0.38, y); c.quadraticCurveTo(x, y + 0.1, x + 0.38, y - 0.02); c.bezierCurveTo(x + 0.36, y + 0.62, x - 0.34, y + 0.62, x - 0.38, y); c.closePath(); };
    c.save(); pfad(c, M); c.fillStyle = F.mund; c.fill(); c.clip(); form(c, "#ff7d8e", 0, c => c.ellipse(x + 0.02, y + 0.46, 0.2, 0.14, 0, 0, TAU));
    zahn(x - 0.32, y - 0.1, 0.2, 0.22, "#fff"); zahn(x - 0.12, y - 0.1, 0.17, 0.25, "#fff"); zahn(x + 0.15, y - 0.1, 0.18, 0.23, F.gold); c.restore(); pfad(c, M); stroke(c, lw * 0.9);
  } else if (m === "sad") {
    const z = 0.015 * Math.sin(t * 9); linie(c, lw, INK, c => { c.moveTo(x - 0.05, 0.62 + z); c.quadraticCurveTo(x + 0.13, 0.4, x + 0.32, 0.6 - z); }); linie(c, lw * 0.7, INK, c => { c.moveTo(x + 0.06, 0.68); c.lineTo(x + 0.2, 0.68); });
  } else if (m === "angry") {
    const M = c => { c.moveTo(x - 0.28, 0.42); c.quadraticCurveTo(x, 0.32, x + 0.3, 0.38); c.quadraticCurveTo(x + 0.34, 0.6, x + 0.26, 0.64); c.quadraticCurveTo(x, 0.54, x - 0.26, 0.66); c.closePath(); };
    c.save(); pfad(c, M); c.fillStyle = "#fff"; c.fill(); c.clip(); form(c, F.gold, 0, c => c.rect(x + 0.09, 0.3, 0.12, 0.2)); linie(c, lw * 0.45, INK, c => { c.moveTo(x - 0.3, 0.52); c.quadraticCurveTo(x, 0.43, x + 0.34, 0.5); for (const a of [-0.13, -0.02, 0.09, 0.21]) { c.moveTo(x + a, 0.3); c.lineTo(x + a, 0.7); } }); c.restore(); pfad(c, M); stroke(c, lw * 0.85);
  } else { // schiefes Schlitzohr-Grinsen mit Goldzahn
    const M = c => { c.moveTo(x - 0.24, 0.44); c.quadraticCurveTo(x + 0.08, 0.52, x + 0.36, 0.3); c.quadraticCurveTo(x + 0.3, 0.68, x + 0.02, 0.64); c.quadraticCurveTo(x - 0.16, 0.6, x - 0.24, 0.44); c.closePath(); };
    c.save(); pfad(c, M); c.fillStyle = F.mund; c.fill(); c.clip(); zahn(x - 0.12, 0.36, 0.14, 0.2, "#fff"); zahn(x + 0.12, 0.34, 0.15, 0.2, F.gold); c.restore(); pfad(c, M); stroke(c, lw * 0.85);
  }
}

// ---------- Beiwerk ----------
function fisch(c, x, y, s, w, t = 0) { // kleiner, verdutzter Fisch
  c.save(); c.translate(x, y); c.rotate(w); c.lineJoin = "round"; const f = Math.sin(t * 12) * 0.25;
  form(c, shade(F.fisch, -0.15), s * 0.16, c => { c.moveTo(-s * 0.7, 0); c.lineTo(-s * 1.45, -s * (0.55 + f)); c.lineTo(-s * 1.2, 0); c.lineTo(-s * 1.45, s * (0.55 - f)); c.closePath(); });
  form(c, F.fisch, s * 0.16, c => c.ellipse(0, 0, s, s * 0.62, 0, 0, TAU));
  linie(c, s * 0.18, "#fff", c => { c.moveTo(-s * 0.25, -s * 0.45); c.quadraticCurveTo(-s * 0.05, 0, -s * 0.25, s * 0.45); });
  circ(c, s * 0.45, -s * 0.12, s * 0.23); c.fillStyle = "#fff"; c.fill(); stroke(c, s * 0.09); circ(c, s * 0.5, -s * 0.1, s * 0.1); c.fillStyle = INK; c.fill();
  c.restore();
}
function tropfen(c, x, y, s) { form(c, "#8fe6ff", s * 0.35, c => c.arc(x, y, s, 0, TAU)); circ(c, x - s * 0.3, y - s * 0.3, s * 0.28); c.fillStyle = "#fff"; c.fill(); }
function wasserband(c, x0, x1, y, tief, t, a = 8) { // Wasser mit Wellenkante
  const kante = c => { for (let x = x0; x <= x1; x += 6) c.lineTo(x, y + Math.sin(x * 0.07 + t * 5) * a * 0.5); };
  c.beginPath(); kante(c); c.lineTo(x1, y + tief); c.lineTo(x0, y + tief); c.closePath(); const g = c.createLinearGradient(0, y, 0, y + tief); g.addColorStop(0, F.see); g.addColorStop(1, F.tief); c.fillStyle = g; c.fill();
  c.beginPath(); kante(c); c.lineWidth = a * 1.1; c.strokeStyle = INK; c.stroke(); c.lineWidth = a * 0.6; c.strokeStyle = "#fff"; c.stroke();
}
// Die Welle: Kamm bei (x, G - h), rollt nach +x; sie freut sich sichtlich mit
function welle(c, x, G, h, t, a = 1) {
  const L = 130 + h * 1.25, lw = 7;
  const W = c => {
    c.moveTo(x - L, G); c.bezierCurveTo(x - L * 0.55, G, x - h * 0.55 - 20, G - h * 0.98, x, G - h);
    c.bezierCurveTo(x + h * 0.42, G - h * 1.0, x + h * 0.72, G - h * 0.8, x + h * 0.66, G - h * 0.5);
    c.bezierCurveTo(x + h * 0.56, G - h * 0.72, x + h * 0.27, G - h * 0.74, x + h * 0.24, G - h * 0.42);
    c.bezierCurveTo(x + h * 0.24, G - h * 0.14, x + h * 0.44, G, x + h * 0.8, G); c.closePath();
  };
  c.save(); c.globalAlpha *= a; c.lineJoin = c.lineCap = "round";
  c.beginPath(); c.rect(x - 900, G - 500, 1800, 505); c.clip();
  linie(c, lw * 2.6, "#fff", W); const g = c.createLinearGradient(0, G - h, 0, G); g.addColorStop(0, "#5ff0ee"); g.addColorStop(0.45, F.see); g.addColorStop(1, F.tief);
  c.save(); pfad(c, W); c.fillStyle = g; c.fill(); c.clip();
  for (const [q, al] of [[0.8, 0.5], [0.58, 0.35], [0.36, 0.25]]) linie(c, 5 + h * 0.03, `rgba(255,255,255,${al})`, c => { c.moveTo(x - L * q * 1.05, G); c.bezierCurveTo(x - L * q * 0.55, G - h * 0.05, x - h * 0.5 * q, G - h * 0.92 * q, x + h * 0.12 * q, G - h * 0.92 * q); });
  // Schaumkappe
  form(c, "#fff", 0, c => { c.moveTo(x - h * 0.55, G - h * 1.1); c.lineTo(x - h * 0.42, G - h * 0.8);
    const P = [[-0.42, 0.8], [-0.2, 0.86], [0.02, 0.84], [0.24, 0.82], [0.44, 0.72], [0.58, 0.52], [0.8, 0.42]];
    for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [d, e] = P[i], w = Math.sin(t * 6 + i * 2) * 0.02; c.quadraticCurveTo(x + h * ((a + d) / 2 - 0.05), G - h * ((b + e) / 2 - 0.13 + w), x + h * d, G - h * e); }
    c.lineTo(x + h, G - h * 1.1); c.closePath(); });
  c.restore(); pfad(c, W); stroke(c, lw);
  // Gesicht
  if (h > 55) {
    const s = h * 0.1, y = G - h * 0.5;
    for (const e of [-0.27, 0.0]) { form(c, "#fff", s * 0.32, c => c.ellipse(x + h * e, y, s * 0.85, s * 1.1, 0, 0, TAU)); circ(c, x + h * e + s * 0.3, y - s * 0.2, s * 0.5); c.fillStyle = INK; c.fill(); }
    form(c, F.tief, s * 0.32, c => { c.moveTo(x - h * 0.24, y + s * 1.7); c.quadraticCurveTo(x - h * 0.1, y + s * 2.1, x + h * 0.05, y + s * 1.5); c.quadraticCurveTo(x - h * 0.03, y + s * 3.4, x - h * 0.24, y + s * 1.7); c.closePath(); });
  }
  // Gischt am Fuß
  for (let i = 0; i < 6; i++) { const q = Math.abs(Math.sin(t * 7 + i * 1.9)); form(c, "#fff", 4, c => c.arc(x + h * 0.34 + i * (7 + h * 0.07), G - 4 - q * (12 - i * 2), 15 - i * 1.8, 0, TAU)); }
  c.restore();
}
function gegner(c, x, y, r, n) { // schlichter grauer Kopf; n: "" | staunt | luft (hält die Luft an) | nass
  c.save(); c.lineCap = c.lineJoin = "round"; circ(c, x, y, r * 1.12); c.fillStyle = "#fff"; c.fill(); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, "#d3d8e4"); g.addColorStop(1, "#8f97aa");
  circ(c, x, y, r - 2); c.fillStyle = g; c.fill(); stroke(c, r * 0.085); const f = x - r * 0.14;
  for (const s of [-1, 1]) {
    if (n === "luft") linie(c, 5, INK, c => { c.moveTo(f + s * 6, y - 4); c.lineTo(f + s * 22, y - 11); c.moveTo(f + s * 6, y - 4); c.lineTo(f + s * 22, y + 3); });
    else { form(c, "#fff", 3.5, c => c.ellipse(f + s * 15, y - 2, 11, n === "staunt" ? 16 : 13, 0, 0, TAU)); circ(c, f + s * 15 + (n === "nass" ? 5 : -4), y + (n === "staunt" ? -7 : 0), 5.5); c.fillStyle = INK; c.fill(); }
    if (n === "luft") form(c, "#aeb6c8", 4, c => c.arc(f + s * 17, y + 22, 13, s > 0 ? -1.4 : 1.2, s > 0 ? 2 : 4.5));
  }
  if (n === "luft") { circ(c, f, y + 23, 4); c.fillStyle = INK; c.fill(); } else if (n) form(c, INK, 0, c => c.ellipse(f, y + 25, 7, n === "staunt" ? 10 : 5, 0, 0, TAU)); else linie(c, 4.5, INK, c => { c.moveTo(f - 9, y + 24); c.lineTo(f + 9, y + 24); });
  c.restore();
}
const planke = (c, x, y, w) => { c.save(); c.translate(x, y); c.rotate(w); form(c, "#b86a2c", 5, c => { c.moveTo(-44, -5); c.lineTo(38, -5); c.quadraticCurveTo(52, -7, 56, -15); c.quadraticCurveTo(56, 6, 36, 7); c.lineTo(-44, 7); c.closePath(); }); linie(c, 2.5, "#e8a45c", c => { c.moveTo(-36, -1); c.lineTo(34, -1); }); c.restore(); };

// ---------- Super: Flut ----------
const T = 2.0, START = 520, KIPP = 1500;   // Dauer des Ablaufs in s, Aufsitzen, Kipppunkt (Torlinie minus 150)
function superSzene(c, k, B) {
  const { W, G, GOAL_W } = B, t = k * T, gl = W - GOAL_W;
  c.save(); if (B.dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
  c.lineJoin = c.lineCap = "round";
  const auf = ease(k / 0.09), lauf = cl((k - 0.07) / 0.63), kipp = cl((k - 0.7) / 0.1), nach = cl((k - 0.8) / 0.2);
  const x = mix(START, KIPP, lauf) + kipp * 90, hoch = 55 + 150 * Math.pow(lauf, 1.5), h = hoch * (0.35 + 0.65 * auf) * (1 - 0.72 * ease(kipp)) * (1 - nach);
  // nasse Spur: dünner Wasserfilm mit Schaumkante, der hinter der Welle versickert
  const s0 = Math.max(START - 90, x - 700), s1 = x - 40;
  if (k > 0.03) {
    c.save(); c.globalAlpha = 1 - nach * 0.7; const g = c.createLinearGradient(s0, 0, s1, 0); g.addColorStop(0, "rgba(31,195,220,.15)"); g.addColorStop(1, "rgba(31,195,220,.95)");
    form(c, g, 0, c => { c.moveTo(s0, G + 4); for (let q = s0; q <= s1; q += 12) c.lineTo(q, G - 4 - 20 * ((q - s0) / 700) + Math.sin(q * 0.05 - t * 6) * 4); c.lineTo(s1, G + 4); c.closePath(); });
    c.beginPath(); for (let q = s0 + 60; q <= s1; q += 12) c.lineTo(q, G - 4 - 20 * ((q - s0) / 700) + Math.sin(q * 0.05 - t * 6) * 4); c.lineWidth = 6; c.strokeStyle = "rgba(255,255,255,.85)"; c.stroke();
    for (let i = 0; i < 7; i++) { const q = x - 180 - i * 75; if (q > s0) { c.globalAlpha = (1 - i / 7) * (1 - nach); tropfen(c, q, G - 34 - Math.abs(Math.sin(t * 6 + i * 1.7)) * 40, 7 - i * 0.5); } }
    c.restore();
  }
  // Verteidiger: wird ein Stück mitgeschoben und bekommt nasse Füße
  const vx = 1350 + 95 * ease((lauf - 0.72) / 0.2), v = () => { gegner(c, vx, G - 54, 54, lauf < 0.35 ? "" : lauf < 0.78 ? "staunt" : k < 0.79 ? "luft" : "nass"); if (k > 0.78) for (let i = 0; i < 4; i++) tropfen(c, vx - 50 + i * 34, G - 110 + ((nach * 2.3 + i * 0.37) % 1) * 90 * (i % 3 ? 1 : 1.1), 6); };
  const vorn = x < vx - 40; if (!vorn) v();
  // Welle
  if (k > 0.02 && h > 12) {
    if (kipp > 0) { c.save(); c.beginPath(); c.rect(0, 0, W - 6, 720); c.clip(); }
    welle(c, x, G, h, t); if (kipp > 0) c.restore();
  }
  // Schützin
  kopf(c, 420, G - 54 - (k > 0.8 ? Math.abs(Math.sin(nach * 9)) * 46 : 0), 54, { dir: 1, look: k > 0.8 ? 0 : -0.15, mood: k < 0.1 ? "angry" : k < 0.75 ? "" : "happy", t: 1 + t });
  if (vorn) v();
  if (vorn && x > 1200) for (let i = 0; i < 6; i++) form(c, "#fff", 4, c => c.arc(vx - 58 + i * 23, G - 2 - Math.abs(Math.sin(t * 8 + i)) * 8, 13, 0, TAU));
  // Mitreisender Fisch
  if (lauf > 0.15 && kipp < 1) { const p = (t * 1.25) % 1, q = x - h * 0.75 - 60; fisch(c, q - 40 + p * 90, G - h * 0.45 - Math.sin(p * Math.PI) * 95, 17, -0.9 + p * 1.9, t); }
  // Überflutetes Tor
  const flut = ease((k - 0.77) / 0.1), wy = G - 92 * flut;
  let bx, by;
  if (kipp <= 0) { bx = x; by = Math.min(G - 24, G - h - 34); if (k < 0.07) { bx = mix(490, START, k / 0.07); } }
  else if (kipp < 1) { bx = mix(KIPP, gl + 52, kipp); by = mix(G - hoch - 34, G - 110, kipp * kipp); }
  else { bx = gl + 56 + Math.sin(nach * 8) * 6; by = wy - 6 + Math.sin(nach * 11) * 5; }
  const ball = () => drawBall(c, "klassik", bx, by, 24, bx / 60);
  if (kipp <= 0 && k > 0.05) planke(c, x + 2, G - h - 4, -0.05 + 0.1 * Math.sin(t * 7));
  if (kipp > 0 && kipp < 1) planke(c, x - 40, G - hoch * (1 - kipp * 0.6) - 60 * kipp, -kipp * 1.6);
  ball();
  if (kipp > 0.4) {
    const p = cl((k - 0.75) / 0.25);
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 8), d = 40 + 150 * Math.sqrt(p); c.globalAlpha = 1 - p * p; tropfen(c, gl + 30 + Math.cos(a) * d, G - 60 + Math.sin(a) * d + 90 * p * p, 11 - i % 3 * 2.5); } c.globalAlpha = 1;
  }
  if (flut > 0) {
    c.save(); c.beginPath(); c.rect(gl + 4, 0, GOAL_W - 12, G); c.clip(); c.globalAlpha = 0.88; wasserband(c, gl - 10, W, wy + 8, G - wy, t, 9); c.globalAlpha = 1;
    for (const [a, b, s] of [[24, 40, 5], [40, 62, 7], [84, 30, 4]]) { circ(c, gl + a, wy + b - nach * 10, s); c.lineWidth = 2.5; c.strokeStyle = "rgba(255,255,255,.8)"; c.stroke(); } c.restore();
    if (nach > 0) { const p = cl(nach / 0.95); fisch(c, gl - 50 + 140 * p, wy - Math.sin(p * Math.PI) * 170 + 26, 19, -1 + p * 2.3, t); }
  }
  c.restore();
}

// ---------- Jubel ----------
function torreaktion(c, r, k, dir = 1) { // Seegang: sie tanzt auf der Welle, der Hut hüpft vom Kopf, die Klappe wechselt im Takt das Auge
  const ph = k * TAU * 1.5, hop = Math.abs(Math.sin(ph)), t = k * 2, ein = ease(k / 0.12) * (1 - ease((k - 0.9) / 0.1) * 0.3);
  c.save(); c.scale(dir, 1); c.lineJoin = c.lineCap = "round";
  const y = r * 0.42 - hop * r * 0.35, takt = Math.floor(k * 3 + 0.001) % 2;
  c.save(); c.translate(Math.sin(ph) * r * 0.12, y); c.rotate(Math.sin(ph) * 0.22);
  kopf(c, 0, 0, r, { dir: 1, look: 0, mood: "happy", t, klappe: takt ? 1 : -1, lupf: 0, hut: { y: -hop * 0.5 * ein - 0.001, rot: Math.sin(ph) * 0.2 } }); c.restore();
  wasserband(c, -r * 1.7, r * 1.7, r * 1.22 - ein * r * 0.16, r * 1.3, t, r * 0.13);
  for (let i = 0; i < 6; i++) { const p = (k * 2.2 + i * 0.29) % 1, s = i % 2 ? 1 : -1; tropfen(c, s * r * (0.7 + p * 0.75), r * 1.0 - Math.sin(p * Math.PI) * r * (0.7 + 0.2 * (i % 3)), r * 0.075); }
  c.restore();
}
function konfetti(c, x, y, r, i, w) { c.save(); c.translate(x, y); c.rotate(w); form(c, [F.gold, F.rot, "#fff", F.see][i % 4], r * 0.03, c => i % 4 ? c.rect(-r * 0.09, -r * 0.06, r * 0.18, r * 0.12) : c.arc(0, 0, r * 0.11, 0, TAU)); c.restore(); }
function meister(c, r, k, dir = 1) { // Der Hut sticht in See: er fliegt hoch, landet als echtes Schiff, sie springt an Bord und läuft in den Hafen der Meister ein
  c.save(); c.scale(dir, 1); c.lineJoin = c.lineCap = "round"; const t = k * 3;
  const flug = ease(k / 0.35), gross = mix(1, 1.5, flug), see = r * 1.62, wo = Math.sin(t * 4) * r * 0.05, sprung = cl((k - 0.42) / 0.23), da = sprung >= 1;
  // Glanz dahinter
  if (da) { const a = ease((k - 0.65) / 0.12); c.save(); c.globalAlpha = 0.3 * a; c.fillStyle = "#ffe27a"; c.translate(0, -r * 0.3); c.rotate(k * 0.8); for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.4, -r * 4.4); c.lineTo(r * 0.4, -r * 4.4); c.fill(); } c.restore(); }
  const schiff = teil => { // Hut-Koordinaten: Rumpfmitte bei -0.75
    const y0 = mix(0, see - r * 0.08 + 0.42 * r * gross, flug) - Math.sin(flug * Math.PI) * r * 1.0 + (da ? wo : 0);
    c.save(); c.translate(0, y0); c.scale(r * gross, r * gross); c.translate(0, -0.6); c.rotate(Math.sin(flug * Math.PI) * -0.35 + (flug >= 1 ? 0.05 * Math.sin(t * 4) : 0)); c.translate(0, 0.6);
    const lw = 0.085 / Math.sqrt(gross), m = da ? "happy" : "";
    if (teil & 1) { const w = ease(sprung); c.save(); c.translate(0, -1); c.scale(1 + 0.75 * w, 1 + 1.35 * w); c.translate(0, 1); takelage(c, lw / (1 + w), m, t, true); takelage(c, lw / (1 + w), m, t, false, true); c.restore(); }
    if (teil & 2) { rumpf(c, lw, m, t, true); rumpf(c, lw, m, t, false, true); }
    c.restore();
  };
  const hx = 0, hy = da ? -r * 0.34 + wo : mix(r * 0.55, -r * 0.34, sprung) - Math.sin(sprung * Math.PI) * r * 1.5;
  const gold = () => { if (da) for (let i = 0; i < 15; i++) { const q = i < 9 ? i - 4 : (i - 9 - 2.5) * 1.3, a = q * r * 0.36, b = r * (i < 9 ? 0.72 : 0.5) + wo + Math.abs(q) * 0.03 * r; form(c, F.gold, r * 0.06, c => c.arc(a, b, r * 0.2, 0, TAU)); linie(c, r * 0.05, "#fff3b0", c => c.arc(a, b, r * 0.11, 3.2, 4.8)); } };
  const K = () => kopf(c, hx, hy, r * mix(1, 0.86, sprung), { dir: 1, look: flug < 1 ? -1.2 : 0, mood: k < 0.42 ? "" : "happy", t, hut: null });
  if (flug < 0.35) { K(); schiff(3); } else { schiff(1); if (sprung > 0) { K(); gold(); schiff(2); } else { schiff(2); } if (sprung <= 0) K(); }
  if (flug > 0.3) wasserband(c, -r * 2.4, r * 2.4, see - r * 0.05 + (1 - ease((flug - 0.3) / 0.5)) * r, r * 1.2, t, r * 0.14);
  if (da) for (let i = 0; i < 16; i++) { const p = cl((k - 0.65) / 0.35 * 1.15), s = i % 2 ? 1 : -1, v = 0.5 + (i * 0.37 % 1); konfetti(c, s * r * (0.9 + p * v * 1.1), r * 0.7 - p * r * 3.9 * v + p * p * r * 1.3, r, i, i + p * 5); }
  c.restore();
}
/** Preis fürs Abwehren, über den Kopf des Verteidigers gezeichnet: zappelnder Fisch und Tropfen (Kopf bei 0,0, k 0..1) */
function preis(c, r, k, dir = 1) {
  c.save(); c.scale(dir, 1); const t = k * 1.2;
  for (let i = 0; i < 5; i++) tropfen(c, (i - 2) * r * 0.45, -r * 0.7 + ((k * 3 + i * 0.37) % 1) * r * 1.7, r * 0.09);
  fisch(c, 0, -r * (1.25 + 0.2 * Math.abs(Math.sin(t * 14))), r * 0.42, 0.25 * Math.sin(t * 14), t); c.restore();
}

export default {
  id: "piratin", name: "Klabauta", superName: "Flut",
  idee: "Ihr Piratenhut ist ein ganzes Schiff: Segel, Fahne und Totenkopf machen jede Laune mit. Und unter der Augenklappe steckt ein kerngesundes Auge, sie schummelt nur.",
  regel: "Der Ball surft auf einer Welle, die über den Boden rollt (Tempo Abstand / 1,25 s, mindestens 420, höchstens 800, davor 0,14 s Anschwellen). Der Kamm wächst von 55 auf 205, 150 vor der Torlinie bricht er und spült den Ball in 0,2 s flach ins Tor.",
  abwehr: "Früh reicht der Kopf am Boden, spät muss man springen. Die Welle allein schiebt nur bis zu 95 Richtung Tor. Preis fürs Berühren des Balls: Fisch auf dem Kopf und Wasser in den Schuhen, 1,2 s lang 35 % langsamer.",
  kopf, super: superSzene, torreaktion, meister, preis,
};
