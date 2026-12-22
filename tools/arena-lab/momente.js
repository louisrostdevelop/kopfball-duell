// Tor-Moment und Super-Moment: reine Zeichnung über dem laufenden Spiel (die Simulation läuft weiter, nichts hält an)
import { W, G, COL, SUPERS } from "/js/content/config.js";
import { drawHead } from "/js/ui/render/art.js";
import { displayFont } from "/js/content/i18n.js";
import { INK, TAU, back, clamp, eo, glow, rng, shade, smooth } from "./kit.js";

const TEAM = [COL.p1, COL.p2];
export const moment = { kind: "", t: 9, i: 0, x: 0, y: 0, k: "fire", text: "" };
export function start(kind, o) { Object.assign(moment, { kind, t: 0, ...o }); spur.length = 0; }
export const stop = () => { moment.kind = ""; moment.t = 9; spur.length = 0; };
const spur = [];

function text(c, txt, x, y, size, col, rot, sc) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.transform(1, 0, -0.14, 1, 0, 0); c.font = `${size}px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  c.lineWidth = size * 0.3; c.strokeStyle = "#fff"; c.strokeText(txt, 0, 0); c.lineWidth = size * 0.17; c.strokeStyle = INK; c.strokeText(txt, 0, 0); c.fillStyle = INK; c.fillText(txt, size * 0.05, size * 0.07);
  const g = c.createLinearGradient(0, -size * 0.4, 0, size * 0.4); g.addColorStop(0, shade(col, 0.45)); g.addColorStop(0.48, col); g.addColorStop(0.52, shade(col, -0.12)); g.addColorStop(1, shade(col, -0.22)); c.fillStyle = g; c.fillText(txt, 0, 0); c.restore();
}
/** Gezackter Comic-Stern */
function zacken(c, x, y, r1, r2, n, rot, seed = 3) { const r = rng(seed); c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot + k * Math.PI / n, q = k % 2 ? r1 : r2 * r(0.78, 1.12); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
/** Tempolinien vom Bildrand auf einen Punkt zu */
function linien(c, x, y, innen, a, col, seed, n = 54) { const r = rng(seed); c.fillStyle = col; c.globalAlpha = a; c.beginPath(); for (let k = 0; k < n; k++) { const an = k / n * TAU + r(-0.04, 0.04), w = r(0.008, 0.03), q = innen * r(0.85, 1.35); c.moveTo(x + Math.cos(an) * q, y + Math.sin(an) * q); c.lineTo(x + Math.cos(an - w) * 2300, y + Math.sin(an - w) * 2300); c.lineTo(x + Math.cos(an + w) * 2300, y + Math.sin(an + w) * 2300); } c.fill(); c.globalAlpha = 1; }

/** Kamera: greift in Zoom und Ziel der echten Kamera ein */
export function kamera(cam, st, dt) {
  const m = moment; if (!m.kind) return; m.t += dt;
  if (m.kind === "goal") {
    if (m.t > 2.2) return; const k = m.t < 0.55 ? 1.42 - 0.1 * smooth((m.t - 0.1) / 0.45) : 1.32 - 0.24 * smooth((m.t - 0.55) / 0.4);
    cam.z = k; cam.x = m.t < 0.55 ? m.x : m.x + (W / 2 - m.x) * smooth((m.t - 0.55) / 0.4); cam.y = m.y - 60;
  } else {
    if (m.t > 0.75) return; const p = st.p[m.i], k = smooth(m.t / 0.1) * (1 - smooth((m.t - 0.34) / 0.3)); cam.z = 1 + 0.16 * k; cam.x = p.x + (W / 2 - p.x) * (1 - k); cam.y = p.y - 40;
  }
}
/** Hinter Toren und Spielern: abdunkeln, Strahlen, Zackenstern */
export function hinterTor(c, st) {
  const m = moment, t = m.t; if (!m.kind) return; const col = m.kind === "goal" ? TEAM[m.i] : SUPERS[m.k].col;
  if (m.kind === "goal") {
    const d = clamp(1 - (t - 0.35) / 0.5, 0, 1) * 0.62; if (d > 0) { c.fillStyle = `rgba(10,18,48,${d})`; c.fillRect(-400, -700, W + 800, 1700); linien(c, m.x, m.y, 250, d * 0.9, "#fff", 3 + Math.floor(t * 24)); }
    if (t < 0.9) { const q = back(t / 0.16) * (1 + t * 0.35), a = clamp((0.9 - t) / 0.3, 0, 1); c.globalAlpha = a; for (const [r1, r2, f] of [[196, 300, INK], [184, 284, "#fff"], [150, 226, COL.gold], [104, 164, col]]) { zacken(c, m.x, m.y, r1 * q, r2 * q, 13, 0.1); c.fillStyle = f; c.fill(); } c.globalAlpha = 1; }
  } else {
    const d = clamp(t / 0.06, 0, 1) * clamp(1 - (t - 0.36) / 0.4, 0, 1) * 0.72; if (d > 0) { c.fillStyle = `rgba(10,18,48,${d})`; c.fillRect(-400, -700, W + 800, 1700); const p = st.p[m.i]; linien(c, p.x, p.y, 150, d * 0.85, col, 5 + Math.floor(t * 24), 44); if (t < 0.5) glow(c, p.x, p.y, 240, "255,220,120", 0.8 * d); }
  }
}
/** Neue Flamme statt des Leuchtschweifs (nur Feuerball) */
export const flammt = st => moment.kind === "super" && st.b.fx === "fire";
/** Hinter den Spielern: Flammenspur am Ball */
export function hinten(c, st) { if (flammt(st)) flamme(c, st, moment.t); }
/** Ball als Comic-Flamme: drei Lagen mit Kontur statt reinem Leuchten; am Boden bleibt eine Brandspur */
function flamme(c, st, t) {
  const b = st.b; if (!b.fx) return; spur.push([b.x, b.y, t]); if (spur.length > 17) spur.shift(); if (spur.length < 3) return;
  const n = spur.length, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
  c.fillStyle = "rgba(255,170,60,.35)"; c.beginPath(); c.ellipse(b.x - ux * 90, G + 2, 230, 15, 0, 0, TAU); c.fill();
  const zunge = (w, len) => { c.beginPath(); c.arc(b.x, b.y, w, Math.atan2(uy, ux) - Math.PI / 2, Math.atan2(uy, ux) + Math.PI / 2); for (const s of [1, -1]) { const idx = s > 0 ? [...Array(n).keys()].reverse() : [...Array(n).keys()]; for (const j of idx) { const u = (n - 1 - j) / (n - 1); if (u > len) continue; const [x, y] = spur[j], q = w * (1 - u / len) ** 0.75 * (1 + (j % 2 ? 0.34 : -0.12) * Math.min(1, u * 4)) + Math.sin(t * 50 + j * 2) * 3 * u; c.lineTo(x - uy * q * s, y + ux * q * s); } } c.closePath(); };
  c.lineJoin = "round"; zunge(48, 1); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#ff4a1c"; c.fill(); zunge(38, 0.8); c.fillStyle = "#ff9a26"; c.fill(); zunge(29, 0.56); c.fillStyle = "#ffe14d"; c.fill(); zunge(22, 0.3); c.fillStyle = "#fffbe0"; c.fill();
  // abgerissene Flämmchen
  for (let k = 0; k < 5; k++) { const j = Math.floor(((k * 0.618 + t * 1.5) % 1) * (n - 1)), [x, y] = spur[j], q = 6 + (k % 3) * 4; zacken(c, x, y - 42 - k * 7, q * 0.6, q * 1.5, 4, k, k + 2); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.fillStyle = k % 2 ? "#ff9a26" : "#ffe14d"; c.fill(); }
}
/** Vor den Spielern: Stoßwelle, Schriftzug, Kopf des Schützen, Konfettikanonen */
export function vorne(c, st, V) {
  const m = moment, t = m.t; if (!m.kind) return; const col = m.kind === "goal" ? TEAM[m.i] : SUPERS[m.k].col;
  if (t < 0.6) { const q = eo(t / 0.5), a = 1 - t / 0.6; for (const [w, f] of [[34, INK], [20, "#fff"]]) { c.lineWidth = w * a; c.strokeStyle = f; c.beginPath(); c.arc(m.x, m.y, 60 + q * 640, 0, TAU); c.stroke(); } }
  if (m.kind === "goal") konfetti(c, t, V, col);
}
/** Bildschirm-Ebene (Bildschirmpunkte): Einblendungen, unabhängig vom Zoom */
export function schirm(c, w, h, st) {
  const m = moment, t = m.t; if (!m.kind) return; const s = w / 1280, col = m.kind === "goal" ? TEAM[m.i] : SUPERS[m.k].col;
  if (m.kind === "goal") {
    if (t > 0.3 && t < 2) {
      const e = t - 0.3, an = eo(e / 0.16), ab = smooth((t - 1.6) / 0.3), y = h * 0.32, d = m.i ? -1 : 1;
      // Band in Teamfarbe quer durchs Bild
      c.save(); c.translate(w / 2 + d * (an - 1) * w + d * ab * w * 1.4, y); c.transform(1, -0.045 * d, 0, 1, 0, 0); for (const [hh, f] of [[142, INK], [132, "#fff"], [116, shade(col, -0.18)]]) { c.fillStyle = f; c.fillRect(-w, -hh * s / 2, w * 2, hh * s); } c.fillStyle = "rgba(255,255,255,.16)"; for (let k = -14; k < 15; k++) { const x = k * 96 * s + (t * 260 * s) % (96 * s); c.beginPath(); c.moveTo(x, -58 * s); c.lineTo(x + 38 * s, -58 * s); c.lineTo(x + 8 * s, 58 * s); c.lineTo(x - 30 * s, 58 * s); c.fill(); } c.restore();
      // Buchstaben knallen einzeln herein
      const L = [...m.text], bw = 118 * s, x0 = w / 2 + (m.i ? -1 : 1) * 80 * s - (L.length - 1) * bw / 2; c.globalAlpha = 1 - ab;
      L.forEach((z, k) => { const q = (e - k * 0.055) / 0.17; if (q <= 0) return; text(c, z, x0 + k * bw, y - Math.abs(Math.sin(Math.max(0, e - 0.5) * 7 - k * 0.6)) * 13 * s * (e > 0.5 ? 1 : 0), 172 * s, k === L.length - 1 ? "#ffe14d" : "#ffffff", (k % 2 ? 1 : -1) * 0.06, q < 1 ? 2.3 - 1.3 * back(q) : 1); });
      // Kopf des Schützen springt am Rand herein
      const hk = back((e - 0.12) / 0.3), hx = w / 2 - (m.i ? -1 : 1) * 330 * s; if (e > 0.12) { c.save(); c.translate(hx, y + (1 - hk) * 200 * s - Math.abs(Math.sin(e * 8)) * 12 * s); c.rotate(-d * 0.1 + Math.sin(e * 8) * 0.06); drawHead(c, st.p[m.i].ch, 0, 0, 92 * s * Math.max(0.01, hk), { dir: d, mood: "happy", look: 0, t: e }); c.restore(); } c.globalAlpha = 1;
    }
  } else if (t < 0.75) {
    // Schnittbild: Schrägstreifen mit entschlossenem Blick, oben, damit das Spielfeld frei bleibt
    const an = eo(t / 0.12), ab = smooth((t - 0.52) / 0.2), d = m.i ? -1 : 1, y = h * 0.245, hh = 150 * s * an * (1 - ab); if (hh < 2) return;
    c.save(); c.translate(w / 2, y); c.transform(1, -0.07 * d, 0, 1, 0, 0); c.fillStyle = INK; c.fillRect(-w, -hh / 2 - 9 * s, w * 2, hh + 18 * s); c.fillStyle = "#fff"; c.fillRect(-w, -hh / 2 - 4 * s, w * 2, hh + 8 * s); c.beginPath(); c.rect(-w, -hh / 2, w * 2, hh); c.clip();
    const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(d > 0 ? 0 : 1, shade(col, 0.1)); g.addColorStop(d > 0 ? 1 : 0, shade(col, -0.55)); c.fillStyle = g; c.fillRect(-w, -hh, w * 2, hh * 2);
    const r = rng(8); c.fillStyle = "rgba(255,240,190,.55)"; for (let k = 0; k < 26; k++) { const yy = r(-75, 75) * s, l = r(120, 460) * s, x = ((r(0, 1) + t * r(2, 4)) % 1) * (w + 900 * s) - 450 * s; c.fillRect(d > 0 ? w / 2 - x : x - w / 2, yy, l, r(2, 6) * s); }
    drawHead(c, st.p[m.i].ch, -d * (330 - 60 * an + t * 40) * s, 26 * s, 132 * s, { dir: d, mood: "angry", look: d > 0 ? 0 : Math.PI, t });
    c.restore(); c.save(); c.globalAlpha = 1 - ab; text(c, m.text, w / 2 + d * (150 + (1 - an) * 500) * s, y - 6 * s, 92 * s, "#ffe14d", -0.07 * d, 1 + 0.25 * (1 - eo((t - 0.05) / 0.12))); c.restore();
  }
  // Einschlagbild: ein Wimpernschlag hell, sonst nur Rand (keine Vollbild-Blitze hintereinander)
  if (t < 0.035) { c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(0, 0, w, h); }
}
const FARBEN = ["#ffe14d", "#ffffff", "#ff4fd8", "#3ddc84"];
function konfetti(c, t, V, col) { // zwei Kanonen links und rechts, Bahn aus der Zeit gerechnet
  const e = t - 0.4; if (e < 0 || e > 3.4) return; const r = rng(17); for (let k = 0; k < 120; k++) { const s = k % 2 ? 1 : -1, x0 = s > 0 ? V.x0 + 20 : V.x1 - 20, vx = s * r(180, 1050), vy = r(-1250, -560), a = r(0, TAU), w = r(9, 18), z = 1 - Math.exp(-1.5 * e), x = x0 + vx * z / 1.5, y = G - 40 + vy * z / 1.5 + 190 * e * e; r(); if (y > G + 60) continue; c.fillStyle = k % 5 === 4 ? col : FARBEN[k % 5]; c.save(); c.translate(x, y); c.rotate(a + e * 6 * s); c.scale(1, Math.cos(a + e * 9)); c.fillRect(-w / 2, -w / 3, w, w / 1.5); c.restore(); }
}
